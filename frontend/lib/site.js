export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sensorselection.com').replace(/\/$/, '');
export const SITE_NAME = 'Sensor Selection';
export const SITE_TAGLINE = 'Selection guides for industrial and electrical sensors';

// Launch categories (Phase 0). Keys must match real Strapi category slugs.
export const LAUNCH_CATEGORIES = ['temperature-sensors', 'current-sensors', 'pressure-sensors'];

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
  { href: '/categories/', label: 'Sensors' },
  { href: '/hubs/', label: 'Hubs' },
  { href: '/articles/', label: 'Guides' },
  { href: '/compare/', label: 'Compare' },
  { href: '/glossary/', label: 'Glossary' },
  { href: '/ask-the-engineer/', label: 'Ask the Engineer' },
  { href: '/contact/', label: 'Contact' },
];

export const DISCLAIMER = "General guidance only. Check the official specification and your supplier's datasheet for your design.";
