// Audrey: a golden-blonde ponytail, teal wool coat, cream scarf, navy trousers, brown boots, a brass lantern.
// One SVG (124 x 200 units, she is 100 wide at the shoulders) with every pose in it; data-state picks which
// parts show (see style.css). Faces are natural: round eyes, no lashes, no lip colour, rounder cheeks.
import { poly as P, ell as E, eye, hot as hl, LEAD } from './glass.js';

const limb = (d, hand, { w = 12, color = '#1F8A8A', hi = '#6FD0D0', skin = true } = {}) =>
  `<path d="${d}" fill="none" stroke="${LEAD}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${hi}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".5" transform="translate(-2.4,-2.4)"/>` +
  (skin ? E(hand[0], hand[1], 6.4, 6.4, 'skin', 2.6) : '');

const lantern = (x, y) => `<g class="lantern" transform="translate(${x} ${y})"><g class="lsw">${P('-9,0 9,0 7,24 -7,24', 'brass', 2.6)}${P('-6.4,3 6.4,3 5,21 -5,21', 'amber', 1.6)}<path d="M-5 0 Q0 -11 5 0" fill="none" stroke="${LEAD}" stroke-width="2.6"/>${E(0, 12, 15, 15, 'amber', 0).replace('fill="url(#g-amber)"', 'fill="url(#hot)"').replace('stroke="#07060c"', 'stroke="none"')}</g></g>`;

const face = () => `
  <g class="eyes">${eye(41, 44, 3.6)}${eye(63, 44, 3.6)}</g>
  <path d="M35 36 Q41 32.5 47 36 M57 36 Q63 32.5 69 36" fill="none" stroke="#6a4a30" stroke-width="1.7" stroke-linecap="round"/>
  <g class="m-smile"><path d="M46 54 Q52 59 58 54" fill="none" stroke="#2a1a14" stroke-width="1.9" stroke-linecap="round"/></g>
  <g class="m-wide"><path d="M43 53 Q52 63 61 53 Z" fill="#7a2a28" stroke="#2a1a14" stroke-width="1.6" stroke-linejoin="round"/><path d="M45.5 54 Q52 56.5 58.5 54 L58 55.4 Q52 58 46 55.4Z" fill="#fff" opacity=".9"/></g>
  <g class="m-open"><ellipse cx="52" cy="56" rx="4.6" ry="5.6" fill="#6a1c20" stroke="#2a1a14" stroke-width="1.6"/></g>
  <ellipse cx="33" cy="52" rx="6" ry="4.4" fill="#E9967A" opacity=".45"/><ellipse cx="71" cy="52" rx="6" ry="4.4" fill="#E9967A" opacity=".45"/>`;

const head = () => `<g class="head">
  ${E(52, 41, 27.5, 26.5, 'skin', 3.4)}
  ${P('24,38 27,19 43,8 62,9 79,24 79,42 71,29 58,24 44,28 36,33 30,46', 'gold', 3.2)}
  ${P('44,28 56,23 70,28 62,21', 'amber', 2)}
  <g stroke="#8A6A1C" stroke-width="1" opacity=".22"><path d="M34 22 l14 -10 M40 28 l16 -16 M52 30 l18 -18 M62 30 l14 -14 M30 34 l10 -10"/></g>
  ${P('76,25 85,30 80,39', 'rose', 2.4)}
  ${face()}
  ${hl(44, 34, 14, 10, 0.8)}
</g>`;

const pony = () => `<g class="pony">${P('62,34 84,28 94,54 90,92 78,72 72,50', 'gold', 3)}${P('80,34 91,56 87,84', 'amber', 2)}<path d="M84 30 L88 86" stroke="#8A6A1C" stroke-width="1" opacity=".3"/></g>`;

const coat = () => `${P('28,70 74,70 82,142 22,142', 'teal', 3.4)}${P('46,70 56,70 56,142 46,142', 'cream', 2.4)}${E(51, 96, 2.6, 2.6, 'brown', 1.6)}${E(51, 116, 2.6, 2.6, 'brown', 1.6)}${P('30,70 74,70 70,81 34,81', 'cream', 3)}${P('36,78 48,78 46,98 38,98', 'cream', 2.2)}`;

const legsA = () => `${P('38,138 50,138 50,186 36,186', 'navy', 3)}${P('52,138 64,138 64,186 52,186', 'navy', 3)}${P('30,186 50,186 52,197 28,197', 'brown', 3)}${P('50,186 70,186 72,197 48,197', 'brown', 3)}`;
const legsB = () => `${P('34,138 47,138 42,186 28,186', 'navy', 3)}${P('54,138 66,138 74,184 60,184', 'navy', 3)}${P('22,186 42,186 44,197 20,197', 'brown', 3)}${P('60,184 80,184 82,195 58,195', 'brown', 3)}`;
const legsSit = () => `${P('26,170 48,170 46,189 28,189', 'navy', 3)}${P('54,170 76,170 74,189 56,189', 'navy', 3)}${E(37,168,15,11,'navy',3)}${E(65,168,15,11,'navy',3)}${P('24,187 49,187 51,198 22,198', 'brown', 3)}${P('53,187 78,187 80,198 51,198', 'brown', 3)}`;

const armR = {
  down: () => limb('M76 76 L90 92 L90 114', [90, 120]),
  ear: () => limb('M76 76 L95 78 L87 52', [85, 46]),
  chin: () => limb('M76 76 L92 96 L66 66', [62, 62]),
  up: () => limb('M76 76 L94 58 L98 34', [98, 28]),
  point: () => limb('M76 76 L98 84 L114 80', [118, 79]),
};
const armL = {
  hold: () => limb('M26 76 L14 94 L14 122', [14, 128]) + lantern(14, 130),
  low: () => limb('M26 76 L18 100 L18 132', [18, 138]) + lantern(18, 140),
  none: () => limb('M26 76 L14 94 L18 122', [18, 128]),
};

const upper = () => `${pony()}${coat()}`;

/** Audrey seen from behind (the ending): hair, the back of the coat, the ponytail hanging down. */
const backPose = () => `<g class="pose back">${legsA()}${P('28,70 74,70 82,142 22,142', 'teal', 3.4)}${P('26,68 76,68 72,80 32,80', 'cream', 3)}${limb('M26 76 L18 98 L20 126', [20, 130])}${limb('M76 76 L84 98 L82 126', [82, 130])}${E(52, 41, 27.5, 26.5, 'gold', 3.4)}<g stroke="#8A6A1C" stroke-width="1" opacity=".25"><path d="M30 22 l16 -10 M36 30 l22 -18 M48 34 l26 -22 M60 34 l18 -16 M30 40 l10 -10"/></g><path d="M52 20 Q78 26 76 58 Q74 88 60 102 Q54 84 54 60 Q48 42 52 20 Z" fill="url(#g-gold)" stroke="#07060c" stroke-width="3" stroke-linejoin="round"/><path d="M62 30 Q70 56 62 94" fill="none" stroke="#E8891A" stroke-width="3.4" stroke-linecap="round" opacity=".7"/><ellipse cx="56" cy="24" rx="8" ry="6" fill="url(#g-rose)" stroke="#07060c" stroke-width="2.4"/></g>`;

/** The whole figure, all poses. */
export function girlMarkup() {
  const standing = `<g class="pose stand">
    <g class="legsA">${legsA()}</g><g class="legsB">${legsB()}</g>
    ${upper()}
    <g class="al al-hold">${armL.hold()}</g><g class="al al-low">${armL.low()}</g>
    ${head()}
    ${Object.entries(armR).map(([k, f]) => `<g class="ar ar-${k}">${f()}</g>`).join('')}
  </g>`;
  const sitting = `<g class="pose sit">
    <g transform="translate(0 40)">${upper()}${armL.none()}${head()}${armR.down()}</g>
    ${legsSit()}
    <g transform="translate(-2 168)">${lantern(10, 0).replace(/transform="translate\(10 0\)"/, 'transform="translate(10 0)"')}</g>
  </g>`;
  return standing + sitting + backPose();
}

/** Audrey as a DOM element. States: idle, listening, thinking, glad, singing, pointing, walking, sitting. */
export function girlEl(state = 'idle') {
  const el = document.createElement('div');
  el.className = 'gl';
  el.dataset.state = state;
  el.innerHTML = `<svg viewBox="-6 0 124 200" width="100%" height="100%" aria-hidden="true" overflow="visible"><ellipse cx="54" cy="196" rx="44" ry="5" fill="#000" opacity=".35"/>${girlMarkup()}</svg>`;
  return el;
}
