// Mommy, Daddy, Mia and Luke (the ending only): the same glass style, full-length clothes, round faces.
import { poly as P, ell as E, eye, hot as hl, LEAD } from './glass.js';

const SPEC = {
  mommy: { hair: 'hair2', style: 'long', coat: 'forest', trousers: 'navy' },
  daddy: { hair: 'gold', style: 'short', coat: 'navy', trousers: 'ink' },
  mia: { hair: 'hair4', style: 'long', coat: 'red', trousers: 'navy' },
  luke: { hair: 'hair3', style: 'swept', coat: 'mustard', trousers: 'navy' },
};

const arm = (d, col, hand) => `<path d="${d}" fill="none" stroke="${LEAD}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>${E(hand[0], hand[1], 6, 6, 'skin', 2.6)}`;

/** States: stand, hands (hands together), glad (one arm up). */
export function personEl(id, state = 'stand') {
  const s = SPEC[id] || SPEC.mommy;
  const col = { forest: '#2F5E3E', navy: '#1E2A52', red: '#C23838', mustard: '#D9A62A', ink: '#1A1830' }[s.coat];
  const hairBack = s.style === 'long' ? P('26,32 78,32 84,100 70,96 66,60 38,60 32,96 18,100', s.hair, 3) : '';
  const hairTop = s.style === 'short' ? P('25,36 28,16 46,8 64,10 79,24 79,40 70,28 56,24 42,28 32,34', s.hair, 3.2) : s.style === 'swept' ? P('24,38 26,18 44,8 66,10 80,26 78,42 70,30 56,22 38,26 30,44', s.hair, 3.2) : P('24,38 27,17 44,8 62,10 79,22 79,42 72,28 58,22 44,26 34,32 29,46', s.hair, 3.2);
  const armsStand = arm('M28 78 L20 102 L22 124', col, [22, 130]) + arm('M76 78 L84 102 L82 124', col, [82, 130]);
  const armsHands = arm('M28 78 L24 104 L44 112', col, [48, 114]) + arm('M76 78 L80 104 L60 112', col, [56, 114]);
  const armsGlad = arm('M28 78 L20 102 L22 124', col, [22, 130]) + arm('M76 78 L92 60 L96 34', col, [97, 28]);
  const el = document.createElement('div');
  el.className = 'person';
  el.dataset.state = state;
  el.dataset.who = id;
  el.innerHTML = `<svg viewBox="0 0 110 200" width="100%" height="100%" aria-hidden="true" overflow="visible"><ellipse cx="52" cy="196" rx="38" ry="4.5" fill="#000" opacity=".35"/>
    ${hairBack}
    ${P('38,138 50,138 50,186 36,186', s.trousers, 3)}${P('52,138 64,138 64,186 52,186', s.trousers, 3)}${P('30,186 50,186 52,197 28,197', 'brown', 3)}${P('50,186 70,186 72,197 48,197', 'brown', 3)}
    ${P('26,70 78,70 86,146 18,146', s.coat, 3.4)}${P('46,70 58,70 58,146 46,146', 'cream', 2)}${P('28,70 76,70 72,82 32,82', 'cream', 3)}
    <g class="p-stand">${armsStand}</g><g class="p-hands">${armsHands}</g><g class="p-glad">${armsGlad}</g>
    ${E(52, 41, 27.5, 26.5, 'skin', 3.4)}${hairTop}
    ${eye(41, 44, 3.6)}${eye(63, 44, 3.6)}
    <path d="M35 36 Q41 32.5 47 36 M57 36 Q63 32.5 69 36" fill="none" stroke="#6a4a30" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M46 54 Q52 59 58 54" fill="none" stroke="#2a1a14" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="33" cy="52" rx="6" ry="4.4" fill="#E9967A" opacity=".45"/><ellipse cx="71" cy="52" rx="6" ry="4.4" fill="#E9967A" opacity=".45"/>
    ${hl(44, 34, 14, 10, 0.8)}</svg>`;
  return el;
}
