// A jewel: a glass cabochon with the singer's face and its row of pips. The thing she places.
import { creatureOf, CREATURES } from '../data/creatures.js';
import { GLASS, LEAD, eye } from './glass.js';

const FACE = {
  0: '<path d="M44 24 L50 22 L56 24 L55 40 L50 48 L45 40 Z" fill="#EDE6D0" stroke="#07060c" stroke-width="2"/>',
  4: '<circle cx="38" cy="44" r="9" fill="#fff" stroke="#07060c" stroke-width="2"/><circle cx="62" cy="44" r="9" fill="#fff" stroke="#07060c" stroke-width="2"/>',
};

/** The jewel for a degree, `size` px wide (and tall, with pips under). */
export function jewelEl(deg, size = 80, { dim = false } = {}) {
  const c = CREATURES[deg] || creatureOf(0);
  const el = document.createElement('div');
  el.className = 'jewel';
  el.dataset.deg = String(deg);
  el.style.width = `${size}px`; el.style.height = `${size}px`;
  el.style.setProperty('--glow', c.hex);
  const [a, b, d] = GLASS[c.glass];
  const pips = Array.from({ length: c.pips }, (_, i) => `<circle cx="${50 + (i - (c.pips - 1) / 2) * 6.4}" cy="86" r="2.2" fill="#F4ECD8"/>`).join('');
  el.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" overflow="visible">
    <defs><radialGradient id="jg${deg}" cx="40%" cy="34%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
    <circle cx="50" cy="50" r="44" fill="url(#jg${deg})" stroke="${LEAD}" stroke-width="5"/>
    <ellipse cx="38" cy="30" rx="20" ry="12" fill="url(#hot)" opacity=".8"/>
    <g opacity="${dim ? 0.6 : 1}">${FACE[deg] || ''}${eye(40, 46, 4.4)}${eye(60, 46, 4.4)}<path d="M43 60 Q50 66 57 60" fill="none" stroke="#2a1a14" stroke-width="2.4" stroke-linecap="round"/></g>
    ${pips}
    <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="1.4" opacity=".25"/>
  </svg>`;
  return el;
}
