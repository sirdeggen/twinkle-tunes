// Wooden toys for Twinkle. Layered shapes, grain, a soft walnut shadow.
// The eight friends stay the same ideas; they are carved and painted now.

import { PALETTE, woodDefs } from '../../kit/wood.js';

const P = PALETTE;

function svg(id, body, { w = 100, h = 120 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${woodDefs(id)}${body}</svg>`;
}

function face(cx, cy, s = 1) {
  return `
    <ellipse cx="${cx - 7 * s}" cy="${cy}" rx="${2.3 * s}" ry="${2.8 * s}" fill="${P.walnut}"/>
    <ellipse cx="${cx + 7 * s}" cy="${cy}" rx="${2.3 * s}" ry="${2.8 * s}" fill="${P.walnut}"/>
    <circle cx="${cx - 6.3 * s}" cy="${cy - 0.9 * s}" r="${0.85 * s}" fill="${P.paper}"/>
    <circle cx="${cx + 7.7 * s}" cy="${cy - 0.9 * s}" r="${0.85 * s}" fill="${P.paper}"/>
    <path d="M${cx - 5 * s} ${cy + 6 * s} Q${cx} ${cy + 10.5 * s} ${cx + 5 * s} ${cy + 6 * s}" fill="none" stroke="${P.walnut}" stroke-width="${1.5 * s}" stroke-linecap="round"/>
    <ellipse cx="${cx - 12 * s}" cy="${cy + 3.5 * s}" rx="${3.2 * s}" ry="${1.8 * s}" fill="${P.clay}" opacity="0.4"/>
    <ellipse cx="${cx + 12 * s}" cy="${cy + 3.5 * s}" rx="${3.2 * s}" ry="${1.8 * s}" fill="${P.clay}" opacity="0.4"/>`;
}

function toy(id, body) {
  return svg(id, `
    <ellipse cx="50" cy="112" rx="26" ry="6" fill="${P.walnut}" opacity="0.16"/>
    <g filter="url(#${id}-shadow)">${body}</g>`);
}

function starPoints(cx, cy, r, inner) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const arm = i % 2 === 0 ? r : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(angle) * arm).toFixed(1)},${(cy + Math.sin(angle) * arm).toFixed(1)}`);
  }
  return pts.join(' ');
}

const STAR = starPoints(50, 62, 40, 18);
const STAR_BACK = starPoints(52, 66, 40, 18);

export const FRIEND_SVG = [
  toy('tt-friend-0', `
    <ellipse cx="32" cy="96" rx="8" ry="5" fill="${P.birch}"/>
    <ellipse cx="68" cy="96" rx="8" ry="5" fill="${P.birch}"/>
    <path d="M24 74 Q18 52 34 48 Q26 66 36 86 Q18 92 24 74Z" fill="${P.ochre}"/>
    <path d="M76 74 Q82 52 66 48 Q74 66 64 86 Q82 92 76 74Z" fill="${P.ochre}"/>
    <ellipse cx="50" cy="74" rx="26" ry="24" fill="${P.skin}"/>
    <ellipse cx="50" cy="74" rx="26" ry="24" fill="url(#tt-friend-0-grain)"/>
    <ellipse cx="30" cy="58" rx="7" ry="11" fill="${P.skin}" transform="rotate(-16 30 58)"/>
    <ellipse cx="70" cy="58" rx="7" ry="11" fill="${P.clay}" transform="rotate(16 70 58)"/>
    <path d="M50 30 L43 54 L57 54 Z" fill="${P.ochre}"/>
    <path d="M50 36 L47 52 L53 52 Z" fill="${P.paper}" opacity="0.75"/>
    <ellipse cx="40" cy="64" rx="8" ry="5" fill="${P.paper}" opacity="0.35"/>
    ${face(50, 74, 1.05)}
  `),
  toy('tt-friend-1', `
    <path d="M50 96 V112" stroke="${P.sage}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="34" cy="108" rx="14" ry="6" fill="${P.sage}" transform="rotate(-28 34 108)"/>
    <ellipse cx="66" cy="108" rx="14" ry="6" fill="${P.sage}" transform="rotate(28 66 108)"/>
    <ellipse cx="50" cy="58" rx="16" ry="18" fill="${P.clay}"/>
    <ellipse cx="28" cy="70" rx="16" ry="14" fill="${P.ochre}"/>
    <ellipse cx="72" cy="70" rx="16" ry="14" fill="${P.sky}"/>
    <ellipse cx="34" cy="42" rx="15" ry="14" fill="${P.sage}"/>
    <ellipse cx="66" cy="42" rx="15" ry="14" fill="${P.birch}"/>
    <circle cx="50" cy="56" r="16" fill="${P.ochre}"/>
    <circle cx="50" cy="56" r="16" fill="url(#tt-friend-1-grain)"/>
    <ellipse cx="44" cy="48" rx="5" ry="3" fill="${P.paper}" opacity="0.4"/>
    ${face(50, 56, 0.85)}
  `),
  toy('tt-friend-2', `
    <polygon points="${STAR_BACK}" fill="${P.walnut}" opacity="0.28"/>
    <polygon points="${STAR}" fill="${P.ochre}"/>
    <polygon points="${STAR}" fill="url(#tt-friend-2-grain)"/>
    <polygon points="${starPoints(46, 54, 14, 6)}" fill="${P.paper}" opacity="0.28"/>
    ${face(50, 64, 0.95)}
  `),
  toy('tt-friend-3', `
    <ellipse cx="28" cy="58" rx="22" ry="16" fill="${P.sage}" transform="rotate(-24 28 58)"/>
    <ellipse cx="72" cy="58" rx="22" ry="16" fill="${P.sky}" transform="rotate(24 72 58)"/>
    <ellipse cx="30" cy="78" rx="16" ry="12" fill="${P.ochre}" transform="rotate(18 30 78)"/>
    <ellipse cx="70" cy="78" rx="16" ry="12" fill="${P.clay}" transform="rotate(-18 70 78)"/>
    <ellipse cx="28" cy="58" rx="22" ry="16" fill="url(#tt-friend-3-grain)" transform="rotate(-24 28 58)"/>
    <ellipse cx="72" cy="58" rx="22" ry="16" fill="url(#tt-friend-3-grain)" transform="rotate(24 72 58)"/>
    <rect x="44" y="46" width="12" height="40" rx="6" fill="${P.walnut}"/>
    <circle cx="50" cy="42" r="9" fill="${P.walnut}"/>
    <ellipse cx="47" cy="39" rx="3" ry="2" fill="${P.paper}" opacity="0.35"/>
    <path d="M44 36 Q36 22 32 20" fill="none" stroke="${P.walnut}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M56 36 Q64 22 68 20" fill="none" stroke="${P.walnut}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="32" cy="20" r="2.4" fill="${P.ochre}"/>
    <circle cx="68" cy="20" r="2.4" fill="${P.ochre}"/>
    ${face(50, 42, 0.55)}
  `),
  toy('tt-friend-4', `
    <path d="M50 100 C18 74 8 52 20 38 C30 26 44 32 50 46 C56 32 70 26 80 38 C92 52 82 74 50 100Z" fill="${P.walnut}" opacity="0.25" transform="translate(2 3)"/>
    <path d="M50 98 C20 72 12 52 22 40 C32 28 44 34 50 48 C56 34 68 28 78 40 C88 52 80 72 50 98Z" fill="${P.sky}"/>
    <path d="M50 98 C20 72 12 52 22 40 C32 28 44 34 50 48 C56 34 68 28 78 40 C88 52 80 72 50 98Z" fill="url(#tt-friend-4-grain)"/>
    <ellipse cx="38" cy="52" rx="8" ry="5" fill="${P.paper}" opacity="0.35"/>
    ${face(50, 62, 0.9)}
  `),
  toy('tt-friend-5', `
    <circle cx="52" cy="66" r="32" fill="${P.walnut}" opacity="0.2"/>
    <path d="M46 28 A30 30 0 1 0 78 72 A22 22 0 1 1 46 28Z" fill="${P.ochre}"/>
    <path d="M46 28 A30 30 0 1 0 78 72 A22 22 0 1 1 46 28Z" fill="url(#tt-friend-5-grain)"/>
    <ellipse cx="40" cy="48" rx="7" ry="4" fill="${P.paper}" opacity="0.35"/>
    ${face(44, 64, 0.75)}
  `),
  toy('tt-friend-6', `
    <path d="M28 70 H72 L66 108 H34 Z" fill="${P.clay}"/>
    <path d="M28 70 H72 L66 108 H34 Z" fill="url(#tt-friend-6-grain)"/>
    <path d="M32 78 H42 L40 104 H34 Z" fill="${P.paper}" opacity="0.55"/>
    <path d="M46 78 H54 L52 104 H46 Z" fill="${P.paper}" opacity="0.45"/>
    <path d="M58 78 H68 L64 104 H58 Z" fill="${P.paper}" opacity="0.4"/>
    <ellipse cx="50" cy="64" rx="28" ry="16" fill="${P.sage}"/>
    <ellipse cx="50" cy="58" rx="22" ry="12" fill="${P.birch}"/>
    <ellipse cx="42" cy="54" rx="8" ry="4" fill="${P.paper}" opacity="0.4"/>
    <circle cx="50" cy="40" r="7" fill="${P.clay}"/>
    <circle cx="48" cy="38" r="2" fill="${P.paper}" opacity="0.6"/>
    ${face(50, 66, 0.7)}
  `),
  toy('tt-friend-7', `
    <path d="M16 86 A34 34 0 0 1 84 86" fill="none" stroke="${P.clay}" stroke-width="9" stroke-linecap="round"/>
    <path d="M24 86 A26 26 0 0 1 76 86" fill="none" stroke="${P.ochre}" stroke-width="9" stroke-linecap="round"/>
    <path d="M32 86 A18 18 0 0 1 68 86" fill="none" stroke="${P.sage}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="18" cy="90" r="10" fill="${P.birch}"/>
    <circle cx="82" cy="90" r="10" fill="${P.birch}"/>
    <circle cx="50" cy="96" r="16" fill="${P.skin}"/>
    <circle cx="50" cy="96" r="16" fill="url(#tt-friend-7-grain)"/>
    <ellipse cx="44" cy="90" rx="4" ry="2.4" fill="${P.paper}" opacity="0.4"/>
    ${face(50, 96, 0.7)}
  `),
];

function medallion(id, fill, inner) {
  return svg(id, `
    <ellipse cx="40" cy="70" rx="22" ry="5" fill="${P.walnut}" opacity="0.16"/>
    <g filter="url(#${id}-shadow)">
      <circle cx="40" cy="38" r="30" fill="${fill}"/>
      <circle cx="40" cy="38" r="30" fill="url(#${id}-grain)"/>
      <circle cx="40" cy="38" r="30" fill="none" stroke="${P.walnut}" stroke-width="2.2"/>
      <ellipse cx="30" cy="26" rx="8" ry="4" fill="${P.paper}" opacity="0.35"/>
      ${inner}
    </g>
  `, { w: 80, h: 80 });
}

export const TUNE_ICONS = {
  star: medallion('tt-tune-star', P.sky, `
    <polygon points="${starPoints(40, 40, 16, 7)}" fill="${P.ochre}"/>
    ${face(40, 40, 0.45)}
  `),
  lamb: medallion('tt-tune-lamb', P.sage, `
    <circle cx="28" cy="36" r="8" fill="${P.paper}"/>
    <circle cx="52" cy="36" r="8" fill="${P.paper}"/>
    <circle cx="40" cy="30" r="8" fill="${P.paper}"/>
    <ellipse cx="40" cy="44" rx="12" ry="10" fill="${P.skin}"/>
    ${face(40, 44, 0.4)}
  `),
  boat: medallion('tt-tune-boat', P.sky, `
    <path d="M16 46 H64 L58 58 H22 Z" fill="${P.clay}"/>
    <path d="M40 24 V46" stroke="${P.walnut}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M40 26 L56 46 H40 Z" fill="${P.paper}"/>
    <path d="M18 64 Q28 60 38 64 T58 64" fill="none" stroke="${P.walnut}" stroke-width="2" stroke-linecap="round"/>
  `),
  buns: medallion('tt-tune-buns', P.birch, `
    <ellipse cx="28" cy="48" rx="10" ry="8" fill="${P.oak}"/>
    <ellipse cx="52" cy="48" rx="10" ry="8" fill="${P.oak}"/>
    <ellipse cx="40" cy="32" rx="11" ry="8" fill="${P.ochre}"/>
    <path d="M36 30 H44 M40 26 V34" stroke="${P.paper}" stroke-width="2" stroke-linecap="round"/>
  `),
  bridge: medallion('tt-tune-bridge', P.sky, `
    <path d="M14 50 H66 V56 H56 Q40 42 24 56 H14 Z" fill="${P.clay}"/>
    <rect x="20" y="32" width="8" height="20" rx="2" fill="${P.oak}"/>
    <rect x="52" y="32" width="8" height="20" rx="2" fill="${P.oak}"/>
    <path d="M18 34 L24 24 L30 34 Z" fill="${P.walnut}"/>
    <path d="M50 34 L56 24 L62 34 Z" fill="${P.walnut}"/>
  `),
  farm: medallion('tt-tune-farm', P.sage, `
    <ellipse cx="40" cy="42" rx="16" ry="14" fill="${P.paper}"/>
    <ellipse cx="22" cy="36" rx="8" ry="5" fill="${P.paper}"/>
    <ellipse cx="58" cy="36" rx="8" ry="5" fill="${P.paper}"/>
    <path d="M34 30 Q30 22 36 20" fill="none" stroke="${P.ochre}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M46 30 Q50 22 44 20" fill="none" stroke="${P.ochre}" stroke-width="2.4" stroke-linecap="round"/>
    ${face(40, 42, 0.45)}
  `),
  frere: medallion('tt-tune-frere', P.birch, `
    <path d="M40 18 V36" stroke="${P.ochre}" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 18 Q50 20 52 28" fill="none" stroke="${P.ochre}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="34" cy="40" rx="8" ry="6" fill="${P.ochre}" transform="rotate(-18 34 40)"/>
    <rect x="24" y="44" width="28" height="8" rx="3" fill="${P.oak}"/>
  `),
  oldman: medallion('tt-tune-oldman', P.oak, `
    <circle cx="40" cy="36" r="12" fill="${P.skin}"/>
    <path d="M28 34 Q40 28 52 34" fill="none" stroke="${P.walnut}" stroke-width="2" stroke-linecap="round"/>
    ${face(40, 38, 0.45)}
    <path d="M48 48 L58 62" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="40" cy="58" rx="14" ry="8" fill="${P.birch}"/>
  `),
  joy: medallion('tt-tune-joy', P.clay, `
    <circle cx="40" cy="40" r="12" fill="${P.ochre}"/>
    <g stroke="${P.ochre}" stroke-width="3" stroke-linecap="round">
      <path d="M40 20 V24"/><path d="M40 56 V60"/><path d="M20 40 H24"/><path d="M56 40 H60"/>
    </g>
    ${face(40, 40, 0.4)}
  `),
  bells: medallion('tt-tune-bells', P.sky, `
    <path d="M28 30 C28 22 40 22 40 30 L42 42 H26 Z" fill="${P.ochre}"/>
    <path d="M44 32 C44 24 56 24 56 32 L58 44 H42 Z" fill="${P.ochre}"/>
    <ellipse cx="34" cy="44" rx="9" ry="3" fill="${P.oak}"/>
    <ellipse cx="50" cy="46" rx="9" ry="3" fill="${P.oak}"/>
    <circle cx="34" cy="48" r="2" fill="${P.walnut}"/>
    <circle cx="50" cy="50" r="2" fill="${P.walnut}"/>
  `),
  moon: medallion('tt-tune-moon', P.sky, `
    <path d="M36 22 A16 16 0 1 0 54 46 A12 12 0 1 1 36 22Z" fill="${P.ochre}"/>
    <rect x="46" y="48" width="6" height="12" rx="1.5" fill="${P.birch}"/>
    <path d="M49 42 Q53 46 49 50 Q45 46 49 42Z" fill="${P.clay}"/>
  `),
  lullaby: medallion('tt-tune-lullaby', P.birch, `
    <path d="M18 40 H62 Q60 56 40 56 Q20 56 18 40Z" fill="${P.clay}"/>
    <path d="M22 42 H58" stroke="${P.paper}" stroke-width="2" stroke-linecap="round"/>
    <polygon points="${starPoints(40, 28, 8, 3.5)}" fill="${P.ochre}"/>
  `),
};

export const HINT_STAR = `
<svg viewBox="0 0 32 32" aria-hidden="true">
  <polygon points="${starPoints(16, 16, 13, 6)}" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;

export const PARTY_STAR = svg('tt-party', `
  <ellipse cx="100" cy="176" rx="46" ry="8" fill="${P.walnut}" opacity="0.16"/>
  <g filter="url(#tt-party-shadow)">
    <polygon points="${starPoints(102, 108, 70, 32)}" fill="${P.walnut}" opacity="0.2"/>
    <polygon points="${starPoints(100, 100, 72, 32)}" fill="${P.ochre}"/>
    <polygon points="${starPoints(100, 100, 72, 32)}" fill="url(#tt-party-grain)"/>
    ${face(100, 104, 1.6)}
  </g>
`, { w: 200, h: 200 });

export const ECHO_ICON = svg('tt-echo-icon', `
  <g filter="url(#tt-echo-icon-shadow)">
    <rect x="14" y="18" width="52" height="44" rx="8" fill="${P.birch}"/>
    <rect x="14" y="18" width="52" height="44" rx="8" fill="url(#tt-echo-icon-grain)"/>
    <rect x="18" y="22" width="44" height="28" rx="4" fill="${P.sky}"/>
    <path d="M18 36 H62 M40 22 V50" stroke="${P.walnut}" stroke-width="2" opacity="0.45"/>
    <rect x="12" y="58" width="56" height="8" rx="3" fill="${P.oak}"/>
    <circle cx="30" cy="54" r="6" fill="${P.ochre}"/>
    <circle cx="48" cy="50" r="5" fill="${P.clay}"/>
  </g>
`, { w: 80, h: 80 });

const arrow = (id, flip) => svg(id, `
  <g${flip ? ' transform="translate(60 0) scale(-1 1)"' : ''} filter="url(#${id}-shadow)">
    <path d="M40 14 L46 18 L46 42 L40 46 L16 32 Q12 30 16 28 Z" fill="${P.oak}"/>
    <path d="M40 14 L46 18 L46 42 L40 46 L16 32 Q12 30 16 28 Z" fill="url(#${id}-grain)"/>
    <path d="M36 22 L20 30 L36 38" fill="none" stroke="${P.paper}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
`, { w: 60, h: 60 });

export const ARROW_LEFT = arrow('tt-arrow-l', false);
export const ARROW_RIGHT = arrow('tt-arrow-r', true);

export const TIER_STAR = `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <polygon points="${starPoints(20, 20, 16, 7)}" stroke="${P.walnut}" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

export const MOON_SLOT = `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <path d="M18 6 A14 14 0 1 0 34 24 A11 11 0 1 1 18 6Z" fill="${P.birch}" stroke="${P.walnut}" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

export const DUET_ICON = svg('tt-duet', `
  <g filter="url(#tt-duet-shadow)">
    <ellipse cx="30" cy="48" rx="14" ry="18" fill="${P.sage}"/>
    <ellipse cx="30" cy="48" rx="14" ry="18" fill="url(#tt-duet-grain)"/>
    <circle cx="30" cy="28" r="10" fill="${P.skin}"/>
    <ellipse cx="50" cy="52" rx="14" ry="16" fill="${P.clay}"/>
    <circle cx="50" cy="34" r="10" fill="${P.skin}"/>
    ${face(30, 28, 0.4)}
    ${face(50, 34, 0.4)}
  </g>
`, { w: 80, h: 80 });

export const VOICE_ICONS = {
  bell: svg('tt-voice-bell', `
    <g filter="url(#tt-voice-bell-shadow)">
      <path d="M40 10 V18" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="40" cy="10" r="3.5" fill="${P.ochre}"/>
      <path d="M24 34 C24 22 56 22 56 34 L60 48 H20 Z" fill="${P.ochre}"/>
      <path d="M24 34 C24 22 56 22 56 34 L60 48 H20 Z" fill="url(#tt-voice-bell-grain)"/>
      <ellipse cx="40" cy="50" rx="22" ry="7" fill="${P.oak}"/>
      <circle cx="40" cy="60" r="4" fill="${P.walnut}"/>
      <ellipse cx="32" cy="32" rx="4" ry="6" fill="${P.paper}" opacity="0.4"/>
    </g>
  `, { w: 80, h: 80 }),
  box: svg('tt-voice-box', `
    <g filter="url(#tt-voice-box-shadow)">
      <rect x="16" y="36" width="48" height="28" rx="6" fill="${P.oak}"/>
      <rect x="16" y="36" width="48" height="28" rx="6" fill="url(#tt-voice-box-grain)"/>
      <path d="M16 46 H64" stroke="${P.walnut}" stroke-width="2" opacity="0.45"/>
      <rect x="24" y="52" width="32" height="5" rx="2" fill="${P.paper}"/>
      <circle cx="58" cy="30" r="3" fill="${P.walnut}"/>
      <path d="M58 30 C70 18 66 42 58 34" fill="none" stroke="${P.walnut}" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="${starPoints(34, 22, 8, 3.5)}" fill="${P.ochre}"/>
    </g>
  `, { w: 80, h: 80 }),
  piano: svg('tt-voice-piano', `
    <g filter="url(#tt-voice-piano-shadow)">
      <rect x="10" y="24" width="60" height="36" rx="8" fill="${P.birch}"/>
      <rect x="10" y="24" width="60" height="36" rx="8" fill="url(#tt-voice-piano-grain)"/>
      <rect x="10" y="24" width="60" height="36" rx="8" fill="none" stroke="${P.walnut}" stroke-width="2"/>
      <rect x="16" y="30" width="14" height="24" rx="2" fill="${P.paper}"/>
      <rect x="33" y="30" width="14" height="24" rx="2" fill="${P.paper}"/>
      <rect x="50" y="30" width="14" height="24" rx="2" fill="${P.paper}"/>
      <rect x="27" y="30" width="7" height="14" rx="1.5" fill="${P.walnut}"/>
      <rect x="44" y="30" width="7" height="14" rx="1.5" fill="${P.walnut}"/>
    </g>
  `, { w: 80, h: 80 }),
  xylo: svg('tt-voice-xylo', `
    <g filter="url(#tt-voice-xylo-shadow)">
      <path d="M12 28 H68 M12 58 H68" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
      <rect x="14" y="20" width="8" height="42" rx="3" fill="${P.sky}"/>
      <rect x="26" y="24" width="8" height="36" rx="3" fill="${P.sage}"/>
      <rect x="38" y="28" width="8" height="30" rx="3" fill="${P.ochre}"/>
      <rect x="50" y="32" width="8" height="24" rx="3" fill="${P.clay}"/>
      <rect x="62" y="36" width="8" height="18" rx="3" fill="${P.oak}"/>
      <path d="M30 68 L52 60" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="54" cy="59" r="4" fill="${P.clay}"/>
    </g>
  `, { w: 80, h: 80 }),
  kitty: svg('tt-voice-kitty', `
    <g filter="url(#tt-voice-kitty-shadow)">
      <path d="M22 40 L24 18 L38 32 Z" fill="${P.oak}"/>
      <path d="M58 40 L56 18 L42 32 Z" fill="${P.oak}"/>
      <path d="M26 34 L28 24 L34 32 Z" fill="${P.clay}"/>
      <path d="M54 34 L52 24 L46 32 Z" fill="${P.clay}"/>
      <ellipse cx="40" cy="48" rx="22" ry="18" fill="${P.oak}"/>
      <ellipse cx="40" cy="48" rx="22" ry="18" fill="url(#tt-voice-kitty-grain)"/>
      <ellipse cx="40" cy="52" rx="10" ry="7" fill="${P.birch}"/>
      ${face(40, 46, 0.55)}
      <path d="M14 50 H24 M56 50 H66" stroke="${P.walnut}" stroke-width="1.6" stroke-linecap="round"/>
    </g>
  `, { w: 80, h: 80 }),
};

export const HOME_ICON = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 28 V50 H48 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M28 50 V38 H36 V50" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>
</svg>`;
