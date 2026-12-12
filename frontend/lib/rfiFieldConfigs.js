// Per-category RFI fields. Keys must match Strapi category slugs. Answers go into rfi.spec_fields (JSON),
// so adding a field here needs no Strapi change.
// Field: { name, label, type: 'text'|'select'|'number'|'textarea', options?, placeholder?, needs? }
// `needs` lists the need ids a field belongs to in guided mode; fields without it go under "More details".

export const RFI_FIELD_CONFIGS = {
  'temperature-sensors': {
    label: 'Temperature sensor request',
    hero: 'Tell us the range, accuracy and mounting you need. We send back matching options and pricing information.',
    needs: [
      { id: 'liquid-cooling', label: 'Liquid cooling loop', description: 'Coolant supply/return, CDU, cold plates' },
      { id: 'air-ambient', label: 'Air or ambient', description: 'Rack inlet, room, HVAC duct' },
      { id: 'surface-winding', label: 'Surface or winding', description: 'Busbar, motor, battery cell' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'element', label: 'Sensing element', type: 'select', options: ['NTC thermistor', 'RTD (Pt100/Pt1000)', 'Thermocouple', 'Digital IC', 'Not sure'], needs: ['liquid-cooling', 'air-ambient', 'surface-winding', 'other'] },
      { name: 'range', label: 'Temperature range (°C)', type: 'text', placeholder: 'e.g. -20 to 120', needs: ['liquid-cooling', 'air-ambient', 'surface-winding', 'other'] },
      { name: 'accuracy', label: 'Accuracy needed', type: 'text', placeholder: 'e.g. ±0.5 °C', needs: ['liquid-cooling', 'surface-winding'] },
      { name: 'process_connection', label: 'Process connection', type: 'text', placeholder: 'e.g. 1/4" NPT, G1/4, push-in', needs: ['liquid-cooling'] },
      { name: 'output', label: 'Output', type: 'select', options: ['Resistance', '4-20 mA', '0-10 V', 'I2C/SPI', 'Modbus', 'Not sure'] },
      { name: 'connector', label: 'Connector or lead', type: 'text', placeholder: 'e.g. M12 4-pin, flying leads 500 mm' },
    ],
  },
  'current-sensors': {
    label: 'Current sensor request',
    hero: 'Tell us the current, isolation and output you need. We send back matching options and pricing information.',
    needs: [
      { id: 'busbar-power', label: 'Busbar or power shelf', description: 'Rack power, PDU, UPS' },
      { id: 'ev-battery', label: 'EV battery or inverter', description: 'BMS, traction, charging' },
      { id: 'branch-circuit', label: 'Branch circuit monitoring', description: 'Split-core, retrofit' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'technology', label: 'Technology', type: 'select', options: ['Open-loop Hall', 'Closed-loop Hall', 'Fluxgate', 'Shunt', 'Rogowski', 'Current transformer', 'Not sure'], needs: ['busbar-power', 'ev-battery', 'branch-circuit', 'other'] },
      { name: 'current_range', label: 'Nominal / peak current (A)', type: 'text', placeholder: 'e.g. 200 A nominal, 600 A peak', needs: ['busbar-power', 'ev-battery', 'branch-circuit', 'other'] },
      { name: 'ac_dc', label: 'AC, DC or both', type: 'select', options: ['AC', 'DC', 'Both'], needs: ['busbar-power', 'ev-battery', 'branch-circuit'] },
      { name: 'isolation', label: 'Isolation voltage', type: 'text', placeholder: 'e.g. 1000 V DC working', needs: ['ev-battery', 'busbar-power'] },
      { name: 'mounting', label: 'Mounting', type: 'select', options: ['PCB', 'Panel', 'Busbar clamp', 'Split-core', 'Not sure'], needs: ['branch-circuit', 'busbar-power'] },
      { name: 'qualification', label: 'Qualification', type: 'text', placeholder: 'e.g. AEC-Q100, UL 2808' },
    ],
  },
  'pressure-sensors': {
    label: 'Pressure sensor request',
    hero: 'Tell us the media, range and output you need. We send back matching options and pricing information.',
    needs: [
      { id: 'coolant', label: 'Coolant loop', description: 'Water/glycol, dielectric fluid, CDU' },
      { id: 'hvac-refrigerant', label: 'HVAC or refrigerant', description: 'Chillers, heat pumps' },
      { id: 'automotive', label: 'Automotive', description: 'Brake, fuel, battery enclosure' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'media', label: 'Media', type: 'text', placeholder: 'e.g. 25% propylene glycol', needs: ['coolant', 'hvac-refrigerant', 'automotive', 'other'] },
      { name: 'range', label: 'Pressure range', type: 'text', placeholder: 'e.g. 0-10 bar', needs: ['coolant', 'hvac-refrigerant', 'automotive', 'other'] },
      { name: 'reference', label: 'Reference', type: 'select', options: ['Gauge', 'Absolute', 'Differential', 'Sealed gauge', 'Not sure'], needs: ['coolant', 'hvac-refrigerant', 'automotive'] },
      { name: 'output', label: 'Output', type: 'select', options: ['Ratiometric 0.5-4.5 V', '4-20 mA', '0-10 V', 'I2C/SPI', 'SENT', 'Not sure'], needs: ['coolant', 'automotive'] },
      { name: 'port', label: 'Pressure port', type: 'text', placeholder: 'e.g. 1/4" NPT, G1/4, M10x1' },
      { name: 'connector', label: 'Connector', type: 'text', placeholder: 'e.g. M12, Packard, DIN 43650' },
    ],
  },
  'custom-requests': {
    label: 'Custom or hard-to-find sensor request',
    hero: 'Describe what you need. We look for matching options; we cannot promise price, minimum order, lead time or feasibility.',
    fields: [
      { name: 'measurand', label: 'What do you need to measure?', type: 'text', placeholder: 'e.g. coolant temperature and pressure in one sensor' },
      { name: 'application', label: 'Application', type: 'textarea', placeholder: 'Where it goes and what it connects to' },
    ],
  },
};

export const COMMON_FIELDS = ['name', 'company', 'email', 'phone', 'country', 'quantity', 'timeline', 'notes'];

export function getRfiConfig(slug) {
  return RFI_FIELD_CONFIGS[slug] || null;
}
