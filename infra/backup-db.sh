#!/bin/bash
# Nightly copy of the Strapi SQLite database and uploads to S3. Cron: 15 3 * * * /var/www/sensor-cms/../backup-db.sh
set -euo pipefail
CMS_DIR="${CMS_DIR:-/var/www/sensor-cms}"
BACKUP_BUCKET="${BACKUP_BUCKET:?set BACKUP_BUCKET (e.g. sensorselection.com-backups)}"
STAMP=$(date -u +%Y-%m-%dT%H%M%SZ)
TMP=$(mktemp -d)
sqlite3 "$CMS_DIR/.tmp/data.db" ".backup '$TMP/data.db'"   # consistent copy while Strapi runs
tar -czf "$TMP/uploads.tgz" -C "$CMS_DIR/public" uploads 2>/dev/null || true
aws s3 cp "$TMP/data.db" "s3://$BACKUP_BUCKET/db/$STAMP-data.db"
[ -f "$TMP/uploads.tgz" ] && aws s3 cp "$TMP/uploads.tgz" "s3://$BACKUP_BUCKET/uploads/$STAMP-uploads.tgz"
rm -rf "$TMP"
echo "Backup $STAMP done"
