// Pip: a sparrow patched with scraps of coloured glass. States: idle, listening, glad, thinking, wiggle, asleep, flying.
import { poly as P, ell as E, eye, hot as hl } from './glass.js';

export function pipMarkup() {
  return `<g class="pip-body">
  <g class="wing-back">${P('56,56 80,64 72,78 52,70', 'cobalt', 2.6)}</g>
  <g class="tail">${P('70,60 98,52 94,62 100,68 70,72', 'brown', 2.8)}</g>
  ${E(44, 62, 24, 19, 'amber')}
  <g class="wing">${P('30,58 50,52 54,72 34,76', 'ruby', 2.6)}${P('48,70 66,64 62,78 50,80', 'cobalt', 2.6)}${P('38,60 50,57 52,66 40,68', 'emerald', 2)}</g>
  <g class="pip-head">${E(34, 40, 16, 15, 'amber')}${P('26,28 36,24 38,32', 'emerald', 2.4)}
    <g class="pbeak">${P('21,40 7,43 21,47', 'gold', 2.4)}</g>
    <g class="pip-eye">${eye(30, 37, 3.2)}</g><path class="pip-sleep" d="M26 38 q4 3 8 0" fill="none" stroke="#2a1a14" stroke-width="1.8" stroke-linecap="round"/>
    ${hl(30, 33, 7, 5)}
  </g>
  ${P('38,80 40,95 34,95', 'brown', 2)}${P('48,80 50,95 44,95', 'brown', 2)}
  </g>`;
}

export function pipEl(state = 'idle') {
  const el = document.createElement('div');
  el.className = 'pip';
  el.dataset.state = state;
  el.innerHTML = `<svg viewBox="0 0 104 100" width="100%" height="100%" aria-hidden="true" overflow="visible">${pipMarkup()}</svg>`;
  return el;
}
