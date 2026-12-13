#!/bin/bash
# Rebuild the static site from Strapi and publish it. Installed as /usr/local/bin/sensor-deploy.
# Run after publishing content in Strapi: sudo sensor-deploy
set -euo pipefail
[ -f /etc/sensor.conf ] || { echo "Run sudo sensor-finish first."; exit 1; }
. /etc/sensor.conf
exec sudo -u strapi -H env BUCKET="$BUCKET" DISTRIBUTION_ID="$DISTRIBUTION_ID" \
  FRONTEND_DIR=/home/strapi/sensorselection/frontend bash /home/strapi/sensorselection/infra/deploy.sh
