# sensorselection.com

Static B2B content and lead-gen site for industrial and electrical sensors, built fresh to the
"Website playbook: Next.js + Strapi + AWS" (Dec 2026). Launch scope: Temperature, Current and
Pressure sensors; hubs for Data Center Cooling and Power, EV and Automotive, and Sensor Wiring and Connectors.
English only. Markets: US, Canada, Mexico, EU.

| Folder | What it is |
| --- | --- |
| `frontend/` | Next.js 15 app router, `output: 'export'`, trailing slashes. Builds to `out/`. |
| `cms/` | Strapi 5 (TypeScript, SQLite). 15 content types under `src/api/`, public permissions and form safeguards in `src/index.ts`. |
| `scripts/` | Content scripts against the Strapi API: `--check` (default) / `--apply`, JSON backup before change, idempotent. |
| `alerts/` | SNS lead-alert poller (`--selftest`, `--test-email`, `--check`, `--run`). |
| `infra/` | `deploy.sh`, CloudFront Function, Nginx config, PM2 ecosystem, nightly DB backup. |

## Run it locally

```bash
# 1. CMS
cd cms && cp .env.example .env    # then replace every "tobemodified" with random values
npm install && npm run build && npm run develop   # http://localhost:1337/admin, create the first admin
# In the admin: Settings > API Tokens > create a full-access token for local scripts.

# 2. Seed the launch structure
cd .. && export STRAPI_URL=http://localhost:1337 STRAPI_TOKEN=<token>
node scripts/seed-2026-12-12-launch-structure.mjs           # check
node scripts/seed-2026-12-12-launch-structure.mjs --apply   # apply
node scripts/inventory.mjs

# 3. Frontend
cd frontend && npm install
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337 npm run build   # writes out/ + sitemap + robots
npx serve out    # or python3 -m http.server 3000 -d out
```

## Rules carried over from the playbook

- Strapi pageSize is capped at 100: every list loops pages (`fetchAllPages`, `findAll`).
- Never name a field `status`; use `review_status` / `lead_status`.
- Strapi 5 REST create publishes by default: scripts always pass `?status=published` or `?status=draft`.
- Hubs stay drafts until they have 10 to 15 articles.
- Forms POST to `api.sensorselection.com`, never the apex (CloudFront blocks POST). Honeypot on every form.
- Visitors cannot set workflow fields: `src/index.ts` resets `review_status`, `lead_status` etc. on public creates.
- Empty dynamic routes build a `__placeholder` page that the sitemap excludes.
- `deploy.sh` removes `.next` and `out` first and excludes `downloads/*` and the IndexNow key from `--delete`.
- Tokens live in environment variables or `.env` files, never in script files or git.

## Photos

All pictures are your own uploads; the site draws none. The home page hero photo, hero text and featured
article live in the Strapi single type **Home Page**; each article has a **cover_image**. Set them in the admin
screen, or in bulk with `scripts/attach-images.mjs images.json` (check, then `--apply`; see the file header).
Without a photo, the hero is a plain dark band and cards show text only.

## Put it live on AWS (Strapi server = build host)

| AWS piece | Name |
| --- | --- |
| Site bucket (private, CloudFront OAC) | `sensorselection.com` |
| Backup + transfer bucket | `sensorselection.com-backups` (`strapi/`, `transfer/`) |
| Server role | `sensor-ec2-role`: AmazonSSMManagedInstanceCore + inline `infra/iam-sensor-ec2-policy.json` |
| SNS topic | `sensor-lead-alerts` (us-east-1) |
| Server | Amazon Linux 2023, t3.small, security group `sensor-strapi-sg` (80/443 only), Elastic IP, `api.sensorselection.com` A record |

1. Upload the code zip as `transfer/sensorselection.zip` in the backup bucket.
2. In Session Manager: `cd /tmp && aws s3 cp s3://sensorselection.com-backups/transfer/sensorselection.zip . && rm -rf /tmp/ss && python3 -m zipfile -e sensorselection.zip /tmp/ss && sudo bash /tmp/ss/sensorselection/infra/server-setup.sh`
   (installs everything, builds and starts Strapi, gets the HTTPS certificate, asks for the first admin login).
3. In the Strapi admin, Settings > API Tokens: `server-read` (Read-only, Unlimited) and `setup-scripts` (Full access, 7 days).
4. `sudo sensor-finish`: asks for the distribution ID and both tokens (hidden), tests the SNS alert, starts alerts, loads starter content, publishes the site.
5. Later: `sudo sensor-deploy` republishes after content changes. For code updates, upload a new zip and repeat step 2 (keeps database, uploads and .env files).
