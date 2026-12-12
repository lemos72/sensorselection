// PM2 processes on the Strapi host. Start: pm2 start ecosystem.config.cjs && pm2 save
// Secrets come from each app's .env file (cms/.env) or the shell, never from this file.
module.exports = {
  apps: [
    {
      name: 'strapi',
      cwd: '/var/www/sensor-cms',
      script: 'npm',
      args: 'run start',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '1500M',
    },
    {
      name: 'alerts',
      cwd: '/var/www/sensor-alerts',
      script: 'alerts.mjs',
      args: '--run',
      // STRAPI_TOKEN and SNS_TOPIC_ARN live in /var/www/sensor-alerts/.env (chmod 600), loaded by Node:
      node_args: '--env-file=/var/www/sensor-alerts/.env',
      restart_delay: 10000,
    },
  ],
};
