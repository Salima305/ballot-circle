# Deploying BallotCircle to AWS (EC2 + Nginx + PM2)

Live address: https://ballot.shecircleapp.xyz
The app shares an EC2 server with another project. Everything below adds
new files only; the other project's Nginx site and PM2 process are not changed.

## 0. Before you start
- AWS account active, budget alert set.
- The server has an **Elastic IP** (so its address never changes).
- Check what is already running and pick a free port (this guide uses 5001):
  ```bash
  free -h; df -h /; node -v; pm2 list
  sudo ss -tlnp | grep -E 'node|nginx'
  ls /etc/nginx/sites-enabled/
  ```
  Node must be 20 or newer. On a 1 GB server, add swap before building (step 4).

## 1. DNS (GoDaddy)
DNS for shecircleapp.xyz → Add record:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | ballot | <server Elastic IP> | 1 hour |

Check from your Mac: `dig ballot.shecircleapp.xyz +short` shows the IP.

## 2. Get the code
```bash
cd ~
git clone https://github.com/<your-username>/ballot-circle.git
cd ballot-circle
```

## 3. Server settings and start
```bash
cd ~/ballot-circle/server
cp .env.example .env
nano .env
```
Set: `NODE_ENV=production`, `PORT=5001`, `CLIENT_URL=https://ballot.shecircleapp.xyz`,
plus the real `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRES_IN`,
`GOOGLE_CLIENT_ID`, `EMAIL_USER`, `EMAIL_PASSWORD` (copy from your local server/.env).

```bash
npm ci --omit=dev
cd ~/ballot-circle
pm2 start deploy/ecosystem.config.cjs
pm2 save
curl -s http://127.0.0.1:5001/api/v1/elections   # expect a JSON "Authentication required"
```
If `pm2 startup` was never run on this server, run it once and paste the command it prints.

## 4. Build the React app
On a 1 GB server, add 2 GB swap first (one time only):
```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```
Then:
```bash
cd ~/ballot-circle/client
cp .env.example .env
nano .env    # VITE_API_URL=https://ballot.shecircleapp.xyz/api/v1 and VITE_GOOGLE_CLIENT_ID
npm ci
npm run build
sudo mkdir -p /var/www/ballotcircle
sudo cp -r dist/* /var/www/ballotcircle/
```

## 5. Nginx
```bash
sudo cp ~/ballot-circle/deploy/nginx-ballotcircle.conf /etc/nginx/sites-available/ballotcircle
sudo ln -s /etc/nginx/sites-available/ballotcircle /etc/nginx/sites-enabled/
sudo nginx -t          # must say "syntax is ok" before reloading
sudo systemctl reload nginx
```
If you chose a port other than 5001, change `proxy_pass` in the file first.

## 6. HTTPS
```bash
sudo certbot --nginx -d ballot.shecircleapp.xyz
```
(Needs step 1 to be working. Install with `sudo apt install certbot python3-certbot-nginx` if missing.)

## 7. Outside the server
- **MongoDB Atlas** → Network Access → add the server's Elastic IP.
- **Google Cloud Console** → Credentials → the OAuth client → Authorized JavaScript origins →
  add `https://ballot.shecircleapp.xyz`.
- AWS security group: ports 80 and 443 open (they already are if the other site works).

## 8. Test
Login (password and Google), refresh on /teacher/dashboard, create election, kiosk vote,
forgot-password email, publish results, logout in two tabs.

## Updating later
```bash
cd ~/ballot-circle && git pull
cd server && npm ci --omit=dev && pm2 restart ballotcircle-api
cd ../client && npm ci && npm run build && sudo cp -r dist/* /var/www/ballotcircle/
```
