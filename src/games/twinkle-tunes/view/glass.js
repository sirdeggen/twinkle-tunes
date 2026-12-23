// The glass kit: shared SVG definitions (filters, gradients), seeded randomness and small drawing helpers.
// Everything here returns SVG text. One hidden <svg> with the definitions sits in the stage; all other
// drawings refer to them by id (url(#glass), url(#g-ruby), ...).

export const LEAD = '#07060c';
export const SHEEN = '#4A4668';

/** Glass tones [light, glass, dark] for every colour that appears in the game (section 6.1). */
export const GLASS = {
  ruby: ['#FF7A7A', '#C8203A', '#6E0A22'], amber: ['#FFD27A', '#E8891A', '#8A4208'], topaz: ['#FFF09A', '#F2C21E', '#8C6A06'],
  emerald: ['#7BE8A8', '#1E9A5A', '#0A4A2C'], cobalt: ['#7AA8FF', '#2457C9', '#0E2468'], violet: ['#C9A0FF', '#7B3FC4', '#341068'],
  rose: ['#FF9AD0', '#C23A8E', '#5E0F42'], moon: ['#FFFFFF', '#EDE6D0', '#8E8670'], clear: ['#FFFFFF', '#DCE8F2', '#7C8FA2'],
  gold: ['#FFF0B0', '#E2BD5F', '#8A6A1C'], skin: ['#FFF0E0', '#F2D0B1', '#B98E6A'], teal: ['#6FD0D0', '#1F8A8A', '#0B4646'],
  cream: ['#FFFFFF', '#EFE3C4', '#A99A72'], navy: ['#5A6C9E', '#1E2A52', '#0A1026'], brown: ['#A9805A', '#6E4A2C', '#2E1D10'],
  ink: ['#3A3550', '#1A1830', '#07060c'], pink: ['#FFD0D8', '#F2A0B0', '#B05068'], brass: ['#FFE9A0', '#C8963E', '#6A4A14'],
  dull: ['#4B4A66', '#2E2D48', '#161528'], forest: ['#5F9A6A', '#2F5E3E', '#142A1C'], mustard: ['#F6D86A', '#D9A62A', '#7A5710'],
  red: ['#F28A8A', '#C23838', '#5E1414'], hair1: ['#FFE9B0', '#D8B070', '#7A5A2A'], hair2: ['#B88A5A', '#7A5636', '#3A2412'],
  hair3: ['#7A5A44', '#4A3224', '#1E120A'], hair4: ['#5A4A44', '#211B19', '#0A0807'], sky: ['#DCEBFF', '#9DB8E0', '#5E7AB0'],
};

/** The colours of the glass in each place's board: backlit by that place's own light. [light, glass, dark] x 4. */
export const PALETTES = {
  porch: [['#E88AA0', '#A8386A', '#3A0F30'], ['#F2B070', '#C8642A', '#4A1E0C'], ['#8A7AD0', '#4A3A9A', '#160F3A'], ['#6AB8C8', '#2A6A8A', '#0A2438']],
  tower: [['#8AB8FF', '#3A6AD0', '#0E2468'], ['#FFF0B0', '#D8B040', '#5A4410'], ['#7ADAE0', '#2A8AA0', '#0A3A4A'], ['#C8D8FF', '#6A86D0', '#1A2A6A']],
  garden: [['#FFC070', '#D8782A', '#5A2A0C'], ['#F09AB8', '#B04A78', '#4A1430'], ['#C0A0F0', '#7A4AB8', '#2A1060'], ['#9AD890', '#4A9A5A', '#14442A']],
  loft: [['#C09AF0', '#7A3FC4', '#2A0F58'], ['#F08AB0', '#A83A7A', '#40102E'], ['#FFC080', '#C8782A', '#4A2008'], ['#8A8AF0', '#3A3AB0', '#10104A']],
  crypt: [['#6A8AE0', '#2A4AA8', '#0A1A50'], ['#8A7AD8', '#4A3A9A', '#160F3A'], ['#5ABAC8', '#1F6A88', '#082838'], ['#B0A0F0', '#5A4AB8', '#1C1458']],
  nave: [['#E8F0FF', '#8AA8E0', '#2A3A78'], ['#FFE0F0', '#C888B8', '#50204A'], ['#FFF0C8', '#D8B068', '#5A3E10'], ['#C8F0E8', '#6AB8A8', '#14483E']],
};

/** A small seeded generator: the same seed gives the same drawing every time. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const stops = ([a, b, c]) => `<stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>`;

/** The shared definitions. Mounted once in the stage, never display:none. */
export function defsSvg() {
  const grads = Object.entries(GLASS).map(([k, t]) => `<radialGradient id="g-${k}" cx="45%" cy="40%" r="78%">${stops(t)}</radialGradient>`).join('');
  return `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0"><defs>
${grads}
${Object.entries(PALETTES).map(([pl, set]) => set.map((t, i) => `<radialGradient id="f-${pl}-${i}" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="${t[0]}"/><stop offset=".55" stop-color="${t[1]}"/><stop offset="1" stop-color="${t[2]}"/></radialGradient>`).join('')).join('')}
<radialGradient id="smoke" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#4A5078"/><stop offset=".55" stop-color="#262A4C"/><stop offset="1" stop-color="#0E1028"/></radialGradient>
<linearGradient id="archStone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C79AA"/><stop offset=".5" stop-color="#47446F"/><stop offset="1" stop-color="#26233F"/></linearGradient>
<radialGradient id="reveal" cx="50%" cy="50%" r="50%"><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset=".95" stop-color="#05040C" stop-opacity=".5"/><stop offset="1" stop-color="#05040C" stop-opacity=".85"/></radialGradient>
<radialGradient id="hot" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#E2BD5F"/><stop offset="1" stop-color="#E8891A"/></linearGradient>
<linearGradient id="tileGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3670"/><stop offset="1" stop-color="#1A1838"/></linearGradient>
<linearGradient id="goldGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".55" stop-color="#E2BD5F"/><stop offset="1" stop-color="#C8892A"/></linearGradient>
<filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="glass" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="3" seed="7" result="streak"/>
  <feColorMatrix in="streak" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0.9 0 0 -0.98" result="lite"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="1" seed="2" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 0.62" result="dark"/>
  <feComposite in="lite" in2="SourceGraphic" operator="in" result="l2"/>
  <feComposite in="dark" in2="SourceGraphic" operator="in" result="d2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="l2"/><feMergeNode in="d2"/></feMerge>
</filter>
<filter id="glassDark" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="2" seed="11" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.6  0 0 0 0 0.9  0.5 0.5 0 0 -0.62" result="sheen"/>
  <feComposite in="sheen" in2="SourceGraphic" operator="in" result="s2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge>
</filter>
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="5" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 0.62" result="g"/>
  <feComposite in="g" in2="SourceGraphic" operator="in" result="g2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
</filter>
<filter id="blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
</defs></svg>`;
}

/** A polygon of glass: tone gradient, lead outline. `pts` is "x,y x,y ...". */
export function poly(pts, glass, w = 3.2, extra = '') {
  return `<polygon points="${pts}" fill="url(#g-${glass})" stroke="${LEAD}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
}
export function ell(cx, cy, rx, ry, glass, w = 3.2, rot = 0) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g-${glass})" stroke="${LEAD}" stroke-width="${w}" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
}
export const hot = (x, y, rx, ry, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#hot)" opacity="${o}"/>`;
export const eye = (x, y, r = 3.4) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#1a1010"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/></g>`;

/** Lead came along a path: a dark stroke with a thin highlight, as in the hand-cut windows. */
export function came(d, w = 6, { sheen = true } = {}) {
  return `<path d="${d}" fill="none" stroke="${LEAD}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>${sheen ? `<path d="${d}" fill="none" stroke="${SHEEN}" stroke-width="${Math.max(1, w * 0.22)}" opacity=".55" transform="translate(${-w * 0.2},${-w * 0.2})" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`;
}

/** A solder blob at a joint. */
export const solder = (x, y, r = 6.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6D6A80" stroke="${LEAD}" stroke-width="1.5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#C9C6DC" opacity=".7"/>`;

/** The pointed-arch outline (a lancet) of width w and height h from the origin. */
export function lancetPath(w, h, peak = 0.22, r = 0) {
  const ph = Math.min(h * 0.5, w * peak * 2.2);
  return `M0 ${h - r} V${ph + 14} Q0 ${ph * 0.35} ${w / 2} 0 Q${w} ${ph * 0.35} ${w} ${ph + 14} V${h - r}${r ? ` Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r}` : ''} Z`;
}

/** Make a node from SVG/HTML text. */
export function html(text) {
  const t = document.createElement('template');
  t.innerHTML = text.trim();
  return t.content.firstElementChild;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
