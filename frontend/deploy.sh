#!/bin/bash
# Build the static site from Strapi and publish it to S3 + CloudFront.
# On the server (Session Manager), as the strapi user:
#   sudo su - strapi
#   cd ~/sensorselection/frontend
#   git pull --no-rebase --no-edit     (only needed after a code change)
#   bash deploy.sh
# The live site is only replaced if the build succeeds.
set -euo pipefail
[ "$(id -un)" = strapi ] || { echo "Switch to the strapi user first: sudo su - strapi"; exit 1; }
[ -f /etc/sensor.conf ] || { echo "Missing /etc/sensor.conf (bucket and CloudFront ID)."; exit 1; }
. /etc/sensor.conf
export BUCKET DISTRIBUTION_ID
export FRONTEND_DIR="$(cd "$(dirname "$0")" && pwd)"
export NODE_OPTIONS=--max-old-space-size=2560
export PATH=/usr/local/bin:/usr/bin:/bin:$PATH
exec bash "$FRONTEND_DIR/../infra/deploy.sh"
