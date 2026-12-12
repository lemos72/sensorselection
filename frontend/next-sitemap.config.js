/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://sensorselection.com',
  generateRobotsTxt: true,
  trailingSlash: true,
  outDir: './out',
  // Placeholder routes (used when a collection is empty) and noindex request pages stay out.
  exclude: ['/*/__placeholder', '/*/__placeholder/', '/custom-sensors', '/custom-sensors/', '/request-info/*', '/404', '/404/'],
};
