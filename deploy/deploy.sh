#!/usr/bin/env bash
# Updates the live BallotCircle on the EC2 server.
# Run by GitHub Actions on every push to main (or by hand: bash deploy/deploy.sh).
# set -e: stop at the first failing command, so a failed build never
# replaces the working site.
set -euo pipefail

APP_DIR="$HOME/ballot-circle"
WEB_DIR="/var/www/ballotcircle"

echo "==> Pulling the latest code"
cd "$APP_DIR"
git pull --ff-only

echo "==> Server: installing packages and restarting the API"
cd "$APP_DIR/server"
npm ci --omit=dev
pm2 restart ballotcircle-api --update-env

echo "==> Client: building the React app"
cd "$APP_DIR/client"
npm ci
npm run build

echo "==> Publishing the new build to Nginx"
sudo rm -rf "${WEB_DIR:?}"/*
sudo cp -r dist/* "$WEB_DIR"/

echo "==> Health check"
sleep 3
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5001/api/v1/elections || true)
# 401 = the API is up and protecting its routes (no login sent).
if [ "$STATUS" != "401" ]; then
  echo "API health check failed (HTTP $STATUS)"
  pm2 logs ballotcircle-api --lines 30 --nostream
  exit 1
fi

echo "==> Deployed successfully"
