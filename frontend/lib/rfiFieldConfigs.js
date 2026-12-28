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
  'level-and-leak-sensors': {
    label: 'Level and leak sensor request',
    hero: 'Tell us the liquid, the location and the alarm you need. We send back matching options and pricing information.',
    needs: [
      { id: 'leak', label: 'Leak detection', description: 'Rack, manifold, CDU, raised floor' },
      { id: 'level', label: 'Tank or reservoir level', description: 'CDU reservoir, tank, drip tray' },
      { id: 'coolant-quality', label: 'Coolant quality', description: 'Conductivity, pH, turbidity' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'sensor_type', label: 'Sensor type', type: 'select', options: ['Leak rope or cable', 'Spot leak sensor', 'Float switch', 'Optical level', 'Capacitive level', 'Continuous level', 'Conductivity', 'pH', 'Turbidity', 'Not sure'], needs: ['leak', 'level', 'coolant-quality', 'other'] },
      { name: 'liquid', label: 'Liquid', type: 'text', placeholder: 'e.g. 25% propylene glycol', needs: ['leak', 'level', 'coolant-quality', 'other'] },
      { name: 'coverage', label: 'Cable length or number of points', type: 'text', placeholder: 'e.g. 30 m of cable, or 12 points', needs: ['leak'] },
      { name: 'locate', label: 'Need to know where the leak is?', type: 'select', options: ['Yes', 'No', 'Not sure'], needs: ['leak'] },
      { name: 'tank', label: 'Tank material and size', type: 'text', placeholder: 'e.g. stainless steel, 10 L', needs: ['level'] },
      { name: 'temperature', label: 'Liquid temperature range (°C)', type: 'text', placeholder: 'e.g. 5 to 60', needs: ['level', 'coolant-quality'] },
      { name: 'output', label: 'Output', type: 'select', options: ['Relay or contact', 'Open collector', '4-20 mA', 'Tach or pulse', 'I2C', 'Modbus', 'BACnet', 'Not sure'] },
      { name: 'connector', label: 'Connector or fitting', type: 'text', placeholder: 'e.g. 4-pin board connector, G1/2, Tri-Clamp' },
    ],
  },
  'flow-sensors': {
    label: 'Flow sensor request',
    hero: 'Tell us the liquid, flow range and pipe size. We send back matching options and pricing information.',
    needs: [
      { id: 'liquid-cooling', label: 'Liquid cooling loop', description: 'CDU, rack, manifold branch' },
      { id: 'facility-water', label: 'Facility or chilled water', description: 'Plant room, chiller, cooling tower' },
      { id: 'flow-alarm', label: 'Low-flow alarm', description: 'Flow switch, pump protection' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'technology', label: 'Technology', type: 'select', options: ['Electromagnetic', 'Ultrasonic inline', 'Ultrasonic clamp-on', 'Vortex', 'Turbine or paddlewheel', 'Differential pressure', 'Flow switch', 'Not sure'], needs: ['liquid-cooling', 'facility-water', 'flow-alarm', 'other'] },
      { name: 'liquid', label: 'Liquid', type: 'text', placeholder: 'e.g. 25% propylene glycol', needs: ['liquid-cooling', 'facility-water', 'flow-alarm', 'other'] },
      { name: 'flow_range', label: 'Flow range', type: 'text', placeholder: 'e.g. 20 to 150 L/min', needs: ['liquid-cooling', 'facility-water', 'flow-alarm', 'other'] },
      { name: 'pipe', label: 'Pipe or hose size', type: 'text', placeholder: 'e.g. DN25, 1 inch', needs: ['liquid-cooling', 'facility-water', 'flow-alarm'] },
      { name: 'accuracy', label: 'Accuracy needed', type: 'text', placeholder: 'e.g. 1% of reading', needs: ['liquid-cooling', 'facility-water'] },
      { name: 'straight_run', label: 'Straight pipe available', type: 'text', placeholder: 'e.g. 200 mm before, 100 mm after' },
      { name: 'output', label: 'Output', type: 'select', options: ['4-20 mA', '0-10 V', 'Pulse or frequency', 'Switch (PNP/NPN)', 'Relay', 'Modbus', 'IO-Link', 'Not sure'] },
    ],
  },
  'gas-and-humidity-sensors': {
    label: 'Gas and humidity sensor request',
    hero: 'Tell us what you need to detect, where, and at what level. We send back matching options and pricing information.',
    needs: [
      { id: 'battery', label: 'Battery room or energy storage', description: 'Hydrogen, off-gas, combustible gas' },
      { id: 'refrigerant', label: 'Refrigerant leak', description: 'A2L units, chillers, machine rooms' },
      { id: 'air', label: 'CO2 or humidity', description: 'Ventilation, data halls, HVAC' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'measurand', label: 'What to detect', type: 'select', options: ['Hydrogen', 'Battery off-gas', 'Combustible gas (% LFL)', 'Carbon monoxide', 'Refrigerant', 'CO2', 'Relative humidity', 'Dew point', 'Not sure'], needs: ['battery', 'refrigerant', 'air', 'other'] },
      { name: 'range', label: 'Range or alarm level', type: 'text', placeholder: 'e.g. 0 to 4% hydrogen, alarm at 1%', needs: ['battery', 'refrigerant', 'air', 'other'] },
      { name: 'refrigerant', label: 'Refrigerant', type: 'text', placeholder: 'e.g. R-32, R-454B', needs: ['refrigerant'] },
      { name: 'battery_type', label: 'Battery type', type: 'text', placeholder: 'e.g. lead-acid UPS, LFP storage container', needs: ['battery'] },
      { name: 'accuracy', label: 'Accuracy needed', type: 'text', placeholder: 'e.g. 2% RH, 50 ppm CO2', needs: ['air'] },
      { name: 'location', label: 'Mounting location', type: 'text', placeholder: 'e.g. ceiling, duct, rack, wall', needs: ['battery', 'refrigerant', 'air'] },
      { name: 'standard', label: 'Standard or approval required', type: 'text', placeholder: 'e.g. UL 60335-2-40, NFPA 855' },
      { name: 'output', label: 'Output', type: 'select', options: ['Relay', '4-20 mA', '0-10 V', 'Modbus', 'BACnet', 'CAN', 'I2C or SPI', 'Not sure'] },
    ],
  },
  'position-and-speed-sensors': {
    label: 'Position and speed sensor request',
    hero: 'Tell us what moves, how far and how fast. We send back matching options and pricing information.',
    needs: [
      { id: 'proximity', label: 'Presence or distance', description: 'Proximity switch, ultrasonic distance' },
      { id: 'position', label: 'Position, angle or tilt', description: 'Encoder, linear sensor, valve, inclinometer' },
      { id: 'speed', label: 'Speed', description: 'Fan, pump, wheel, motor shaft' },
      { id: 'other', label: 'Something else', description: 'Describe it in the notes' },
    ],
    fields: [
      { name: 'technology', label: 'Technology', type: 'select', options: ['Inductive', 'Capacitive', 'Hall effect or magnetic', 'Encoder', 'Resolver', 'Potentiometer', 'LVDT', 'Magnetostrictive', 'Ultrasonic', 'MEMS tilt', 'Not sure'], needs: ['proximity', 'position', 'speed', 'other'] },
      { name: 'target', label: 'What is measured', type: 'text', placeholder: 'e.g. steel gear, valve stem, boom angle', needs: ['proximity', 'position', 'speed', 'other'] },
      { name: 'range', label: 'Range, stroke or angle', type: 'text', placeholder: 'e.g. 0 to 200 mm, 360 degrees', needs: ['proximity', 'position'] },
      { name: 'speed', label: 'Highest speed', type: 'text', placeholder: 'e.g. 6000 rpm, 48 teeth', needs: ['speed'] },
      { name: 'accuracy', label: 'Accuracy needed', type: 'text', placeholder: 'e.g. 0.1 mm, 0.5 degrees', needs: ['position'] },
      { name: 'environment', label: 'Environment', type: 'text', placeholder: 'e.g. -40 to 85 °C, oil, wash-down, vibration' },
      { name: 'output', label: 'Output', type: 'select', options: ['PNP', 'NPN', 'Pulse or tach', '0.5-4.5 V', '0-10 V', '4-20 mA', 'SSI', 'IO-Link', 'CAN or CANopen', 'SENT', 'Not sure'] },
      { name: 'connector', label: 'Connector or cable', type: 'text', placeholder: 'e.g. M12 4-pin, 2 m cable' },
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
