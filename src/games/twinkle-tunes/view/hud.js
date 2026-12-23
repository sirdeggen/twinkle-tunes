// Lancet tiles (round-topped glass buttons in lead), primary tiles, and the etched icons that go on them.
import { LEAD, SHEEN } from './glass.js';

const S = 'fill="none" stroke="#F4ECD8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="#F4ECD8" stroke="none"';
const GLOW = 'fill="none" stroke="#FFD27A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".18"';

/** Icons drawn in a 84 x 84 box, centred around (42, 40). */
export const ICONS = {
  home: `<path d="M26 58 V38 Q26 24 42 18 Q58 24 58 38 V58 Z" ${S}/><path d="M36 58 V44 Q36 37 42 35 Q48 37 48 44 V58" ${S}/><path d="M42 10 v4 M36 12 l2 3 M48 12 l-2 3" ${S} stroke-width="2"/><circle cx="42" cy="11" r="2.6" ${F}/>`,
  sound: `<path d="M22 36 h8 l12 -10 v32 l-12 -10 h-8 Z" ${S}/><path d="M50 34 q6 8 0 16 M56 28 q10 14 0 28" ${S}/>`,
  soundOff: `<path d="M20 36 h8 l12 -10 v32 l-12 -10 h-8 Z" ${S}/><path d="M50 34 l14 20 M64 34 l-14 20" ${S}/>`,
  window: `<circle cx="42" cy="40" r="19" ${S}/><circle cx="42" cy="40" r="5" ${S}/><path d="M42 21 v14 M42 45 v14 M25.5 30.5 l12 7 M46.5 42.5 l12 7 M25.5 49.5 l12 -7 M46.5 37.5 l12 -7" ${S} stroke-width="2.2"/>`,
  lamp: `<path d="M34 24 Q42 12 50 24" ${S}/><path d="M32 28 h20 l-3 24 h-14 Z" ${S}/><path d="M42 49 q-5 -6 0 -13 q5 7 0 13" ${F}/><path d="M31 56 h22" ${S}/><path d="M58 30 q6 6 0 14 M64 25 q10 11 0 24" ${S} stroke-width="2.2"/>`,
  sing: `<ellipse cx="34" cy="54" rx="9" ry="6.5" ${F} transform="rotate(-18 34 54)"/><path d="M42 51 V22 q10 2 14 12" ${S}/><path d="M58 20 q6 6 0 12 M63 16 q10 10 0 20" ${S} stroke-width="2.2"/>`,
  bell: `<path d="M30 52 Q30 26 42 22 Q54 26 54 52 Z" ${S}/><path d="M25 52 h34" ${S}/><circle cx="42" cy="59" r="3.4" ${F}/><path d="M42 16 v6" ${S}/>`,
  harp: `<path d="M26 58 V24 Q44 18 58 32 V58" ${S}/><path d="M33 56 V28 M40 56 V25 M47 56 V28 M53 56 V34" ${S} stroke-width="1.8"/>`,
  pipes: `<path d="M26 58 V36 M36 58 V24 M46 58 V30 M56 58 V18" ${S} stroke-width="7"/><path d="M22 60 h40" ${S}/>`,
  singer: `<circle cx="42" cy="30" r="10" ${S}/><ellipse cx="42" cy="33" rx="3" ry="3.8" ${F}/><path d="M26 58 Q42 40 58 58" ${S}/><path d="M60 22 q5 4 0 9" ${S} stroke-width="2"/>`,
  shard: `<path d="M28 26 L56 20 L61 48 L42 61 L25 50 Z" ${S}/><path d="M28 26 L42 61 M56 20 L40 40" ${S} stroke-width="1.8"/>`,
  undo: `<path d="M28 36 H50 Q62 36 62 48 Q62 58 50 58 H36" ${S}/><path d="M36 26 L26 36 L36 46" ${S}/>`,
  hint: `<path d="M18 40 Q42 14 66 40 Q42 66 18 40 Z" ${S}/><circle cx="42" cy="40" r="8" ${S}/><circle cx="42" cy="40" r="3" ${F}/>`,
  hear: `<path d="M24 36 h8 l12 -10 v32 l-12 -10 h-8 Z" ${S}/><path d="M52 34 q6 8 0 16" ${S}/>`,
  next: `<path d="M32 22 L54 40 L32 58" ${S} stroke-width="4.4"/>`,
  nextDark: `<path d="M32 22 L54 40 L32 58" fill="none" stroke="#07060C" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  back: `<path d="M52 22 L30 40 L52 58" ${S} stroke-width="4.4"/>`,
  skip: `<path d="M26 24 L42 40 L26 56 M42 24 L58 40 L42 56" ${S}/>`,
  up: `<path d="M42 56 V26 M28 38 L42 24 L56 38" ${S} stroke-width="4"/>`,
  down: `<path d="M42 24 V54 M28 42 L42 56 L56 42" ${S} stroke-width="4"/>`,
  short: `<rect x="31" y="34" width="22" height="12" rx="3" ${S} stroke-width="3.4"/>`,
  long: `<rect x="17" y="34" width="50" height="12" rx="3" ${S} stroke-width="3.4"/>`,
  clear: `<path d="M26 56 L52 30 L58 36 L34 62 Z" ${S}/><path d="M22 62 l8 -8 M30 66 l8 -8" ${S} stroke-width="2.2"/>`,
  keep: `<path d="M26 54 V32 Q26 20 42 14 Q58 20 58 32 V54 Z" ${S}/><path d="M42 26 v20 M32 36 h20" ${S}/>`,
  play: `<path d="M26 56 V44 M36 56 V30 M46 56 V38 M56 56 V24" ${S} stroke-width="5"/>`,
  loom: `<path d="M20 28 H64 M20 40 H64 M20 52 H64" ${S} stroke-width="2"/><circle cx="30" cy="40" r="4" ${F}/><circle cx="44" cy="34" r="4" ${F}/><circle cx="56" cy="46" r="4" ${F}/>`,
  carols: `<path d="M24 54 V28 L60 22 V48" ${S}/><circle cx="20" cy="54" r="5" ${F}/><circle cx="56" cy="48" r="5" ${F}/>`,
  free: `<ellipse cx="32" cy="54" rx="7" ry="5" ${F} transform="rotate(-18 32 54)"/><path d="M38 52 V24 q8 2 11 10" ${S}/><path d="M58 24 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" ${F}/>`,
  stay: `<path d="M16 40 Q42 12 68 40 Q42 68 16 40 Z" ${S}/><circle cx="42" cy="40" r="9" ${S}/>`,
  nextChapter: `<path d="M24 58 V36 Q24 22 40 18 Q56 22 56 36 V58 Z" ${S}/><path d="M42 48 H66 M58 40 L66 48 L58 56" ${S}/>`,
  close: `<path d="M28 28 L56 56 M56 28 L28 56" ${S} stroke-width="4"/>`,
  grown: `<circle cx="42" cy="26" r="7" ${S}/><path d="M26 58 V46 Q26 36 42 36 Q58 36 58 46 V58" ${S}/><path d="M64 40 q6 6 0 12" ${S} stroke-width="2.2"/>`,
  rules: `<path d="M26 20 H58 V60 H26 Z" ${S}/><path d="M33 31 H51 M33 40 H51 M33 49 H45" ${S} stroke-width="2.2"/>`,
  again: `<path d="M56 30 A18 18 0 1 0 60 46" ${S}/><path d="M58 20 V32 H46" ${S}/>`,
  yes: `<path d="M24 42 L37 55 L60 28" ${S} stroke-width="4.4"/>`,
  keepStory: `<path d="M24 52 Q42 62 60 52 V28 Q42 38 24 28 Z" ${S}/><path d="M42 33 V58" ${S}/>`,
  stone: `<path d="M20 40 H64" ${S}/>`,
};

const ARCH = 'M2.5 76 Q2.5 81.5 9 81.5 H75 Q81.5 81.5 81.5 76 V26 Q81.5 14 42 2.5 Q2.5 14 2.5 26 Z';

/** One tile. size 84 (or 72), label beneath (outside = true) or inside the foot of the tile. */
export function tile({ id, label, icon, size = 84, outside = false, cls = '', toggle = false, aria = null, icon2 = null } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `tile ${outside ? 'out' : 'in'} ${cls}`.trim();
  b.dataset.id = id;
  b.setAttribute('aria-label', aria || label);
  if (toggle) b.setAttribute('aria-pressed', 'false');
  b.style.setProperty('--ts', String(size));
  b.innerHTML = `<svg class="t-shape" viewBox="0 0 84 84" width="${size}" height="${size}" aria-hidden="true"><path d="${ARCH}" fill="url(#tileGlass)" stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"/><path d="${ARCH}" fill="none" stroke="${SHEEN}" stroke-width="1.6" opacity=".6" transform="translate(-1.2,-1.2) scale(.985)"/><ellipse cx="34" cy="26" rx="22" ry="14" fill="url(#hot)" opacity=".5"/><path class="t-press" d="${ARCH}" fill="url(#g-amber)" opacity="0"/><g class="t-icon" transform="${outside ? '' : 'translate(0 -6)'}">${ICONS[icon] || ''}</g><g class="t-icon2">${icon2 ? ICONS[icon2] : ''}</g><circle class="t-lit" cx="42" cy="9" r="3.4" fill="#FFD27A" stroke="${LEAD}" stroke-width="1.4"/></svg><span class="t-label">${label}</span>`;
  return b;
}

/** The big gold tile (Begin, Continue, Next, Go): 96 tall, label in lead-black. */
export function primary({ id, label, icon = null, aria = null, cls = '' } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `primary ${cls}`.trim();
  b.dataset.id = id;
  b.setAttribute('aria-label', aria || label);
  b.innerHTML = `<span class="p-glass"></span><span class="p-label">${label}</span>${icon ? `<svg class="p-icon" viewBox="0 0 84 84" width="40" height="40" aria-hidden="true">${ICONS[icon]}</svg>` : ''}`;
  return b;
}

export function setPressed(btn, on) {
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.classList.toggle('on', !!on);
}
