#!/bin/bash
# One-command setup (and later: code update) for the Strapi server, Amazon Linux 2023.
# Run from a Session Manager window:
#   cd /tmp && aws s3 cp s3://sensorselection.com-backups/transfer/sensorselection.zip . \
#     && python3 -m zipfile -e sensorselection.zip /tmp/ss && sudo bash /tmp/ss/sensorselection/infra/server-setup.sh
#
# Safe to run again: it keeps the database, uploads and every .env file, and only refreshes code.
# What it does: swap, Node 24, Nginx, Certbot, PM2, a "strapi" service user, Strapi build + start,
# HTTPS for api.<domain>, nightly DB backup timer, and the sensor-* helper commands.
set -euo pipefail
# sudo on Amazon Linux drops /usr/local/bin from PATH; npm global tools (pm2) live there.
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/sbin:/usr/sbin:/sbin

DOMAIN="${DOMAIN:-sensorselection.com}"
API_HOST="api.$DOMAIN"
BACKUP_BUCKET="${BACKUP_BUCKET:-$DOMAIN-backups}"
CERT_EMAIL="${CERT_EMAIL:-lemos@connectorselection.com}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"          # unzipped repo root
APP_USER=strapi
HOME_DIR=/home/$APP_USER
CMS=/var/www/sensor-cms
ALERTS=/var/www/sensor-alerts
REPO=$HOME_DIR/sensorselection                    # frontend + scripts live here

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mSTOP: %s\033[0m\n' "$*"; exit 1; }
[ "$(id -u)" = 0 ] || die "run with sudo"
[ -f "$SRC/cms/package.json" ] || die "cannot find the code next to this script ($SRC)"

say "1/9 Swap file (2 GB) so builds do not run out of memory"
if ! swapon --show | grep -q /swapfile; then
  [ -f /swapfile ] || { dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none; chmod 600 /swapfile; mkswap /swapfile >/dev/null; }
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile swap swap defaults 0 0' >> /etc/fstab
fi

say "2/9 System packages: Node 24, Nginx, Certbot, SQLite, rsync"
dnf install -y -q nodejs24 nodejs24-npm nginx certbot python3-certbot-nginx sqlite rsync tar gzip >/dev/null
alternatives --set node /usr/bin/node-24 2>/dev/null || true
command -v npm >/dev/null || ln -sf "$(command -v npm-24)" /usr/local/bin/npm
command -v npx >/dev/null || ln -sf "$(command -v npx-24)" /usr/local/bin/npx
node -v
command -v pm2 >/dev/null || npm install -g pm2@latest --no-fund --no-audit >/dev/null

say "3/9 Service user and folders"
id "$APP_USER" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash "$APP_USER"
mkdir -p "$CMS" "$ALERTS" "$REPO" /var/www/certbot
chown -R "$APP_USER:$APP_USER" "$CMS" "$ALERTS" "$REPO"

say "4/9 Copy code (keeps database, uploads and .env files)"
KEEP=(--exclude .env --exclude '.env.*' --exclude .tmp --exclude 'public/uploads' --exclude node_modules
      --exclude dist --exclude .strapi --exclude .next --exclude out --exclude alerts-state.json)
rsync -a --delete "${KEEP[@]}" "$SRC/cms/" "$CMS/"
rsync -a "${KEEP[@]}" "$SRC/alerts/" "$ALERTS/"
rsync -a --delete "${KEEP[@]}" --exclude 'cms/' "$SRC/" "$REPO/"
mkdir -p "$CMS/public/uploads" "$CMS/.tmp"   # Strapi refuses to start without the uploads folder
chown -R "$APP_USER:$APP_USER" "$CMS" "$ALERTS" "$REPO"

say "5/9 Strapi secrets (.env, created once with fresh random values)"
if [ ! -f "$CMS/.env" ]; then
  r() { openssl rand -base64 32 | tr -d '\n'; }
  umask 077
  cat > "$CMS/.env" <<EOF
HOST=127.0.0.1
PORT=1337
PUBLIC_URL=https://$API_HOST
APP_KEYS="$(r),$(r),$(r),$(r)"
API_TOKEN_SALT=$(r)
ADMIN_JWT_SECRET=$(r)
TRANSFER_TOKEN_SALT=$(r)
JWT_SECRET=$(r)
ENCRYPTION_KEY=$(r)
CORS_ORIGINS=https://$DOMAIN,https://www.$DOMAIN
NODE_ENV=production
EOF
  umask 022
  chown "$APP_USER:$APP_USER" "$CMS/.env"; chmod 600 "$CMS/.env"
  echo "Created $CMS/.env with new secrets."
else
  echo "Keeping existing $CMS/.env"
fi

say "6/9 Install and build Strapi (takes 5 to 10 minutes on a small server)"
sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$CMS' && npm ci --no-fund --no-audit && NODE_OPTIONS=--max-old-space-size=2560 NODE_ENV=production npm run build"
sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$REPO/frontend' && npm ci --no-fund --no-audit"

say "7/9 Start Strapi with PM2 (and restart it after reboots)"
sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$REPO/infra' && (pm2 describe strapi >/dev/null 2>&1 && pm2 restart strapi --update-env || pm2 start ecosystem.config.cjs --only strapi) && pm2 save"
pm2 startup systemd -u "$APP_USER" --hp "$HOME_DIR" >/dev/null
systemctl enable "pm2-$APP_USER" >/dev/null 2>&1 || true
if sudo -u "$APP_USER" -H env PATH="$PATH" pm2 describe alerts >/dev/null 2>&1; then sudo -u "$APP_USER" -H env PATH="$PATH" pm2 restart alerts; fi

say "8/9 Nginx and the HTTPS certificate for $API_HOST"
# Rate-limit public form POSTs (/api/...) only; an empty key is never limited, so the admin screen is never throttled.
cat > /etc/nginx/conf.d/00-limits.conf <<'LIMITS'
map "$request_method:$uri" $form_limit_key { "~^POST:/api/" $binary_remote_addr; default ""; }
limit_req_zone $form_limit_key zone=forms:10m rate=10r/m;
limit_req_status 429;
LIMITS
systemctl enable --now nginx >/dev/null
if [ ! -f "/etc/letsencrypt/live/$API_HOST/fullchain.pem" ]; then
  # Plain-HTTP config first, so Let's Encrypt can check the domain.
  cat > "/etc/nginx/conf.d/$API_HOST.conf" <<EOF
server {
    listen 80;
    server_name $API_HOST;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 503; }
}
EOF
  nginx -t || die "Nginx config test failed (see the lines above)"
  systemctl reload nginx
  MYIP=$(TOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 60'); curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/public-ipv4)
  DNSIP=$(getent ahostsv4 "$API_HOST" | awk 'NR==1{print $1}')
  [ "$MYIP" = "$DNSIP" ] || die "$API_HOST points to '${DNSIP:-nothing}', but this server is $MYIP. Fix the api record in Route 53, wait 5 minutes, then run this script again."
  certbot certonly --webroot -w /var/www/certbot -d "$API_HOST" -m "$CERT_EMAIL" --agree-tos -n --no-eff-email
fi
install -m 644 "$REPO/infra/nginx-api.conf" "/etc/nginx/conf.d/$API_HOST.conf"
nginx -t || die "Nginx config test failed (see the lines above)"
systemctl reload nginx
mkdir -p /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nsystemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
systemctl enable --now certbot-renew.timer >/dev/null

say "9/9 Nightly backup timer and helper commands"
install -m 755 "$REPO/infra/backup-db.sh" /usr/bin/sensor-backup
cat > /etc/systemd/system/sensor-backup.service <<EOF
[Unit]
Description=Copy Strapi database and uploads to S3
[Service]
Type=oneshot
Environment=BACKUP_BUCKET=$BACKUP_BUCKET CMS_DIR=$CMS
ExecStart=/usr/bin/sensor-backup
EOF
cat > /etc/systemd/system/sensor-backup.timer <<EOF
[Unit]
Description=Nightly Strapi backup
[Timer]
OnCalendar=*-*-* 03:15:00 UTC
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now sensor-backup.timer >/dev/null
for f in sensor-deploy sensor-finish; do install -m 755 "$REPO/infra/$f.sh" "/usr/bin/$f"; done

say "Checking Strapi"
for i in $(seq 1 30); do curl -sf -o /dev/null "http://127.0.0.1:1337/_health" && break; sleep 4; done
if curl -sf -o /dev/null "https://$API_HOST/_health"; then
  echo "Strapi is live at https://$API_HOST/admin"
else
  echo "Strapi did not answer yet. Check with: sudo -u $APP_USER pm2 logs strapi --lines 50"
fi

if [ ! -f "$HOME_DIR/.admin-created" ]; then
  say "Create your Strapi admin login now: type your email, a NEW password (hidden, 8+ characters with upper case, lower case and a number), first and last name, then Y"
  if sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$CMS' && NODE_ENV=production npx strapi admin:create-user"; then
    touch "$HOME_DIR/.admin-created"
  else
    echo "The admin was not created. Run this script again, or open https://$API_HOST/admin right away and create it there."
  fi
fi
say "Done. Next: in the Strapi admin, create the API tokens, then run: sudo sensor-finish"
