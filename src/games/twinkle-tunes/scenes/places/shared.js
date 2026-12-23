// Pieces that several places use: arches, sky, hills, rain, candles, shards. All return SVG text.
import { rng, poly, GLASS } from '../../view/glass.js';

/** A pointed arch path (x0..x1, springline ys, apex ya) down to base yb. */
export function archPath(x0, x1, ya, ys, yb) {
  const w = x1 - x0; const h = ys - ya; const xc = (x0 + x1) / 2;
  return `M${x0} ${yb} V${ys} C${x0} ${ys - h * 0.62} ${xc - w * 0.2} ${ya + h * 0.16} ${xc} ${ya} C${xc + w * 0.2} ${ya + h * 0.16} ${x1} ${ys - h * 0.62} ${x1} ${ys} V${yb} Z`;
}

/** Voussoirs: wedge stones along an arch edge (offset outwards by `t`). Returns SVG text. */
export function voussoirs(x0, x1, ya, ys, t, { seed = 3, lit = '#6A6590', dark = '#34304F', n = 15 } = {}) {
  const r = rng(seed);
  const xc = (x0 + x1) / 2; const w = x1 - x0; const h = ys - ya;
  const pt = (side, s) => { // s 0 at spring to 1 at apex, along the cubic
    const sx = side < 0 ? x0 : x1; const c1 = [sx, ys - h * 0.62]; const c2 = [xc + side * w * 0.2, ya + h * 0.16];
    const a = [sx, ys]; const b = [xc, ya];
    const u = 1 - s;
    const px = u ** 3 * a[0] + 3 * u * u * s * c1[0] + 3 * u * s * s * c2[0] + s ** 3 * b[0];
    const py = u ** 3 * a[1] + 3 * u * u * s * c1[1] + 3 * u * s * s * c2[1] + s ** 3 * b[1];
    const dx = 3 * u * u * (c1[0] - a[0]) + 6 * u * s * (c2[0] - c1[0]) + 3 * s * s * (b[0] - c2[0]);
    const dy = 3 * u * u * (c1[1] - a[1]) + 6 * u * s * (c2[1] - c1[1]) + 3 * s * s * (b[1] - c2[1]);
    const l = Math.hypot(dx, dy) || 1;
    return { x: px, y: py, nx: dy / l, ny: -dx / l };
  };
  let out = '';
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const s0 = i / n; const s1 = (i + 1) / n - 0.012;
      const a = pt(side, s0); const b = pt(side, s1);
      // outward normal: away from the opening's centre
      let [anx, any] = [a.nx, a.ny]; let [bnx, bny] = [b.nx, b.ny];
      // make sure normals point away from the opening centre
      const cx = xc; const cy = ys + h * 0.4;
      if ((a.x - cx) * anx + (a.y - cy) * any < 0) { anx = -anx; any = -any; }
      if ((b.x - cx) * bnx + (b.y - cy) * bny < 0) { bnx = -bnx; bny = -bny; }
      const tt = t * (0.92 + r() * 0.16);
      const tone = Math.max(0, Math.min(1, 0.45 + (r() - 0.5) * 0.3 + (1 - s0) * 0.05));
      const mixc = (c1, c2) => c1.map((v, k) => Math.round(v + (c2[k] - v) * tone));
      const p = (h2) => [1, 3, 5].map((k) => parseInt(h2.slice(k, k + 2), 16));
      const col = mixc(p(dark), p(lit));
      out += `<polygon points="${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${(b.x + bnx * tt).toFixed(1)},${(b.y + bny * tt).toFixed(1)} ${(a.x + anx * tt).toFixed(1)},${(a.y + any * tt).toFixed(1)}" fill="rgb(${col})" stroke="#05040A" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
  }
  return out;
}

/** Layered hills: [{y, amp, color, seed}] across W, filling down to yb. */
export function hills(W, layers, yb) {
  let out = '';
  for (const L of layers) {
    const r = rng(L.seed || 1);
    let d = `M0 ${yb} L0 ${L.y}`;
    const steps = 9;
    let px = 0; let py = L.y + (r() - 0.5) * L.amp;
    for (let i = 1; i <= steps; i++) {
      const x = (W * i) / steps; const y = L.y + (r() - 0.5) * L.amp * 2;
      d += ` C${px + W / steps / 2} ${py} ${x - W / steps / 2} ${y} ${x} ${y}`;
      px = x; py = y;
    }
    d += ` L${W} ${yb} Z`;
    out += `<path d="${d}" fill="${L.color}"/>`;
    if (L.trees) out += pines(W, L.y, L.trees, L.color, L.seed || 1);
  }
  return out;
}

/** A row of small pines along a ridge (silhouettes). */
export function pines(W, y, n, color, seed) {
  const r = rng(seed * 7 + 3);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W; const h = 22 + r() * 30; const w = h * 0.42;
    out += `<path d="M${x} ${y - h + 4} L${x + w} ${y + 6} L${x - w} ${y + 6} Z M${x} ${y - h * 0.5} l${w * 1.1} ${h * 0.55} h${-w * 2.2} z" fill="${color}"/>`;
  }
  return out;
}

/** Stars on a dark sky. */
export function stars(W, H, n, seed = 9, maxY = 0.6) {
  const r = rng(seed); let out = '';
  for (let i = 0; i < n; i++) { const x = r() * W; const y = r() * H * maxY; const s = 0.6 + r() * 1.4; out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#F4ECD8" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`; }
  return out;
}

/** Rain streaks (animated by css: .rain line). */
export function rain(x, y, w, h, n, seed = 5) {
  const r = rng(seed); let out = '<g class="rain" stroke="#C9D6F0" stroke-width="1.4" stroke-linecap="round" opacity=".55">';
  for (let i = 0; i < n; i++) { const px = x + r() * w; const py = y + r() * h; const l = 10 + r() * 14; out += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px - l * 0.22).toFixed(1)}" y2="${(py + l).toFixed(1)}" style="animation-delay:-${(r() * 1.2).toFixed(2)}s"/>`; }
  return `${out}</g>`;
}

/** Soft cloud banks: stacked ellipses with a blur, lit from below by the sun. */
export function clouds(items) {
  return items.map(({ x, y, w, h, color, o = 0.8 }) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" opacity="${o}" filter="url(#blur14)"/>`).join('');
}

/** Broken glass on the floor: n shards of the eight colours with a glint each. */
export function shards(items) {
  let out = '';
  for (const s of items) {
    const g = s.glass; const pts = s.pts.map(([x, y]) => `${(s.x + x * s.k).toFixed(1)},${(s.y + y * s.k).toFixed(1)}`).join(' ');
    out += poly(pts, g, 2.2);
    const cx = s.x + (s.pts.reduce((a, p) => a + p[0], 0) / s.pts.length) * s.k; const cy = s.y + (s.pts.reduce((a, p) => a + p[1], 0) / s.pts.length) * s.k;
    out += `<path d="M${cx - 5 * s.k} ${cy} h${10 * s.k} M${cx} ${cy - 5 * s.k} v${10 * s.k}" stroke="#fff" stroke-width="1.4" opacity=".75" stroke-linecap="round"/>`;
  }
  return out;
}

export const SHARD_SHAPES = [
  [[0, 0], [14, -4], [22, 8], [8, 16], [-4, 8]], [[0, 0], [18, 2], [10, 14], [-6, 10]], [[0, 0], [10, -8], [24, 0], [14, 10]], [[0, 4], [8, -6], [20, 2], [16, 14], [2, 12]],
];
export { GLASS };

/** Seven slatted bars of light across a floor, from the louvres (the bell tower's morning). */
export function lightBars(x0, y0, w, h, n, color, slant = 0.5, alpha = 0.16) {
  let out = '';
  for (let i = 0; i < n; i++) { const x = x0 + (i / n) * w; out += `<polygon points="${x},${y0} ${x + w / n * 0.55},${y0} ${x + w / n * 0.55 + h * slant},${y0 + h} ${x + h * slant},${y0 + h}" fill="${color}" opacity="${alpha}"/>`; }
  return out;
}

/** Timber beams: dark brown bars with a lit top edge. */
export function beam(x0, y0, x1, y1, t, { color = '#3A2A24', edge = '#7A5A44' } = {}) {
  const dx = x1 - x0; const dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; const nx = (-dy / l) * t / 2; const ny = (dx / l) * t / 2;
  return `<polygon points="${x0 + nx},${y0 + ny} ${x1 + nx},${y1 + ny} ${x1 - nx},${y1 - ny} ${x0 - nx},${y0 - ny}" fill="${color}" stroke="#07060C" stroke-width="3" stroke-linejoin="round"/><line x1="${x0 + nx}" y1="${y0 + ny}" x2="${x1 + nx}" y2="${y1 + ny}" stroke="${edge}" stroke-width="2" opacity=".6"/>`;
}

/** A hand bell hanging from a point: dome, lip, clapper. */
export function bell(cx, top, w, h, { color = 'brass' } = {}) {
  return `<g class="bell-sway" style="transform-origin:${cx}px ${top}px"><path d="M${cx - w * 0.5} ${top + h} Q${cx - w * 0.5} ${top + h * 0.1} ${cx} ${top} Q${cx + w * 0.5} ${top + h * 0.1} ${cx + w * 0.5} ${top + h} Q${cx} ${top + h * 1.12} ${cx - w * 0.5} ${top + h} Z" fill="url(#g-${color})" stroke="#07060C" stroke-width="4" stroke-linejoin="round"/><path d="M${cx - w * 0.36} ${top + h * 0.2} Q${cx - w * 0.44} ${top + h * 0.6} ${cx - w * 0.46} ${top + h * 0.88}" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${top + h * 1.12}" r="${w * 0.07}" fill="#6A4A14" stroke="#07060C" stroke-width="2.4"/></g>`;
}

/** Candle on a bracket with a flame (css flickers .flame). */
export function candle(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 8 H14 L10 16 H-10 Z" fill="#4A4668" stroke="#07060C" stroke-width="3"/><rect x="-5" y="-22" width="10" height="30" rx="2" fill="#EFE3C4" stroke="#07060C" stroke-width="3"/><g class="flame"><path d="M0 -50 Q9 -36 0 -24 Q-9 -36 0 -50 Z" fill="#FFB45A" stroke="#07060C" stroke-width="1.6"/><path d="M0 -42 Q4 -34 0 -28 Q-4 -34 0 -42Z" fill="#FFF0B0"/></g><circle cx="0" cy="-34" r="26" fill="url(#hot)" opacity=".55"/></g>`;
}

/**
 * Leaded glass for a tall opening: a diamond lattice of jewel facets (the place's palette `f-<pal>-0..3`), lead in every seam,
 * a pale glow near the top and a fade to dark at the sill. `o` is { x0, x1, ya, yb } in screen pixels; draw it inside the opening's clip.
 */
export function latticeGlass(o, { u = 1, seed = 1, pal = 'nave', id = 'lt', dim = 0.62 } = {}) {
  const r = rng(seed); const w = o.x1 - o.x0; const dw = w / 2.5; const dh = dw * 1.5; let out = '';
  const rows = Math.ceil((o.yb - o.ya) / (dh / 2)) + 3;
  for (let row = -1; row < rows; row++) for (let c = -1; c < 4; c++) {
    const cx = o.x0 + dw * 0.1 + c * dw + (row % 2 ? dw / 2 : 0); const cy = o.ya + row * dh / 2;
    const k = Math.floor(r() * 4); const lit = r() < 0.34;
    out += `<polygon points="${cx},${cy - dh / 2} ${cx + dw / 2},${cy} ${cx},${cy + dh / 2} ${cx - dw / 2},${cy}" fill="url(#f-${pal}-${k})" opacity="${lit ? 0.95 : dim}" stroke="#05040A" stroke-width="${3.4 * u + 0.8}" stroke-linejoin="round"/>`;
  }
  out += `<ellipse cx="${(o.x0 + o.x1) / 2}" cy="${o.ya + (o.yb - o.ya) * 0.28}" rx="${w * 0.55}" ry="${(o.yb - o.ya) * 0.3}" fill="url(#hot)" opacity=".3"/>`;
  out += `<rect x="${o.x0}" y="${o.ya}" width="${w}" height="${o.yb - o.ya}" fill="url(#${id}fade)"/>`;
  return `<defs><linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0C2A" stop-opacity="0"/><stop offset=".6" stop-color="#0A0C2A" stop-opacity=".2"/><stop offset="1" stop-color="#05040A" stop-opacity=".7"/></linearGradient></defs>${out}`;
}
