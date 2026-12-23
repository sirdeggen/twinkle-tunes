// Rule chips: picture-sentences that say what the board must satisfy. A chip is not a button.
// Kept = amber ring and a check mark (never colour alone); open = plain. Never red.
import { ruleStatus } from '../logic/check.js';

/** Chips per puzzle: words, the rules (by index into p.rules) it covers, and a picture key. */
export const CHIPS = {
  p02: [{ text: 'Up or down', rules: [0], pic: 'arrows' }],
  p09: [{ text: 'Fill 8 beats', rules: [0], pic: 'dots' }, { text: 'Start and end on Do', rules: [1, 2], pic: 'door' }, { text: 'No twins in a row', rules: [3], pic: 'twins' }, { text: 'A long note', rules: [4], pic: 'long' }, { text: 'Two short notes', rules: [5], pic: 'short2' }],
  p14: [{ text: 'Start and end on Do', rules: [0, 2], pic: 'door' }, { text: 'Question ends away from home', rules: [1], pic: 'question' }, { text: 'Answer starts like the question', rules: [3], pic: 'match' }, { text: 'Steps and skips only', rules: [4], pic: 'stepskip' }, { text: 'Use 3 friends', rules: [5], pic: 'three' }],
  p15: [{ text: 'Hare comes before Owl', rules: [0], pic: 'before' }, { text: 'Owl sits beside Robin', rules: [1], pic: 'beside' }, { text: 'Robin is not last', rules: [2], pic: 'notlast' }, { text: 'Ends higher than it starts', rules: [3], pic: 'higher' }, { text: 'Badger is not first', rules: [4], pic: 'notfirst' }],
  p16: [{ text: 'Each skips one friend', rules: [0], pic: 'stack' }],
  p17: [{ text: 'The chord holds the big bead', rules: [0], pic: 'inchord' }, { text: 'Last chord: Home', rules: [1], pic: 'home' }, { text: 'Use Away once', rules: [2], pic: 'hop' }],
  p18: [{ text: 'Start and end on Do', rules: [0, 2], pic: 'door' }, { text: 'Question ends away from home', rules: [1], pic: 'question' }, { text: 'Answer starts like the question', rules: [3], pic: 'match' }, { text: 'No big jumps, no twins', rules: [4, 5], pic: 'hop' }, { text: 'Use 4 friends', rules: [6], pic: 'four' }, { text: 'The chord holds the tune\u2019s note', rules: [7], pic: 'inchord' }, { text: 'Question chord Almost, last chord Home', rules: [8, 9], pic: 'chords', wide: true }],
};

const S = 'fill="none" stroke="#F4ECD8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="#07060c" stroke-width="1.2"/>`;
const PICS = {
  arrows: `<path d="M10 24 V8 M5 13 l5 -5 5 5 M26 8 V24 M21 19 l5 5 5 -5" ${S}/>`,
  dots: `<g fill="#F4ECD8">${Array.from({ length: 8 }, (_, i) => `<circle cx="${5 + i * 4.6}" cy="16" r="1.8"/>`).join('')}</g>`,
  door: `<path d="M6 24 V14 Q6 6 14 6 Q22 6 22 14 V24 Z" ${S}/><path d="M24 16 h8 m-4 -4 l4 4 -4 4" ${S}/>`,
  twins: `${dot(12, 16, '#C8203A')}${dot(24, 16, '#C8203A')}<path d="M8 6 L28 26 M28 6 L8 26" ${S} stroke-width="1.8"/>`,
  long: `<rect x="4" y="12" width="28" height="8" rx="3" ${S}/>`,
  short2: `<rect x="3" y="12" width="12" height="8" rx="3" ${S}/><rect x="19" y="12" width="12" height="8" rx="3" ${S}/>`,
  question: `<path d="M12 11 Q12 5 18 5 Q24 5 24 10 Q24 14 18 16 V19" ${S}/><circle cx="18" cy="24" r="1.6" fill="#F4ECD8"/>`,
  match: `${dot(10, 16, '#2457C9')}${dot(26, 16, '#2457C9')}<path d="M16 16 h4" ${S}/>`,
  stepskip: `<path d="M4 24 h8 v-8 h8 v-8 h8" ${S}/>`,
  three: `${dot(8, 16, '#C8203A')}${dot(18, 16, '#2457C9')}${dot(28, 16, '#F2C21E')}`,
  four: `${dot(6, 16, '#C8203A')}${dot(15, 16, '#2457C9')}${dot(24, 16, '#F2C21E')}${dot(33, 16, '#1E9A5A')}`,
  before: `${dot(8, 16, '#F2C21E')}<path d="M14 16 h8 m-3 -3 l3 3 -3 3" ${S}/>${dot(28, 16, '#2457C9')}`,
  beside: `${dot(13, 16, '#2457C9')}${dot(23, 16, '#7B3FC4')}`,
  notlast: `${dot(18, 14, '#7B3FC4')}<path d="M4 26 h28" ${S}/><path d="M24 4 L34 24" ${S} stroke="#FFB45A"/>`,
  notfirst: `${dot(18, 14, '#C8203A')}<path d="M4 26 h28" ${S}/><path d="M4 4 L14 24" ${S} stroke="#FFB45A"/>`,
  higher: `${dot(8, 24, '#C8203A')}${dot(28, 8, '#EDE6D0')}`,
  stack: `${dot(18, 24, '#C8203A')}${dot(18, 15, '#F2C21E')}${dot(18, 6, '#2457C9')}`,
  inchord: `<rect x="6" y="4" width="24" height="24" rx="5" ${S}/><circle cx="18" cy="16" r="5" fill="#F2C21E" stroke="#07060c" stroke-width="1.2"/>`,
  home: `<path d="M6 16 L18 5 L30 16 V27 H6 Z" ${S}/>`,
  hop: `<path d="M4 22 q8 -16 14 0 q6 -12 12 -6" ${S}/>`,
  chords: `<rect x="3" y="6" width="13" height="20" rx="3" ${S}/><rect x="20" y="6" width="13" height="20" rx="3" ${S}/>`,
};

export function chipEl(c) {
  const el = document.createElement('div');
  el.className = 'chip';
  el.innerHTML = `<svg class="chip-pic" viewBox="0 0 36 32" width="34" height="30" aria-hidden="true">${PICS[c.pic] || ''}</svg><span class="chip-text">${c.text}</span><span class="chip-check" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><circle cx="10" cy="10" r="9" fill="#E2BD5F" stroke="#07060c" stroke-width="1.6"/><path d="M5.5 10.4 L8.7 13.4 L14.6 6.8" fill="none" stroke="#07060c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  return el;
}

/** The chip rows for a puzzle: { el, update(work) } with live status. */
export function createChips(p) {
  const defs = CHIPS[p.id] || [];
  const el = document.createElement('div'); el.className = `chips${defs.length >= 6 ? ' grid' : ''}`; el.setAttribute('role', 'list');
  const items = defs.map((c) => { const e = chipEl(c); e.setAttribute('role', 'listitem'); if (c.wide) e.classList.add('wide'); el.appendChild(e); return { c, e }; });
  function update(work, complete = true) {
    const st = ruleStatus(p, work, complete);
    for (const { c, e } of items) {
      const kept = c.rules.every((i) => st[i]);
      e.classList.toggle('kept', kept);
      e.setAttribute('aria-label', `${c.text}, ${kept ? 'kept' : 'not yet'}`);
    }
    return items.map(({ c }) => c.rules.every((i) => st[i]));
  }
  return { el, update, count: defs.length, defs };
}
