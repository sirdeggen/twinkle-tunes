// The hill chapel, drawn once and used by the title, the opening pages and the ending.
// Local units: the gable is 440 wide and 380 tall (base at y 380). `rose` says what the window looks like.
import { rng, LEAD, SHEEN, solder } from '../../view/glass.js';
import { ashlar } from '../../view/stone.js';

const ROSE_COLORS = ['ruby', 'amber', 'topaz', 'emerald', 'cobalt', 'violet'];
let uid = 0;

/** A rose window drawn small: 6 petals, 12 lights, centre. `lit` is a list of pane indexes that glow (0..17). */
export function miniRose(cx, cy, r, { lit = [], all = false, broken = false, holes = [], id = `mr${uid++}` } = {}) {
  const P = (rr, a) => [cx + rr * Math.sin(a * Math.PI / 180), cy - rr * Math.cos(a * Math.PI / 180)];
  const f = (n) => n.toFixed(1);
  let panes = ''; let lead = '';
  const sector = (r0, r1, a0, a1) => `M${P(r1, a0).map(f).join(' ')} A${r1} ${r1} 0 0 1 ${P(r1, a1).map(f).join(' ')} L${P(r0, a1).map(f).join(' ')} A${r0} ${r0} 0 0 0 ${P(r0, a0).map(f).join(' ')} Z`;
  let k = 0;
  for (let c = 0; c < 6; c++) {
    const a0 = c * 60; const g = ROSE_COLORS[c];
    const isLit = all || lit.includes(k); const d1 = sector(r * 0.2, r * 0.6, a0 + 2, a0 + 58);
    panes += `<path d="${d1}" fill="${holes.includes(k) ? '#05040A' : isLit ? `url(#g-${g})` : '#14132A'}"/>`; lead += `<path d="${d1}"/>`; k++;
    for (let h = 0; h < 2; h++) { const d2 = sector(r * 0.62, r * 0.97, a0 + h * 30 + 1.5, a0 + h * 30 + 28.5); const isL = all || lit.includes(k); panes += `<path d="${d2}" fill="${holes.includes(k) ? '#05040A' : isL ? `url(#g-${ROSE_COLORS[(c + h * 3 + 1) % 6]})` : '#14132A'}"/>`; lead += `<path d="${d2}"/>`; k++; }
  }
  panes += `<circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="${all || lit.includes(99) ? 'url(#g-moon)' : '#14132A'}"/>`;
  return `<g class="minirose"><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="${LEAD}"/><g filter="url(#glass)">${panes}</g>${broken ? `<path d="M${cx - r * 0.2} ${cy - r} L${cx + r * 0.1} ${cy - r * 0.3} L${cx - r * 0.3} ${cy + r * 0.2} L${cx + r * 0.2} ${cy + r}" stroke="#07060C" stroke-width="${Math.max(3, r * 0.04)}" fill="none"/><path d="M${cx - r * 0.2} ${cy - r} L${cx + r * 0.1} ${cy - r * 0.3} L${cx - r * 0.3} ${cy + r * 0.2} L${cx + r * 0.2} ${cy + r}" stroke="#CFD8F0" stroke-width="${Math.max(1.4, r * 0.015)}" fill="none" opacity=".8"/><path d="M${cx + r} ${cy - r * 0.2} L${cx + r * 0.3} ${cy + r * 0.1} L${cx - r * 0.5} ${cy - r * 0.5} L${cx - r} ${cy + r * 0.1}" stroke="#CFD8F0" stroke-width="${Math.max(1.2, r * 0.012)}" fill="none" opacity=".6"/>` : ''}<g fill="none" stroke="${LEAD}" stroke-width="${Math.max(2.4, r * 0.06)}">${lead}<circle cx="${cx}" cy="${cy}" r="${r * 0.2}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.61}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.98}"/></g></g>`;
}

/**
 * The chapel as an SVG group positioned with its base-centre at (x, baseY), `h` tall in px.
 * opts: rose ('dark' | 'shards' | 'broken' | 'whole'), door (glow strength 0..1), moon (light colour).
 */
export function chapel(x, baseY, h, { rose = 'dark', door = 1, seed = 7, lit = '#5A5A88', dark = '#1F1E3C', id = 'ch' } = {}) {
  const k = h / 380; const r = rng(seed);
  const o = x - 220 * k; const y0 = baseY - 380 * k;
  const body = `M40 380 V170 L220 14 L400 170 V380 Z`;
  const stones = ashlar(0, 0, 440, 380, { seed, bw: 70, bh: 38, lit, dark, at: { x: 120, y: 120, r: 520 }, clip: false, id: `${id}s` });
  const roseLit = rose === 'whole' ? { all: true } : rose === 'shards' ? { lit: [1, 5, 8, 14] } : {};
  const roseSvg = miniRose(220, 108, 56, { ...roseLit, broken: rose === 'broken' });
  const buttress = (bx) => `<path d="M${bx} 380 V230 L${bx + 22} 210 V380 Z" fill="#2A2850" stroke="${LEAD}" stroke-width="3.6" stroke-linejoin="round"/><path d="M${bx + 3} 232 L${bx + 22} 214" stroke="#fff" stroke-width="1.4" opacity=".2"/>`;
  const panesT = (() => { let o2 = ''; const cols = ['cobalt', 'violet', 'cobalt', 'emerald']; for (let row = 0; row < 4; row++) for (let c = 0; c < 8; c++) { const cx = 78 + c * 38 + (row % 2 ? 19 : 0); const cy = 206 + row * 26; o2 += `<polygon points="${cx},${cy - 18} ${cx + 19},${cy} ${cx},${cy + 18} ${cx - 19},${cy}" fill="url(#g-${cols[(c + row) % 4]})" opacity=".78"/>`; } return o2; })();
  const door2 = `<path d="M60 380 V280 Q60 214 220 188 Q380 214 380 280 V380 Z" fill="#0A0914" stroke="${LEAD}" stroke-width="6"/>
    <clipPath id="chp${id}"><path d="M66 300 V282 Q66 220 220 194 Q374 220 374 282 V300 Z"/></clipPath>
    <g clip-path="url(#chp${id})" filter="url(#glass)">${panesT}</g>
    <path d="M66 300 H374" stroke="${LEAD}" stroke-width="6"/>
    <path d="M66 300 V282 Q66 220 220 194 Q374 220 374 282 V300" fill="none" stroke="${SHEEN}" stroke-width="2" opacity=".5"/>
    <path d="M150 380 V330 Q150 306 220 298 Q290 306 290 330 V380 Z" fill="url(#chdoor${id})" stroke="${LEAD}" stroke-width="5" opacity="${0.55 + door * 0.45}"/>
    <path d="M220 299 V380 M150 344 H290" stroke="${LEAD}" stroke-width="4"/>`;
  const out = `<g transform="translate(${o} ${y0}) scale(${k})" class="chapel">
    <defs><radialGradient id="chdoor${id}" cx="50%" cy="85%" r="85%"><stop offset="0" stop-color="#FFE2A0"/><stop offset=".5" stop-color="#E8891A"/><stop offset="1" stop-color="#5A2A10"/></radialGradient>
    <clipPath id="chb${id}"><path d="${body}"/></clipPath></defs>
    <ellipse cx="220" cy="384" rx="250" ry="14" fill="#000" opacity=".4"/>
    ${buttress(22)}${buttress(396)}
    <g clip-path="url(#chb${id})">${stones}</g>
    <path d="${body}" fill="none" stroke="${LEAD}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M40 170 L220 14 L400 170" fill="none" stroke="#F4ECD8" stroke-width="2" opacity=".3" transform="translate(0 6)"/>
    <path d="M52 176 L220 30 L388 176" fill="none" stroke="${SHEEN}" stroke-width="2.6" opacity=".55"/>
    <path d="M205 20 V-24 Q205 -40 220 -44 Q235 -40 235 -24 V20" fill="#2A2850" stroke="${LEAD}" stroke-width="4"/><path d="M214 -4 q6 -14 12 0 l2 14 h-16 Z" fill="url(#g-brass)" stroke="${LEAD}" stroke-width="2.4"/>
    ${roseSvg}
    ${door2}
  </g>`;
  void r; void solder;
  return out;
}

/** The warm light round the door, as an SVG radial wash in screen px. */
export function doorGlow(x, y, r, o = 0.55) {
  return `<radialGradient id="dg${Math.round(x)}" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFC067" stop-opacity="${o}"/><stop offset=".5" stop-color="#E8891A" stop-opacity="${o * 0.35}"/><stop offset="1" stop-color="#E8891A" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#dg${Math.round(x)})"/>`;
}
