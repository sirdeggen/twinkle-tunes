// A jewel: a glass cabochon with the singer's face and its row of pips. The thing she places.
import { creatureOf, CREATURES } from '../data/creatures.js';
import { GLASS, LEAD, eye } from './glass.js';

const FACE = {
  0: '<path d="M44 24 L50 22 L56 24 L55 40 L50 48 L45 40 Z" fill="#EDE6D0" stroke="#07060c" stroke-width="2"/>',
  4: '<circle cx="38" cy="44" r="9" fill="#fff" stroke="#07060c" stroke-width="2"/><circle cx="62" cy="44" r="9" fill="#fff" stroke="#07060c" stroke-width="2"/>',
};

const L = '#07060c';
const poly = (pts, g, w = 3) => `<polygon points="${pts}" fill="url(#g-${g})" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ell = (cx, cy, rx, ry, g, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g-${g})" stroke="${L}" stroke-width="3" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
/** What sticks out behind the cabochon: ears, tufts, spikes, wings. */
const BEHIND = {
  0: () => ell(24, 16, 10, 10, 'ink') + ell(76, 16, 10, 10, 'ink'),
  1: () => [-60, -40, -20, 0, 20, 40, 60].map((a) => poly(`${50 + 40 * Math.sin(a * Math.PI / 180) - 6},${50 - 40 * Math.cos(a * Math.PI / 180) + 4} ${50 + 52 * Math.sin(a * Math.PI / 180)},${50 - 52 * Math.cos(a * Math.PI / 180) - 4} ${50 + 40 * Math.sin(a * Math.PI / 180) + 6},${50 - 40 * Math.cos(a * Math.PI / 180) + 4}`, 'amber', 2.4)).join(''),
  2: () => ell(34, 2, 7, 22, 'topaz', -8) + ell(66, 2, 7, 22, 'topaz', 8),
  3: () => poly('22,30 26,0 46,16', 'emerald') + poly('78,30 74,0 54,16', 'emerald'),
  4: () => poly('24,24 28,2 42,14', 'cobalt') + poly('76,24 72,2 58,14', 'cobalt'),
  5: () => '',
  6: () => poly('86,46 100,18 94,52', 'brown', 2.6),
  7: () => poly('10,40 -8,34 -6,60 6,52 14,64 20,52', 'moon', 2.6) + poly('90,40 108,34 106,60 94,52 86,64 80,52', 'moon', 2.6),
};
const BEAK = { 4: '<polygon points="45,56 55,56 50,66" fill="#E8891A" stroke="#07060c" stroke-width="2"/>', 5: '<polygon points="28,52 14,56 28,62" fill="#FFD27A" stroke="#07060c" stroke-width="2.4"/>', 6: '<polygon points="28,52 12,50 28,60" fill="#8A4208" stroke="#07060c" stroke-width="2.4"/>', 2: '<ellipse cx="50" cy="58" rx="4" ry="3" fill="#FF9AD0" stroke="#07060c" stroke-width="1.6"/>', 3: '<ellipse cx="50" cy="59" rx="4" ry="3" fill="#07060c"/>' };

/** The jewel for a degree, `size` px wide (and tall, with pips under). */
export function jewelEl(deg, size = 80, { dim = false, wide = 0 } = {}) {
  const c = CREATURES[deg] || creatureOf(0);
  const el = document.createElement('div');
  el.className = 'jewel';
  el.dataset.deg = String(deg);
  el.style.width = `${wide || size}px`; el.style.height = `${size}px`;
  el.style.setProperty('--glow', c.hex);
  const [a, b, d] = GLASS[c.glass];
  const pips = Array.from({ length: c.pips }, (_, i) => `<circle cx="${50 + (i - (c.pips - 1) / 2) * 6.4}" cy="86" r="2.2" fill="#F4ECD8"/>`).join('');
  if (wide) {
    el.dataset.wide = '1';
    el.innerHTML = `<svg viewBox="0 0 200 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" overflow="visible"><defs><radialGradient id="jw${deg}" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs><rect x="5" y="6" width="190" height="88" rx="44" fill="url(#jw${deg})" stroke="${LEAD}" stroke-width="5"/><ellipse cx="70" cy="30" rx="46" ry="12" fill="url(#hot)" opacity=".8"/><path d="M20 80 H180" stroke="#fff" stroke-width="1.6" opacity=".2" stroke-linecap="round"/><g transform="translate(50 0)">${FACE[deg] || ''}${eye(40, 46, 4.4)}${eye(60, 46, 4.4)}${BEAK[deg] || ''}${deg === 4 || deg === 5 || deg === 6 ? '' : '<path d="M43 62 Q50 68 57 62" fill="none" stroke="#2a1a14" stroke-width="2.4" stroke-linecap="round"/>'}${pips}</g></svg>`;
    return el;
  }
  el.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" overflow="visible">
    ${BEHIND[deg] ? BEHIND[deg]() : ''}<defs><radialGradient id="jg${deg}" cx="40%" cy="34%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
    <circle cx="50" cy="50" r="44" fill="url(#jg${deg})" stroke="${LEAD}" stroke-width="5"/>
    <ellipse cx="38" cy="30" rx="20" ry="12" fill="url(#hot)" opacity=".8"/>
    <g opacity="${dim ? 0.6 : 1}">${FACE[deg] || ''}${eye(40, 46, 4.4)}${eye(60, 46, 4.4)}${BEAK[deg] || ''}${deg === 4 || deg === 5 || deg === 6 ? '' : '<path d="M43 62 Q50 68 57 62" fill="none" stroke="#2a1a14" stroke-width="2.4" stroke-linecap="round"/>'}</g>
    ${pips}
    <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="1.4" opacity=".25"/>
  </svg>`;
  return el;
}
