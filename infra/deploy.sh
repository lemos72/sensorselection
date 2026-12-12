#!/bin/bash
# Build the static site and publish it to S3 + CloudFront. Run on the build host.
# Strapi-only content changes: ./deploy.sh. Code changes: git pull --no-rebase --no-edit first.
set -euo pipefail

FRONTEND_DIR="${FRONTEND_DIR:-/home/ssm-user/sensorselection/frontend}"
BUCKET="${BUCKET:?set BUCKET (e.g. sensorselection.com)}"
DISTRIBUTION_ID="${DISTRIBUTION_ID:?set DISTRIBUTION_ID}"
INDEXNOW_KEY_FILE="${INDEXNOW_KEY_FILE:-}"   # e.g. 0123abcd.txt, uploaded by hand

cd "$FRONTEND_DIR"
rm -rf .next out            # a stale .next gives partial builds
npm run build

EXCLUDES=(--exclude "downloads/*")
if [ -n "$INDEXNOW_KEY_FILE" ]; then EXCLUDES+=(--exclude "$INDEXNOW_KEY_FILE"); fi

aws s3 sync out/ "s3://$BUCKET/" --delete "${EXCLUDES[@]}"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*"
echo "Deployed. Hard-refresh the live page and check it in a browser."
