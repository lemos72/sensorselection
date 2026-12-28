export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sensorselection.com').replace(/\/$/, '');
export const SITE_NAME = 'Sensor Selection';
export const SITE_TAGLINE = 'Selection guides for industrial and electrical sensors';

// Categories shown on the home page, in this order. Must match real Strapi category slugs; missing ones are skipped.
export const LAUNCH_CATEGORIES = ['temperature-sensors', 'current-sensors', 'pressure-sensors', 'level-and-leak-sensors', 'flow-sensors', 'gas-and-humidity-sensors', 'position-and-speed-sensors'];

// Hubs. A new hub needs an entry in HUB_NAMES, RELATED_HUBS and HUB_CTA.
export const HUB_NAMES = {
  'data-center-cooling-and-power-sensors': 'Data Center Cooling and Power Sensors',
  'ev-and-automotive-sensors': 'EV and Automotive Sensors',
  'sensor-wiring-and-connectors': 'Sensor Wiring and Connectors',
};

export const RELATED_HUBS = {
  'data-center-cooling-and-power-sensors': ['sensor-wiring-and-connectors', 'ev-and-automotive-sensors'],
  'ev-and-automotive-sensors': ['sensor-wiring-and-connectors', 'data-center-cooling-and-power-sensors'],
  'sensor-wiring-and-connectors': ['data-center-cooling-and-power-sensors', 'ev-and-automotive-sensors'],
};

export const HUB_CTA = {
  'data-center-cooling-and-power-sensors': { label: 'Request data center sensor options', href: '/request-info/temperature-sensors/' },
  'ev-and-automotive-sensors': { label: 'Request EV sensor options', href: '/request-info/current-sensors/' },
  'sensor-wiring-and-connectors': { label: 'Request a sensor cable assembly', href: '/custom-sensors/' },
};

export const NAV = [
  { href: '/articles/', label: 'Articles' },
  { href: '/categories/', label: 'Categories' },
  { href: '/compare/', label: 'Compare' },
  { href: '/ask-the-engineer/', label: 'Ask' },
  { href: '/contact/', label: 'Contact' },
];

export const DISCLAIMER = "General guidance only. Check the official specification and your supplier's datasheet for your design.";
