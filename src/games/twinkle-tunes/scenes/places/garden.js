// Chapter 3, the cloister garden: golden afternoon after a shower, seen from the shade of the walk.
import { interior } from './interior.js';
import { rng } from '../../view/glass.js';

export function paint(app, { variant = null } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 372)[1] : R(0, 430)[1]) : (mode === 'land' ? R(0, 604)[1] : mode === 'port' ? R(0, 742)[1] : R(0, 690)[1]);
  const ya = mode === 'land' ? R(0, 96)[1] : R(0, 70)[1]; const ys = ya + (floorY - ya) * 0.45;
  const court = (o) => {
    const r = rng(33); const w = o.x1 - o.x0; const h = o.yb - o.ya; let s = '';
    const gy = o.ya + h * 0.55;
    s += `<rect x="${o.x0 - 10}" y="${gy}" width="${w + 20}" height="${h}" fill="#7A9A5A"/><rect x="${o.x0 - 10}" y="${gy}" width="${w + 20}" height="${h * 0.12}" fill="#5A7A4A" opacity=".5"/>`;
    for (let i = 0; i < 7; i++) { const t = i / 6; const y = gy + 10 * u + t * h * 0.4; const rw = w * (0.2 + t * 0.7); s += `<path d="M${o.x0 + w * 0.5 - rw / 2} ${y} h${rw} l${rw * 0.06} ${10 * u + t * 10 * u} h${-rw * 1.12} z" fill="${i % 2 ? '#9A5ACA' : '#C48ADA'}" opacity=".9"/>`; }
    s += `<ellipse cx="${o.x0 + w * 0.72}" cy="${gy + h * 0.2}" rx="${30 * u}" ry="${10 * u}" fill="#8A8AA8" stroke="#07060C" stroke-width="3"/><rect x="${o.x0 + w * 0.72 - 24 * u}" y="${gy + h * 0.2 - 36 * u}" width="${48 * u}" height="${36 * u}" fill="#9A94B8" stroke="#07060C" stroke-width="3"/><path d="M${o.x0 + w * 0.72 - 30 * u} ${gy + h * 0.2 - 36 * u} h${60 * u} l${-8 * u} ${-14 * u} h${-44 * u} z" fill="#6A5A8A" stroke="#07060C" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${o.x0 + r() * w}" cy="${gy + r() * h * 0.5}" r="${(8 + r() * 12) * u}" fill="#3A6A3A" opacity=".75"/>`;
    s += `<rect x="${o.x0}" y="${gy}" width="${w}" height="${h * 0.45}" fill="#FFD9A0" opacity=".12"/>`;
    return s;
  };
  const sky = ['#E8A058', '#F5C47A', '#F7E1A8'];
  const openings = [{ x0: R(-30, 0)[0], x1: R(320, 0)[0], ya, ys, yb: floorY, sky, sun: [R(60, 0)[0], ya + (floorY - ya) * 0.25], hills: [{ fy: 0.5, amp: 10, color: '#8A5A8A', seed: 5, trees: 5 }], ring: 48, extra: court }];
  if (mode !== 'land') openings.push({ x0: R(478, 0)[0], x1: R(798, 0)[0], ya, ys, yb: floorY, sky, hills: [{ fy: 0.5, amp: 10, color: '#8A5A8A', seed: 6, trees: 4 }], ring: 48, extra: court });
  const drips = (x) => `<g class="drips">${[0, 1, 2].map((i) => `<circle class="drip" cx="${x + i * 46 * u}" cy="${ya + 100 * u}" r="${3 * u}" fill="#CFE3F6" style="animation-delay:-${i * 0.9}s"/>`).join('')}</g>`;
  const svg = interior(app, {
    wall: { lit: '#D8A862', dark: '#3A2410', seed: 21, bw: 130, bh: 66, at: { x: R(60, 0)[0], y: ya + 160 * u, r: Math.max(W, H) * 0.9 } },
    floorY, floor: { lit: '#E0B878', dark: '#3A2810', seed: 7, at: { x: R(200, 0)[0], y: floorY + 10 * u, r: 700 * u }, rows: 6 },
    openings,
    back: () => `${drips(R(30, 0)[0])}<g fill="#3A2A5A" stroke="#07060C" stroke-width="4">${[R(330, 0)[0]].map((x) => `<rect x="${x - 18 * u}" y="${ya + 30 * u}" width="${36 * u}" height="${floorY - ya - 30 * u}"/>`).join('')}</g>`,
    front: () => `<g opacity=".22" fill="#FFC067">${[0, 1, 2, 3].map((i) => `<polygon points="${R(40, 0)[0] + i * 120 * u},${floorY} ${R(40, 0)[0] + i * 120 * u + 70 * u},${floorY} ${R(200, 0)[0] + i * 190 * u + 140 * u},${H} ${R(200, 0)[0] + i * 190 * u},${H}"/>`).join('')}</g><path d="M0 ${floorY + 6} H${W}" stroke="#FFD9A0" stroke-width="2" opacity=".25"/>`,
    vignette: 0.6, tint: ['#FFA830', 0.1],
  }, 'ga');
  const o0 = openings[0];
  return { svg, light: { tint: '#FFC067', motes: { n: 36 }, rays: [0, 1, 2].map((i) => ({ x0: o0.x1 * (0.5 + i * 0.1), y0: ya + 90 * u, w0: 70 * u, w1: 130 * u, len: (floorY - ya) * 1.2, tilt: -0.6 - i * 0.06, ph: i * 2, color: 'rgba(255,200,120,.18)' })), floor: { x: o0.x0 + 100 * u, y: floorY - 20 * u, w: 720 * u, h: (H - floorY) * 1.2 }, windows: [{ rect: { x: o0.x0, y: ya, w: o0.x1 - o0.x0, h: floorY - ya }, bloom: ['rgba(255,190,110,.30)', 'rgba(220,110,160,.12)'], panes: [] }] }, floorY };
}
