// Chapter 6, the great nave: moonlight through the clerestory, long arcades, a black-and-white floor and the great window.
import { interior } from './interior.js';
import { roseSvg } from '../../view/rose.js';
import { LEAD, rng } from '../../view/glass.js';
import { candle } from './shared.js';

export function paint(app, { variant = null, rose = true } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 520)[1] : R(0, 640)[1]) : (mode === 'land' ? R(0, 640)[1] : mode === 'port' ? R(0, 780)[1] : R(0, 720)[1]);
  const ya = R(0, 60)[1];
  // the north wall: a run of tall moonlit lancets between stone piers, each pier with a candle, so the wall is never a blank
  const bw0 = 250 * u; const nBays = Math.max(3, Math.round(W / bw0)); const bw = W / nBays;
  const pier = 100 * u; const sill = floorY - 118 * u; const apex = R(0, 70)[1];
  const roseBox = rose ? (() => { const size = Math.min(W, H) * (mode === 'land' ? 0.62 : 0.68); const cx = mode === 'land' ? W * 0.58 : W / 2; return [cx - size * 0.56, cx + size * 0.56]; })() : [W * 0.32, W * 0.7]; // the big window is drawn by the scene when `rose` is false
  const bays = [];
  for (let i = 0; i < nBays; i++) {
    const x0 = i * bw + pier / 2; const x1 = (i + 1) * bw - pier / 2;
    if (roseBox && x1 + 30 * u > roseBox[0] && x0 - 30 * u < roseBox[1]) continue;
    bays.push({ x0, x1, i });
  }
  const lattice = (o) => {
    const r = rng(300 + o.i); const w = o.x1 - o.x0; const dw = w / 2.5; const dh = dw * 1.5; let out = '';
    const rows = Math.ceil((o.yb - o.ya) / (dh / 2)) + 3;
    for (let row = -1; row < rows; row++) for (let c = -1; c < 4; c++) {
      const cx = o.x0 + dw * 0.1 + c * dw + (row % 2 ? dw / 2 : 0); const cy = o.ya + row * dh / 2;
      const k = Math.floor(r() * 4); const lit = r() < 0.34;
      out += `<polygon points="${cx},${cy - dh / 2} ${cx + dw / 2},${cy} ${cx},${cy + dh / 2} ${cx - dw / 2},${cy}" fill="url(#f-nave-${k})" opacity="${lit ? 0.95 : 0.62}" stroke="#05040A" stroke-width="${3.4 * u + 0.8}" stroke-linejoin="round"/>`;
    }
    out += `<ellipse cx="${(o.x0 + o.x1) / 2}" cy="${o.ya + (o.yb - o.ya) * 0.28}" rx="${w * 0.55}" ry="${(o.yb - o.ya) * 0.3}" fill="url(#hot)" opacity=".3"/>`;
    out += `<rect x="${o.x0}" y="${o.ya}" width="${w}" height="${o.yb - o.ya}" fill="url(#nvfade)"/>`;
    return `<defs><linearGradient id="nvfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0C2A" stop-opacity="0"/><stop offset=".6" stop-color="#0A0C2A" stop-opacity=".2"/><stop offset="1" stop-color="#05040A" stop-opacity=".7"/></linearGradient></defs>${out}`;
  };
  const openings = bays.map((b) => ({ x0: b.x0, x1: b.x1, ya: apex, ys: apex + (b.x1 - b.x0) * 0.9, yb: sill, ring: 26, mullion: true, sky: ['#1A2660', '#26357C', '#3E4E9C'], shaft: '#9FB4F0', extra: (o) => lattice({ ...o, i: b.i }) }));
  const ledges = bays.map((b) => `<polygon points="${b.x0 - 22 * u},${sill} ${b.x1 + 22 * u},${sill} ${b.x1 + 30 * u},${sill + 18 * u} ${b.x0 - 30 * u},${sill + 18 * u}" fill="#5A5890" stroke="#05040A" stroke-width="3"/><rect x="${b.x0 - 30 * u}" y="${sill + 18 * u}" width="${b.x1 - b.x0 + 60 * u}" height="${7 * u}" fill="#05040A" opacity=".5"/><path d="M${b.x0 - 20 * u} ${sill + 3 * u} H${b.x1 + 20 * u}" stroke="#B4B0DC" stroke-width="2" opacity=".5"/>`).join('');
  const sconces = Array.from({ length: nBays - 1 }, (_, k) => k + 1).map((i) => {
    const x = i * bw; const y = sill - 170 * u; const cx = x; const lit = !roseBox || x < roseBox[0] - 10 * u || x > roseBox[1] + 10 * u;
    if (!lit) return '';
    return `<g><ellipse cx="${cx}" cy="${y - 30 * u}" rx="${130 * u}" ry="${160 * u}" fill="url(#nvpool)"/><path d="M${cx - 22 * u} ${y + 22 * u} h${44 * u} l${-8 * u} ${30 * u} h${-28 * u} Z" fill="#2A2740" stroke="#05040A" stroke-width="3"/>${candle(cx, y, 1.5 * u)}</g>`;
  }).join('');
  const poolDef = `<defs><radialGradient id="nvpool" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFB45A" stop-opacity=".5"/><stop offset=".55" stop-color="#FF9A3C" stop-opacity=".1"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient></defs>`;
  const checker = () => { let s = ''; const n = 12; for (let r = 0; r < 5; r++) { const y0 = floorY + (H - floorY) * (r / 5) ** 1.3; const y1 = floorY + (H - floorY) * ((r + 1) / 5) ** 1.3; for (let c = -2; c < n + 2; c++) { if ((r + c) % 2) continue; const w = W / n; const ex = (c - n / 2) * (r / 5) * 0.15 * w; const ex1 = (c - n / 2) * ((r + 1) / 5) * 0.15 * w; s += `<polygon points="${c * w + ex},${y0} ${(c + 1) * w + ex},${y0} ${(c + 1) * w + ex1},${y1} ${c * w + ex1},${y1}" fill="#05040A" opacity=".45"/>`; } } return s; };
  let roseLayer = '';
  if (rose) {
    const size = Math.min(W, H) * (mode === 'land' ? 0.62 : 0.68); const cx = mode === 'land' ? W * 0.58 : W / 2; const top = mode === 'land' ? H * 0.12 : H * 0.14;
    roseLayer = `<g transform="translate(${cx - size / 2} ${top - 36 * size / 620})" opacity=".8">${roseSvg(app.save, { size, frame: true, id: 'nvrose' }).replace('<svg ', '<svg x="0" y="0" ').replace(/<svg[^>]*>/, (m) => m)}</g>`;
  }
  const svg = interior(app, {
    wall: { lit: '#4A4A80', dark: '#12102A', seed: 51, bw: 140, bh: 70, at: { x: W * 0.55, y: H * 0.2, r: Math.max(W, H) } },
    floorY, floor: { lit: '#7A76A8', dark: '#1C1A36', seed: 6, at: { x: W * 0.5, y: floorY + 20 * u, r: 800 * u }, rows: 5 },
    openings,
    back: () => `${poolDef}${ledges}${sconces}${roseLayer}`,
    front: () => `${checker()}<path d="M0 ${floorY + 2} H${W}" stroke="${LEAD}" stroke-width="4"/>`,
    vignette: 0.62, tint: ['#10204A', 0.1],
  }, 'nv');
  return { svg, light: { tint: '#D8E6FF', motes: { n: 40 }, rays: [0, 1, 2, 3].map((i) => ({ x0: W * (0.2 + i * 0.2), y0: ya + 30 * u, w0: 60 * u, w1: 140 * u, len: floorY - ya, tilt: 0.3 - i * 0.12, ph: i, color: 'rgba(216,230,255,.12)' })), floor: { x: W * 0.15, y: floorY - 20 * u, w: W * 0.7, h: (H - floorY) * 1.2 }, windows: [] }, floorY };
}
