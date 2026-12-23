// The Board: an arched stone surround around a pane of old glass the storm spared. SVG text sized in pixels.
import { ashlar } from './stone.js';
import { rng, LEAD, SHEEN } from './glass.js';

let uid = 0;
/** The surround for a w x h board. `t` is the stone's thickness. Returns { svg, inner } (inner = the field rect). */
export function boardFrame(w, h, { palette = 'porch', t = 30, u = 1, seed = 3, lit = '#6A6590', dark = '#2E2B4A', field = 'rgba(8,7,22,.6)', peak = 22 } = {}) {
  const id = `bf${uid++}`;
  const pk = peak * u;
  const outer = `M0 ${pk + 14} Q0 ${pk} ${w * 0.5 - 26} ${pk - 2} L${w / 2} 0 L${w / 2 + 26} ${pk - 2} Q${w} ${pk} ${w} ${pk + 14} V${h - 10} Q${w} ${h} ${w - 10} ${h} H10 Q0 ${h} 0 ${h - 10} Z`;
  const ix = t; const iy = t + pk * 0.5; const iw = w - t * 2; const ih = h - iy - t;
  const inner = `M${ix} ${iy + 10} Q${ix} ${iy} ${ix + 10} ${iy} H${ix + iw - 10} Q${ix + iw} ${iy} ${ix + iw} ${iy + 10} V${iy + ih - 10} Q${ix + iw} ${iy + ih} ${ix + iw - 10} ${iy + ih} H${ix + 10} Q${ix} ${iy + ih} ${ix} ${iy + ih - 10} Z`;
  const stones = ashlar(0, 0, w, h, { seed, bw: 96 * u, bh: 52 * u, lit, dark, at: { x: w * 0.3, y: 0, r: w }, clip: false, id });
  const lattice = [];
  // a different pattern of lead for each place: diamonds, tall lozenges, roundels, quarries, small diamonds, wide lozenges
  const PAT = { porch: ['diamond', 64, 64], tower: ['diamond', 50, 86], garden: ['round', 66, 66], loft: ['quarry', 58, 58], crypt: ['diamond', 44, 44], nave: ['diamond', 100, 54] };
  const [shape, cwp, chp] = PAT[palette] || PAT.porch;
  const cw = cwp * u; const ch = chp * u; let panes = '';
  const rr = rng(seed + 40);
  if (shape === 'round') panes += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#f-${palette}-3)"/>`;
  const rowStep = shape === 'diamond' ? ch * 0.5 : ch;
  for (let row = -1; row * rowStep < ih + ch; row++) {
    for (let col = -1; col * cw < iw + cw; col++) {
      const off = shape === 'diamond' && row % 2 ? cw / 2 : shape === 'round' && row % 2 ? cw / 2 : 0;
      const cx = ix + col * cw + off + (shape === 'quarry' ? cw / 2 : 0); const cy = iy + row * rowStep + (shape === 'quarry' ? ch / 2 : 0);
      const k = Math.floor(rr() * 4.2) % 4;
      if (shape === 'round') { const r = cw * 0.4; panes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#f-${palette}-${k})"/>`; lattice.push(`M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`); continue; }
      const pts = shape === 'quarry' ? [[cx - cw / 2, cy - ch / 2], [cx + cw / 2, cy - ch / 2], [cx + cw / 2, cy + ch / 2], [cx - cw / 2, cy + ch / 2]] : [[cx, cy - ch / 2], [cx + cw / 2, cy], [cx, cy + ch / 2], [cx - cw / 2, cy]];
      panes += `<polygon points="${pts.map((q) => q.join(',')).join(' ')}" fill="url(#f-${palette}-${k})"/>`;
      lattice.push(`M${pts[0].join(' ')} L${pts[1].join(' ')} L${pts[2].join(' ')} L${pts[3].join(' ')} Z`);
    }
  }
  const rosette = (cx, cy) => `<g transform="translate(${cx} ${cy})"><circle r="${9 * u}" fill="#4A4668" stroke="${LEAD}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((k) => `<ellipse cx="0" cy="${-5.5 * u}" rx="${2.8 * u}" ry="${4 * u}" fill="#8F8AB8" stroke="${LEAD}" stroke-width="1" transform="rotate(${k * 60})"/>`).join('')}<circle r="${2.4 * u}" fill="#E2BD5F" stroke="${LEAD}" stroke-width="1"/></g>`;
  const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="frame" aria-hidden="true" overflow="visible">
    <defs><clipPath id="${id}-o"><path d="${outer}"/></clipPath><clipPath id="${id}-i"><path d="${inner}"/></clipPath></defs>
    <path d="${outer}" fill="#000" opacity=".5" transform="translate(0 8)" filter="url(#blur6)"/>
    <g clip-path="url(#${id}-o)">${stones}
      <path d="${outer}" fill="none" stroke="#fff" stroke-width="2" opacity=".18" transform="translate(2 2)"/>
      <path d="M${10 * u} ${h - 10 * u} V${pk + 24 * u} L${w / 2} ${12 * u} L${w - 10 * u} ${pk + 24 * u} V${h - 10 * u} Z" fill="none" stroke="#F4ECD8" stroke-width="1.6" opacity=".28"/>
    </g>
    <path d="${outer}" fill="none" stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${inner}" fill="#0A0918"/>
    <g clip-path="url(#${id}-i)"><g filter="url(#glassDark)">${panes}</g><path d="${lattice.join(' ')}" stroke="${LEAD}" stroke-width="${5 * u}" stroke-linejoin="round" fill="none"/><path d="${lattice.join(' ')}" stroke="${SHEEN}" stroke-width="1" opacity=".35" fill="none" transform="translate(-1 -1)"/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="${field}"/><path d="${inner}" fill="none" stroke="#000" stroke-width="16" opacity=".4"/></g>
    <path d="${inner}" fill="none" stroke="${LEAD}" stroke-width="8" stroke-linejoin="round"/>
    <path d="${inner}" fill="none" stroke="${SHEEN}" stroke-width="1.6" opacity=".55" transform="translate(-1.6 -1.6)"/>
    ${rosette(t * 0.5 + 2, t * 0.5 + pk * 0.5 + 4)}${rosette(w - t * 0.5 - 2, t * 0.5 + pk * 0.5 + 4)}
  </svg>`;
  return { svg, field: { x: ix, y: iy, w: iw, h: ih } };
}
