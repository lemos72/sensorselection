// Built-in illustrations, used when an article has no cover image and for the home hero.
// Blueprint style: dark field, thin grid, teal and amber accents. Pure SVG, no external files.

const C = {
  bg1: '#0f2436',
  bg2: '#12384a',
  grid: 'rgba(159,227,214,0.10)',
  line: '#9fe3d6',
  teal: '#19a38f',
  amber: '#f2a93b',
  steel: '#cfd8de',
  dim: 'rgba(207,216,222,0.55)',
};

function Frame({ id, children, label }) {
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice" className="cs-art">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.bg1} />
          <stop offset="1" stopColor={C.bg2} />
        </linearGradient>
        <pattern id={`${id}-grid`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke={C.grid} strokeWidth="1" />
        </pattern>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.teal} stopOpacity="0.35" />
          <stop offset="1" stopColor={C.teal} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#${id}-bg)`} />
      <rect width="640" height="400" fill={`url(#${id}-grid)`} />
      {children}
    </svg>
  );
}

function Temperature({ id }) {
  return (
    <Frame id={id} label="Temperature probe in a coolant pipe">
      <circle cx="330" cy="215" r="170" fill={`url(#${id}-glow)`} />
      {/* pipe */}
      <rect x="40" y="240" width="560" height="70" rx="8" fill="#1d4a5e" stroke={C.line} strokeWidth="2" />
      <path d="M60 262h520M60 288h520" stroke={C.dim} strokeDasharray="10 14" strokeWidth="2" />
      <path d="M100 275h60l-12-8M100 275h60l-12 8" stroke={C.teal} strokeWidth="3" fill="none" />
      <path d="M470 275h60l-12-8M470 275h60l-12 8" stroke={C.teal} strokeWidth="3" fill="none" />
      {/* thermowell + probe */}
      <rect x="312" y="150" width="36" height="34" rx="4" fill={C.steel} />
      <rect x="320" y="184" width="20" height="96" rx="10" fill={C.steel} stroke="#8aa1ad" />
      <circle cx="330" cy="268" r="8" fill={C.amber} />
      <rect x="300" y="128" width="60" height="24" rx="5" fill="#2b5d73" stroke={C.line} />
      <path d="M330 128c0-40 40-56 110-56" stroke={C.amber} strokeWidth="4" fill="none" />
      {/* readout */}
      <rect x="440" y="44" width="150" height="70" rx="10" fill="#0b1b28" stroke={C.line} strokeWidth="2" />
      <text x="515" y="90" textAnchor="middle" fontFamily="monospace" fontSize="30" fill={C.line}>32.4°C</text>
      {/* curve */}
      <path d="M60 150c40-30 70 10 110-20s60-50 100-30" stroke={C.teal} strokeWidth="3" fill="none" />
      <text x="60" y="190" fontFamily="monospace" fontSize="14" fill={C.dim}>NTC / RTD</text>
    </Frame>
  );
}

function Current({ id }) {
  return (
    <Frame id={id} label="Hall-effect current sensor around a busbar">
      <circle cx="320" cy="200" r="170" fill={`url(#${id}-glow)`} />
      {/* busbar */}
      <rect x="30" y="182" width="580" height="36" rx="4" fill="#c98a3a" stroke={C.amber} strokeWidth="2" />
      <path d="M70 200h70l-14-10M70 200h70l-14 10" stroke="#3a2408" strokeWidth="3" fill="none" />
      {/* sensor body */}
      <rect x="240" y="100" width="160" height="200" rx="22" fill="#1d4a5e" stroke={C.line} strokeWidth="2" />
      <rect x="270" y="170" width="100" height="60" rx="8" fill="#0b1b28" stroke={C.line} />
      <rect x="270" y="182" width="100" height="36" fill="#c98a3a" />
      <rect x="300" y="118" width="40" height="22" rx="3" fill={C.teal} />
      <path d="M300 300v40M320 300v40M340 300v40" stroke={C.steel} strokeWidth="4" />
      {/* field lines */}
      <ellipse cx="320" cy="200" rx="120" ry="84" fill="none" stroke={C.teal} strokeDasharray="6 10" strokeWidth="2" />
      <ellipse cx="320" cy="200" rx="150" ry="112" fill="none" stroke={C.teal} strokeOpacity="0.5" strokeDasharray="6 12" strokeWidth="2" />
      {/* readout */}
      <rect x="452" y="40" width="150" height="70" rx="10" fill="#0b1b28" stroke={C.line} strokeWidth="2" />
      <text x="527" y="86" textAnchor="middle" fontFamily="monospace" fontSize="30" fill={C.line}>215 A</text>
      <text x="40" y="70" fontFamily="monospace" fontSize="14" fill={C.dim}>Closed-loop Hall</text>
    </Frame>
  );
}

function Pressure({ id }) {
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.8 + (1.4 * i) / 10);
    return [230 + 92 * Math.cos(a), 170 + 92 * Math.sin(a), 230 + 104 * Math.cos(a), 170 + 104 * Math.sin(a)];
  });
  return (
    <Frame id={id} label="Pressure transducer and gauge on a coolant line">
      <circle cx="300" cy="200" r="170" fill={`url(#${id}-glow)`} />
      <rect x="30" y="300" width="580" height="54" rx="8" fill="#1d4a5e" stroke={C.line} strokeWidth="2" />
      {/* gauge */}
      <rect x="220" y="270" width="20" height="32" fill={C.steel} />
      <circle cx="230" cy="170" r="118" fill="#0b1b28" stroke={C.steel} strokeWidth="8" />
      {ticks.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i > 7 ? C.amber : C.line} strokeWidth="3" />
      ))}
      <line x1="230" y1="170" x2="300" y2="110" stroke={C.amber} strokeWidth="5" strokeLinecap="round" />
      <circle cx="230" cy="170" r="10" fill={C.steel} />
      <text x="230" y="240" textAnchor="middle" fontFamily="monospace" fontSize="20" fill={C.line}>bar</text>
      {/* transducer */}
      <rect x="440" y="196" width="44" height="106" rx="6" fill={C.steel} />
      <rect x="432" y="150" width="60" height="50" rx="8" fill="#2b5d73" stroke={C.line} />
      <path d="M462 150c0-50 50-70 130-70" stroke={C.teal} strokeWidth="4" fill="none" />
      <text x="400" y="60" fontFamily="monospace" fontSize="14" fill={C.dim}>0.5-4.5 V ratiometric</text>
    </Frame>
  );
}

function Hero({ id }) {
  const racks = [70, 210, 350];
  return (
    <Frame id={id} label="Liquid-cooled server racks with temperature, pressure and current sensors">
      <circle cx="330" cy="200" r="220" fill={`url(#${id}-glow)`} />
      {racks.map((x, r) => (
        <g key={x}>
          <rect x={x} y="60" width="110" height="280" rx="6" fill="#132f40" stroke={C.line} strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <rect x={x + 10} y={74 + i * 28} width="90" height="20" rx="3" fill="#1d4a5e" />
              <circle cx={x + 88} cy={84 + i * 28} r="3" fill={(i + r) % 4 === 0 ? C.amber : C.teal} />
            </g>
          ))}
        </g>
      ))}
      {/* coolant manifold */}
      <path d="M40 360H600" stroke="#2f8fd0" strokeWidth="10" strokeLinecap="round" />
      <path d="M40 378H600" stroke={C.amber} strokeWidth="10" strokeLinecap="round" strokeOpacity="0.8" />
      {racks.map((x) => (
        <g key={`p${x}`}>
          <path d={`M${x + 30} 340v20`} stroke="#2f8fd0" strokeWidth="6" />
          <path d={`M${x + 80} 340v38`} stroke={C.amber} strokeWidth="6" strokeOpacity="0.8" />
        </g>
      ))}
      {/* CDU */}
      <rect x="500" y="150" width="100" height="190" rx="8" fill="#132f40" stroke={C.line} strokeWidth="2" />
      <circle cx="550" cy="215" r="30" fill="none" stroke={C.teal} strokeWidth="4" />
      <path d="M550 185v60M520 215h60" stroke={C.teal} strokeWidth="3" />
      <text x="550" y="300" textAnchor="middle" fontFamily="monospace" fontSize="16" fill={C.dim}>CDU</text>
      {/* sensor callouts */}
      {[
        [150, 360, 'T 32.4°C'],
        [330, 378, 'P 2.1 bar'],
        [460, 100, 'I 215 A'],
      ].map(([x, y, t]) => (
        <g key={t}>
          <circle cx={x} cy={y} r="9" fill={C.bg1} stroke={C.amber} strokeWidth="3" />
          <line x1={x} y1={y - 9} x2={x + 20} y2={y - 60 > 20 ? y - 60 : 30} stroke={C.amber} strokeWidth="2" />
          <rect x={x + 14} y={(y - 60 > 20 ? y - 60 : 30) - 26} width="112" height="30" rx="6" fill="#0b1b28" stroke={C.line} />
          <text x={x + 70} y={(y - 60 > 20 ? y - 60 : 30) - 6} textAnchor="middle" fontFamily="monospace" fontSize="15" fill={C.line}>{t}</text>
        </g>
      ))}
    </Frame>
  );
}

const BY_CATEGORY = {
  'temperature-sensors': Temperature,
  'current-sensors': Current,
  'pressure-sensors': Pressure,
};

export function CategoryArt({ slug, id }) {
  const Art = BY_CATEGORY[slug] || Hero;
  return <Art id={id || `art-${slug || 'default'}`} />;
}

export function HeroArt() {
  return <Hero id="hero-art" />;
}
