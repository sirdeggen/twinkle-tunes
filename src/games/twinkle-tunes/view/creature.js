// The eight glass singers. Each is a handful of glass facets in lead, in a 100 x 100 box.
// States are data attributes (idle, sing, glad, hint, thinking, asleep) styled in style.css.
import { poly as P, ell as E, eye, hot as hl, LEAD, SHEEN } from './glass.js';
import { CREATURES } from '../data/creatures.js';

const mouth = (x, y, w) => `<g class="sm"><path d="M${x - w} ${y} Q${x} ${y + w * 0.8} ${x + w} ${y}" fill="none" stroke="#2a1a14" stroke-width="1.8" stroke-linecap="round"/></g><ellipse class="mo" cx="${x}" cy="${y + w * 0.35}" rx="${w * 0.62}" ry="${w * 0.78}" fill="#3a0e12" stroke="#2a1a14" stroke-width="1.2"/>`;
const beak = (x, y) => `<polygon class="mo" points="${x - 4},${y} ${x + 4},${y} ${x},${y + 6}" fill="#3a0e12"/>`;

const BODY = {
  0: () => [E(50, 76, 27, 20, 'ruby'), E(26, 88, 9, 6, 'ink', 2.6), E(74, 88, 9, 6, 'ink', 2.6), E(50, 44, 24, 22, 'ruby'), E(31, 26, 8, 8, 'ink', 2.8), E(69, 26, 8, 8, 'ink', 2.8),
    E(31, 26, 3.6, 3.6, 'pink', 1.4), E(69, 26, 3.6, 3.6, 'pink', 1.4),
    P('44,24 50,22 56,24 55,40 50,48 45,40', 'moon', 2.6), P('36,30 42,26 44,42 38,50 33,42', 'clear', 2.4), P('64,30 58,26 56,42 62,50 67,42', 'clear', 2.4),
    E(50, 54, 6, 4.5, 'ink', 2.2), eye(39, 42), eye(61, 42), mouth(50, 59, 5), P('36,82 50,88 64,82 50,78', 'moon', 1.6), hl(42, 34, 12, 8)].join(''),
  1: () => [P('12,74 14,56 22,60 20,42 30,50 32,30 40,42 46,22 52,40 60,26 62,44 72,32 72,50 82,44 78,60 88,62 88,76', 'amber'), E(50, 70, 25, 20, 'gold'), P('44,52 56,52 50,62', 'amber', 2.4),
    E(50, 62, 4.6, 3.6, 'ink', 2), E(28, 52, 6, 7, 'pink', 2.6), E(72, 52, 6, 7, 'pink', 2.6), eye(40, 62), eye(60, 62), mouth(50, 71, 5), E(34, 90, 9, 5, 'brown', 2.6), E(66, 90, 9, 5, 'brown', 2.6), hl(40, 58, 10, 7)].join(''),
  2: () => [E(50, 78, 25, 19, 'topaz'), E(34, 24, 7, 24, 'topaz', 3.2, -8), E(66, 24, 7, 24, 'topaz', 3.2, 8), E(34, 26, 3.2, 17, 'pink', 2, -8), E(66, 26, 3.2, 17, 'pink', 2, 8), E(50, 54, 21, 19, 'topaz'),
    E(50, 62, 4.2, 3.2, 'pink', 2), eye(41, 50), eye(59, 50), mouth(50, 66, 5), E(36, 92, 9, 5, 'moon', 2.6), E(64, 92, 9, 5, 'moon', 2.6), E(50, 80, 11, 9, 'cream', 2), hl(42, 44, 10, 7)].join(''),
  3: () => [P('72,88 90,70 94,52 84,58 80,72 66,80', 'emerald'), P('94,52 90,44 84,58', 'moon', 2.4), E(48, 76, 22, 19, 'emerald'), P('28,40 30,10 44,28', 'emerald'), P('72,40 70,10 56,28', 'emerald'), P('29,34 30,17 38,28', 'ink', 2), P('71,34 70,17 62,28', 'ink', 2),
    P('30,42 70,42 76,56 50,80 24,56', 'emerald'), P('24,56 38,60 50,80', 'moon', 2.6), P('76,56 62,60 50,80', 'moon', 2.6), E(50, 66, 4.4, 3.4, 'ink', 2), eye(40, 50), eye(60, 50), mouth(50, 71, 4), E(38, 92, 8, 4.5, 'ink', 2.2), E(58, 92, 8, 4.5, 'ink', 2.2), hl(40, 46, 11, 7)].join(''),
  4: () => [E(50, 58, 29, 34, 'cobalt'), P('26,28 30,8 42,24', 'cobalt'), P('74,28 70,8 58,24', 'cobalt'), E(50, 70, 17, 18, 'moon', 2.6), P('36,60 50,70 64,60 50,66', 'clear', 1.6), P('40,72 50,80 60,72 50,76', 'clear', 1.6),
    E(37, 44, 11.5, 11.5, 'clear'), E(63, 44, 11.5, 11.5, 'clear'), eye(37, 45, 5.2), eye(63, 45, 5.2), P('45,50 55,50 50,60', 'amber', 2.4), beak(50, 51), P('14,56 24,52 22,86 12,80', 'cobalt', 2.6), P('86,56 76,52 78,86 88,80', 'cobalt', 2.6), E(40, 94, 7, 4, 'amber', 2.2), E(60, 94, 7, 4, 'amber', 2.2), hl(40, 32, 12, 8)].join(''),
  5: () => [P('62,76 90,86 84,92 60,84', 'violet', 2.8), E(48, 64, 28, 26, 'violet'), E(52, 72, 18, 17, 'rose', 2.6), E(44, 36, 19, 18, 'violet'), P('34,34 22,36 33,42', 'amber', 2.4), beak(30, 37), eye(42, 33, 3.2), P('62,62 82,56 70,80', 'cobalt', 2.6), P('42,90 44,98 38,98', 'amber', 2), P('54,90 56,98 50,98', 'amber', 2), hl(38, 26, 10, 7)].join(''),
  6: () => [P('60,66 84,36 92,40 78,66 70,74', 'rose', 2.8), E(46, 64, 24, 20, 'rose'), E(40, 44, 17, 16, 'rose'), P('28,42 12,40 28,48', 'brown', 2.4), beak(22, 43), eye(36, 41, 3), P('30,60 40,76 62,70 56,56', 'rose', 2.4), P('44,82 46,96 40,96', 'brown', 2), P('54,80 56,96 50,96', 'brown', 2), E(46, 70, 12, 8, 'cream', 2.2), hl(36, 36, 9, 6)].join(''),
  7: () => [P('46,40 8,34 4,56 14,52 20,66 30,58 38,70 46,54', 'moon'), P('54,40 92,34 96,56 86,52 80,66 70,58 62,70 54,54', 'moon'), P('46,40 20,50 30,58', 'clear', 2), P('54,40 80,50 70,58', 'clear', 2), E(50, 52, 12, 16, 'moon'), P('41,34 38,18 47,28', 'moon', 2.6), P('59,34 62,18 53,28', 'moon', 2.6), eye(45, 48, 2.8), eye(55, 48, 2.8), mouth(50, 56, 3.4), hl(46, 44, 8, 8)].join(''),
};

// Lead came across the main masses, clipped to each: the glass reads as cut facets set in lead
const MASS = {
  0: [[50, 76, 27, 20, 20], [50, 44, 24, 22, 70]], 1: [[50, 70, 25, 20, 10], [50, 44, 20, 12, 70]], 2: [[50, 78, 25, 19, 30], [50, 54, 21, 19, 80]],
  3: [[48, 76, 22, 19, 20], [50, 56, 22, 16, 60]], 4: [[50, 58, 29, 34, 15], [50, 70, 17, 18, 75]], 5: [[48, 64, 28, 26, 25], [44, 36, 19, 18, 70]],
  6: [[46, 64, 24, 20, 35], [40, 44, 17, 16, 80]], 7: [[50, 52, 12, 16, 20], [28, 52, 22, 12, 40], [72, 52, 22, 12, -40]],
};
let fcId = 0;
function facets(deg) {
  return (MASS[deg] || []).map(([cx, cy, rx, ry, a]) => {
    const id = `fc${fcId++ % 4000}`; const R = Math.max(rx, ry) * 1.3;
    const line = (ang, off) => { const t = (ang * Math.PI) / 180; const dx = Math.cos(t) * R; const dy = Math.sin(t) * R; const ox = -Math.sin(t) * off; const oy = Math.cos(t) * off; return `M${(cx + ox - dx).toFixed(1)} ${(cy + oy - dy).toFixed(1)} L${(cx + ox + dx).toFixed(1)} ${(cy + oy + dy).toFixed(1)}`; };
    const d = `${line(a, -ry * 0.1)} ${line(a + 62, ry * 0.25)} ${line(a - 58, -ry * 0.3)}`;
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke-linecap="round"><path d="${d}" stroke="${LEAD}" stroke-width="2.4" opacity=".85"/><path d="${d}" stroke="${SHEEN}" stroke-width=".7" opacity=".45" transform="translate(-.9 -.9)"/></g>`;
  }).join('');
}

/** Closed eyes for a sleeping lump. */
const SLEEP = '<g class="zz" fill="none" stroke="#9AA6E6" stroke-width="1.8" stroke-linecap="round"><path d="M36 50 q4 3 8 0"/><path d="M56 50 q4 3 8 0"/></g>';

export function creatureMarkup(deg, { dull = false } = {}) {
  let inner = (BODY[deg] || BODY[0])();
  if (!dull) inner += facets(deg);
  if (dull) inner = `<g filter="url(#glassDark)">${inner.replace(/url\(#g-[a-z0-9]+\)/g, 'url(#g-dull)').replace(/fill="#1a1010"/g, 'fill="#2A2850"')}</g>${SLEEP}`;
  return `<g class="body">${inner}</g>`;
}

let counter = 0;
/** A creature as a DOM element: ring, drawing and two light arcs. `state` is a data attribute. */
export function creatureEl(deg, { state = 'idle', size = 92, dull = false } = {}) {
  const c = CREATURES[deg];
  const el = document.createElement('div');
  counter += 1;
  el.className = 'cr';
  el.dataset.deg = String(deg);
  el.dataset.state = dull ? 'asleep' : state;
  el.style.setProperty('--glow', c.hex);
  el.style.setProperty('--bd', `${((deg * 1.37 + 0.6) % 4).toFixed(2)}s`);
  el.style.setProperty('--sz', `${size}px`);
  el.innerHTML = `<i class="cr-ring"></i><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" overflow="visible">${creatureMarkup(deg, { dull })}</svg><i class="cr-arc a"></i><i class="cr-arc b"></i>`;
  return el;
}

export function setState(el, state) { if (el) el.dataset.state = state; }

/** Sing: the glow ring and mouth for `ms`, then back to idle (or `after`). */
export function sing(el, ms = 450, after = 'idle') {
  if (!el) return;
  clearTimeout(el._t);
  el.dataset.state = 'idle';
  void el.offsetWidth;
  el.dataset.state = 'sing';
  el._t = setTimeout(() => { if (el.dataset.state === 'sing') el.dataset.state = after; }, Math.max(350, ms));
}

/** Quick hop (glad, tap). */
export function hop(el) {
  if (!el) return;
  el.classList.remove('hop');
  void el.offsetWidth;
  el.classList.add('hop');
}
