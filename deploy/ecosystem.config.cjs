// PM2 settings for the BallotCircle API.
// Start (from the repo root):  pm2 start deploy/ecosystem.config.cjs
// PORT, MONGODB_URI etc. come from server/.env (loaded by dotenv).
module.exports = {
  apps: [
    {
      name: "ballotcircle-api",
      cwd: "./server",
      script: "src/server.js",
      env: {
        NODE_ENV: "production",
      },
      max_memory_restart: "300M",
    },
  ],
};
