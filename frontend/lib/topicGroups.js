// Topic groups on each category page: heading, then article slugs in display order.
// An article that is not listed here still shows, under "More guides". Unpublished slugs are skipped.
export const TOPIC_GROUPS = {
  'temperature-sensors': [
    { title: 'Thermistors', slugs: [
      'how-to-choose-an-ntc-thermistor-for-server-and-coolant-temperature',
      'ntc-thermistor-beta-value-and-resistance-tables-explained',
      'ntc-vs-ptc-thermistors-what-is-the-difference',
    ] },
    { title: 'RTDs and thermocouples', slugs: [
      'ntc-vs-rtd-vs-thermocouple-for-data-center-temperature-sensing',
      'pt100-vs-pt1000-which-rtd-to-choose',
      'rtd-tolerance-classes-explained-iec-60751',
      'thermocouple-types-k-j-t-and-n-which-to-use',
      'thermocouple-cold-junction-compensation-and-extension-wire',
    ] },
    { title: 'Installation and accuracy', slugs: [
      'what-to-include-in-a-sensor-request-for-quote',
      'why-a-temperature-sensor-reads-wrong',
      'surface-temperature-measurement-clamp-on-and-adhesive-sensors',
      'thermowells-when-to-use-one-and-how-to-size-it',
    ] },
    { title: 'Wiring and signals', slugs: [
      '2-wire-vs-3-wire-vs-4-wire-rtd-connections',
      'i2c-vs-spi-vs-analog-temperature-sensors',
      'shielding-and-grounding-sensor-cables',
    ] },
    { title: 'Connectors and cables', slugs: [
      'sensor-connectors-and-cabling-inside-ocp-racks',
      'sealed-automotive-sensor-connectors-what-to-specify',
      'overmolded-sensor-cable-assemblies-what-to-specify',
      'sensor-cable-jackets-pvc-vs-pur-vs-tpe',
    ] },
    { title: 'HVAC', slugs: [
      'duct-temperature-sensors-single-point-vs-averaging',
      'superheat-and-subcooling-pairing-temperature-and-pressure-sensors',
    ] },
    { title: 'Data center', slugs: [
      'sensors-for-liquid-cooled-ai-server-racks',
      'supply-and-return-coolant-temperature-measuring-delta-t-and-heat-load',
      'ashrae-temperature-limits-for-ai-servers-and-liquid-cooling',
      'server-inlet-air-temperature-sensors-and-hot-spot-monitoring',
      'sensors-for-rear-door-heat-exchangers',
      'dew-point-and-condensation-control-in-liquid-cooled-data-centers',
      'chiller-and-cooling-tower-water-temperature-sensors',
    ] },
    { title: 'EV and automotive', slugs: [
      'temperature-sensors-for-ev-battery-packs',
      'temperature-sensing-in-ev-motors-and-inverters',
      'temperature-monitoring-in-ev-charging-connectors-and-cables',
      'temperature-sensors-in-ev-heat-pumps-and-cabin-hvac',
    ] },
    { title: 'Battery storage', slugs: [
      'temperature-sensors-for-battery-energy-storage-racks',
    ] },
  ],
  'current-sensors': [
    { title: 'Sensor types and accuracy', slugs: [
      'open-loop-vs-closed-loop-current-sensors',
      'fluxgate-current-sensors-explained',
      'hall-effect-vs-shunt-current-sensing-for-48-v-rack-power',
      'current-sensor-accuracy-offset-gain-error-and-temperature-drift',
      'current-sensor-isolation-working-voltage-creepage-and-clearance',
    ] },
    { title: 'AC current transformers and Rogowski coils', slugs: [
      'rogowski-coils-vs-current-transformers-for-ac-power-monitoring',
      'current-transformer-accuracy-classes-explained-iec-61869-2',
      'split-core-current-sensors-for-branch-circuit-monitoring',
    ] },
    { title: 'Wiring and signals', slugs: [
      'modbus-rtu-sensors-over-rs-485',
    ] },
    { title: 'Residual current', slugs: [
      'residual-current-monitoring-in-data-center-power-distribution',
      'residual-current-detection-in-ev-chargers-6-ma-dc-and-type-b',
    ] },
    { title: 'Data center power', slugs: [
      'how-to-choose-a-current-sensor-for-server-power-shelves-and-busbars',
      '800-v-dc-rack-power-what-changes-for-current-sensing',
      'current-sensors-for-busway-and-tap-off-boxes',
      'current-monitoring-for-ups-and-battery-storage-in-data-centers',
    ] },
    { title: 'EV and automotive', slugs: [
      'current-sensors-for-ev-battery-management-systems',
      'phase-current-sensors-for-ev-traction-inverters',
      'current-sensors-for-ev-on-board-chargers',
      'current-sensing-in-dc-fast-chargers',
      'current-sensors-for-12-v-and-48-v-vehicle-systems',
    ] },
    { title: 'Solar and battery storage', slugs: [
      'current-sensors-for-solar-and-storage-inverters',
      'dc-ground-fault-sensing-in-battery-storage',
    ] },
  ],
  'pressure-sensors': [
    { title: 'Sensor types and outputs', slugs: [
      'piezoresistive-vs-ceramic-vs-thin-film-pressure-sensors',
      'pressure-switch-vs-pressure-transducer',
      'pressure-transducer-outputs-ratiometric-0-10-v-and-4-20-ma',
      'how-to-replace-an-obsolete-thermistor-or-pressure-transducer',
    ] },
    { title: 'Accuracy, ratings and media', slugs: [
      'pressure-sensor-accuracy-total-error-band-explained',
      'pressure-transducer-calibration-zero-span-and-how-often',
      'proof-pressure-burst-pressure-and-water-hammer',
      'pressure-sensor-media-compatibility-glycol-refrigerants-and-oils',
    ] },
    { title: 'Wiring and signals', slugs: [
      '2-wire-vs-3-wire-4-20-ma-transmitters',
      'io-link-sensors-explained',
      'sent-vs-analog-outputs-for-automotive-sensors',
      'how-long-can-a-sensor-cable-be',
    ] },
    { title: 'Connectors and ports', slugs: [
      'm12-sensor-connectors-codings-and-pinouts',
      'pressure-sensor-port-threads-npt-vs-g-vs-sae',
    ] },
    { title: 'Data center and HVAC', slugs: [
      'pressure-sensors-for-coolant-distribution-units',
      'gauge-vs-differential-pressure-sensors-in-liquid-cooling-loops',
      'pressure-decay-leak-detection-in-liquid-cooling-loops',
      'refrigerant-pressure-transducers-for-chillers-and-hvac',
      'duct-static-pressure-and-filter-pressure-sensors',
    ] },
    { title: 'EV and automotive', slugs: [
      'battery-pack-pressure-sensing-for-thermal-runaway-detection',
      'pressure-sensors-in-ev-thermal-management',
      'brake-and-hydraulic-pressure-sensors-in-evs',
      'tire-pressure-monitoring-sensors-tpms-explained',
      'pressure-sensors-for-hydrogen-fuel-cell-vehicles',
    ] },
    { title: 'Battery storage', slugs: [
      'coolant-pressure-sensors-for-battery-storage-containers',
    ] },
  ],
  'level-and-leak-sensors': [
    { title: 'Leak detection', slugs: [
      'rope-vs-spot-leak-sensors-for-liquid-cooled-racks',
      'where-to-place-leak-sensors-in-racks-manifolds-and-cdus',
      'ocp-rope-leak-sensor-specification-explained',
      'addressable-vs-non-addressable-leak-detection-cable',
    ] },
    { title: 'Level sensors', slugs: [
      'float-vs-capacitive-vs-optical-level-sensors',
      'coolant-level-sensors-for-cdu-reservoirs',
    ] },
    { title: 'Coolant quality', slugs: [
      'coolant-quality-sensors-conductivity-ph-and-turbidity',
    ] },
    { title: 'Sealing and protection', slugs: [
      'ip67-vs-ip69k-for-sensors-and-sensor-connectors',
    ] },
  ],
  'flow-sensors': [
    { title: 'Choosing a flow sensor', slugs: [
      'how-to-choose-a-flow-sensor-for-a-liquid-cooling-loop',
      'flow-switch-vs-flow-sensor-which-do-you-need',
    ] },
    { title: 'Flow meter types', slugs: [
      'ultrasonic-vs-electromagnetic-vs-vortex-flow-meters',
      'turbine-and-paddlewheel-flow-sensors-where-they-fit',
      'measuring-coolant-flow-with-differential-pressure',
    ] },
    { title: 'Installation and accuracy', slugs: [
      'flow-meter-straight-run-and-installation-rules',
      'flow-meter-accuracy-percent-of-reading-vs-full-scale',
      'flow-sensors-and-glycol-what-viscosity-changes',
      'measuring-flow-per-rack-manifold-branch-and-cold-plate',
    ] },
  ],
  'gas-and-humidity-sensors': [
    { title: 'Hydrogen and battery gas', slugs: [
      'hydrogen-sensors-for-battery-rooms-and-ups-rooms',
      'off-gas-detection-in-battery-energy-storage-systems',
      'nfpa-855-and-nfpa-69-what-they-mean-for-gas-sensors',
      'gas-sensors-for-ev-battery-packs',
    ] },
    { title: 'Gas sensor types', slugs: [
      'catalytic-vs-thermal-conductivity-vs-electrochemical-hydrogen-sensors',
      'ndir-vs-electrochemical-gas-sensors',
    ] },
    { title: 'HVAC and refrigerants', slugs: [
      'a2l-refrigerant-leak-sensors-what-to-specify',
      'co2-sensors-for-demand-controlled-ventilation',
    ] },
    { title: 'Humidity', slugs: [
      'relative-humidity-sensors-for-data-halls',
      'capacitive-vs-resistive-humidity-sensors',
      'humidity-sensor-drift-and-calibration',
    ] },
  ],
  'position-and-speed-sensors': [
    { title: 'Proximity and distance', slugs: [
      'inductive-vs-capacitive-vs-hall-proximity-sensors',
      'ultrasonic-distance-sensors-range-beam-angle-and-blind-zone',
      'pnp-vs-npn-sensor-outputs',
    ] },
    { title: 'Rotary, linear and tilt', slugs: [
      'absolute-vs-incremental-encoders',
      'contactless-vs-potentiometric-position-sensors',
      'lvdt-vs-magnetostrictive-linear-position-sensors',
      'mems-tilt-sensors-for-heavy-equipment',
    ] },
    { title: 'EV and automotive', slugs: [
      'resolver-vs-inductive-vs-magnetic-rotor-position-sensors',
      'accelerator-and-brake-pedal-position-sensors',
      'steering-angle-sensors-how-to-choose',
      'wheel-speed-sensors-passive-vs-active',
    ] },
    { title: 'Data center and HVAC', slugs: [
      'speed-sensing-for-cooling-fans-and-pumps',
      'valve-position-feedback-in-cooling-loops',
    ] },
  ],
};
