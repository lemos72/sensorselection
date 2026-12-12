// Seeds the launch structure: 3 launch categories, the house author, 3 hubs (as drafts until they
// have 10-15 articles), and one starter article so no route builds empty.
//   STRAPI_TOKEN=... node scripts/seed-2026-12-12-launch-structure.mjs            (check, default)
//   STRAPI_TOKEN=... node scripts/seed-2026-12-12-launch-structure.mjs --apply
// Idempotent: anything that already exists (by slug) is skipped, so a second run does nothing.
import { MODE, requireToken, findBySlug, create, backup, p, h2, ul, API } from './lib/strapi.mjs';

requireToken();

const CATEGORIES = [
  { Name: 'Temperature Sensors', slug: 'temperature-sensors', seo_title: 'Temperature Sensors: NTC, RTD and Thermocouple Selection', description: 'NTC thermistors, RTDs, thermocouples and digital sensors for liquid cooling, power and EV applications.' },
  { Name: 'Current Sensors', slug: 'current-sensors', seo_title: 'Current Sensors: Hall, Fluxgate and Shunt Selection', description: 'Hall-effect, fluxgate, shunt and Rogowski current sensors for rack power, battery and inverter monitoring.' },
  { Name: 'Pressure Sensors', slug: 'pressure-sensors', seo_title: 'Pressure Sensors: Coolant, HVAC and Automotive Selection', description: 'Pressure transducers for coolant loops, refrigerant systems and automotive applications.' },
];

const AUTHORS = [{ name: 'Sensor Selection Editorial', slug: 'sensor-selection-editorial' }];

const HUBS = [
  { title: 'Data Center Cooling and Power Sensors', slug: 'data-center-cooling-and-power-sensors', eyebrow: 'Hub', intro_paragraph: 'Temperature, pressure and current sensing for liquid-cooled racks, CDUs and power distribution.' },
  { title: 'EV and Automotive Sensors', slug: 'ev-and-automotive-sensors', eyebrow: 'Hub', intro_paragraph: 'Current, temperature and pressure sensing for battery packs, inverters and thermal management.' },
  { title: 'Sensor Wiring and Connectors', slug: 'sensor-wiring-and-connectors', eyebrow: 'Hub', intro_paragraph: 'Connectors, cable assemblies and wiring practices for industrial and automotive sensors.' },
];

const ARTICLES = [
  {
    title: 'What to Include in a Sensor Request for Quote',
    slug: 'what-to-include-in-a-sensor-request-for-quote',
    seo_title: 'Sensor RFQ Checklist: What Specs to Send',
    seo_description: 'The specifications to include when you request temperature, current or pressure sensor quotes, so suppliers can match the right part first time.',
    excerpt: 'A short checklist of the specifications that let a supplier match a temperature, current or pressure sensor on the first pass.',
    published_date: '2026-12-12',
    category: 'temperature-sensors',
    content: [
      p('A sensor quote request is only as good as the specifications it carries. Missing details lead to back-and-forth emails or to parts that do not fit. This checklist covers what to send for the three most common sensor types.'),
      h2('For every sensor'),
      ul(['What you are measuring and where the sensor is installed', 'Measurement range and the accuracy you need', 'Electrical output and supply voltage', 'Mechanical mounting and connector or lead type', 'Operating environment: temperature, vibration, moisture, media', 'Annual quantity and when you need prototypes']),
      h2('Temperature sensors'),
      ul(['Sensing element if you have a preference (NTC, RTD, thermocouple, digital IC)', 'Response time, if it matters for your control loop', 'Process connection or surface mounting method']),
      h2('Current sensors'),
      ul(['Nominal and peak current, AC or DC', 'Isolation voltage', 'Bandwidth and response time', 'Mounting: PCB, panel, busbar or split-core']),
      h2('Pressure sensors'),
      ul(['Media that touches the sensor', 'Gauge, absolute or differential reference', 'Proof and burst pressure needs', 'Pressure port thread']),
    ],
  },
];

const plan = [];
for (const c of CATEGORIES) if (!(await findBySlug('categories', c.slug))) plan.push(['categories', c, true]);
for (const a of AUTHORS) if (!(await findBySlug('authors', a.slug))) plan.push(['authors', a, false]);
for (const h of HUBS) if (!(await findBySlug('hub-pages', h.slug))) plan.push(['hub-pages', h, false]);
for (const a of ARTICLES) if (!(await findBySlug('articles', a.slug))) plan.push(['articles', a, true]);

console.log(`Target: ${API}  Mode: ${MODE}`);
if (!plan.length) {
  console.log('Nothing to do: everything already exists.');
  process.exit(0);
}
for (const [plural, d, pub] of plan) console.log(`  create ${plural}: ${d.slug}${pub ? '' : ' (draft)'}`);
if (MODE === 'check') {
  console.log('\nCheck only. Re-run with --apply to make these changes.');
  process.exit(0);
}

const file = backup(import.meta.url, 'seed-launch-structure', { note: 'creates only; nothing existing is modified', plan });
console.log(`Backup written: ${file}`);

for (const [plural, d, pub] of plan) {
  const data = { ...d };
  if (plural === 'articles') {
    const cat = await findBySlug('categories', d.category);
    const author = await findBySlug('authors', AUTHORS[0].slug);
    data.category = cat ? cat.documentId : null;
    data.author = author ? author.documentId : null;
  }
  // Hubs stay drafts until they have 10-15 articles. Authors have no draft state.
  await create(plural, data, { publish: pub });
  console.log(`  created ${plural}: ${d.slug}`);
}
console.log('Done.');
