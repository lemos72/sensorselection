#!/bin/bash
# Second and last setup command (installed as /usr/bin/sensor-finish). Run: sudo sensor-finish
# Asks for two Strapi API tokens (typing is hidden, nothing is shown or logged), then:
#   saves the read-only token for the site build and lead alerts, sends a test alert email,
#   starts the alert process, loads the launch categories/hubs/first article, and publishes the site.
# The full-access token is used once for loading content and is NOT saved anywhere.
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/sbin:/usr/sbin:/sbin
DOMAIN="${DOMAIN:-sensorselection.com}"
APP_USER=strapi
REPO=/home/$APP_USER/sensorselection
ALERTS=/var/www/sensor-alerts
CONF=/etc/sensor.conf
say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mSTOP: %s\033[0m\n' "$*"; exit 1; }
[ "$(id -u)" = 0 ] || die "run with sudo"

IMDS=$(curl -sX PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 60')
ACCOUNT=$(curl -s -H "X-aws-ec2-metadata-token: $IMDS" http://169.254.169.254/latest/dynamic/instance-identity/document | sed -n 's/.*"accountId" *: *"\([0-9]*\)".*/\1/p')
[ -n "$ACCOUNT" ] || die "could not read the AWS account number"
TOPIC="arn:aws:sns:us-east-1:$ACCOUNT:sensor-lead-alerts"

touch "$CONF"; . "$CONF"
DISTRIBUTION_ID="${DISTRIBUTION_ID:-E1IYXIA23GU9GM}"   # sensorselection-site, created Dec 13, 2026
if [ -z "${DISTRIBUTION_ID:-}" ]; then
  read -rp "CloudFront distribution ID (starts with E, from the CloudFront page): " DISTRIBUTION_ID
  DISTRIBUTION_ID=$(echo "$DISTRIBUTION_ID" | tr -d '[:space:]')
  [[ "$DISTRIBUTION_ID" =~ ^E[A-Z0-9]{6,}$ ]] || die "that does not look like a distribution ID"
fi
printf 'BUCKET=%s\nDISTRIBUTION_ID=%s\n' "$DOMAIN" "$DISTRIBUTION_ID" > "$CONF"

say "Paste the READ-ONLY token (server-read), then press Enter. Nothing will show while you paste."
read -rs READ_TOKEN; echo
[ ${#READ_TOKEN} -gt 40 ] || die "the token looks too short; copy it again from Strapi"
code=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $READ_TOKEN" "http://127.0.0.1:1337/api/rfis")
[ "$code" = 200 ] || die "Strapi did not accept the read-only token (HTTP $code)"

umask 077
printf 'STRAPI_URL=http://127.0.0.1:1337\nSTRAPI_TOKEN=%s\nSNS_TOPIC_ARN=%s\nAWS_REGION=us-east-1\n' "$READ_TOKEN" "$TOPIC" > "$ALERTS/.env"
printf 'NEXT_PUBLIC_STRAPI_URL=https://api.%s\nNEXT_PUBLIC_SITE_URL=https://%s\nSTRAPI_BUILD_TOKEN=%s\n' "$DOMAIN" "$DOMAIN" "$READ_TOKEN" > "$REPO/frontend/.env.production.local"
umask 022
chown "$APP_USER:$APP_USER" "$ALERTS/.env" "$REPO/frontend/.env.production.local"

say "Sending a test lead-alert email"
sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$ALERTS' && node --env-file=.env alerts.mjs --test-email" || die "SNS test failed. Check the topic name and the server role policy."
sudo -u "$APP_USER" -H env PATH="$PATH" bash -c "cd '$REPO/infra' && (pm2 describe alerts >/dev/null 2>&1 && pm2 restart alerts --update-env || pm2 start ecosystem.config.cjs --only alerts) && pm2 save"

say "Paste the FULL-ACCESS token (setup-scripts), then press Enter. It is used once and not saved."
read -rs FULL_TOKEN; echo
if [ -n "$FULL_TOKEN" ]; then
  sudo -u "$APP_USER" -H env PATH="$PATH" STRAPI_URL=http://127.0.0.1:1337 STRAPI_TOKEN="$FULL_TOKEN" bash -c "cd '$REPO' && node scripts/seed-2026-12-12-launch-structure.mjs --apply"
else
  echo "No token given: skipping the starter content."
fi
unset FULL_TOKEN

say "Building and publishing the website (about 3 to 5 minutes)"
/usr/bin/sensor-deploy
say "All done. Open https://$DOMAIN in your browser."
