// Chapter 6, the great nave: moonlight through the clerestory, long arcades, a black-and-white floor and the great window.
import { interior } from './interior.js';
import { roseSvg } from '../../view/rose.js';
import { LEAD } from '../../view/glass.js';

export function paint(app, { variant = null, rose = true } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 520)[1] : R(0, 640)[1]) : (mode === 'land' ? R(0, 640)[1] : mode === 'port' ? R(0, 780)[1] : R(0, 720)[1]);
  const ya = R(0, 60)[1];
  const arcade = (side) => { let s = ''; for (let i = 0; i < 4; i++) { const x0 = side < 0 ? R(-30 + i * 110, 0)[0] : R(1054 - i * 110 - 90, 0)[0]; s += `<path d="M${x0} ${floorY} V${ya + 140 * u + i * 30 * u} Q${x0 + 45 * u} ${ya + 40 * u + i * 30 * u} ${x0 + 90 * u} ${ya + 140 * u + i * 30 * u} V${floorY}" fill="none" stroke="#0A0914" stroke-width="${12 * u}" opacity=".5"/>`; } return s; };
  const shafts = [0, 1, 2, 3].map((i) => `<polygon points="${R(230 + i * 170, 0)[0]},${ya} ${R(290 + i * 170, 0)[0]},${ya} ${R(190 + i * 220, 0)[0]},${floorY + 60 * u} ${R(60 + i * 220, 0)[0]},${floorY + 60 * u}" fill="#D8E6FF" opacity=".07"/>`).join('');
  const checker = () => { let s = ''; const n = 12; for (let r = 0; r < 5; r++) { const y0 = floorY + (H - floorY) * (r / 5) ** 1.3; const y1 = floorY + (H - floorY) * ((r + 1) / 5) ** 1.3; for (let c = -2; c < n + 2; c++) { if ((r + c) % 2) continue; const w = W / n; const ex = (c - n / 2) * (r / 5) * 0.15 * w; const ex1 = (c - n / 2) * ((r + 1) / 5) * 0.15 * w; s += `<polygon points="${c * w + ex},${y0} ${(c + 1) * w + ex},${y0} ${(c + 1) * w + ex1},${y1} ${c * w + ex1},${y1}" fill="#05040A" opacity=".45"/>`; } } return s; };
  let roseLayer = '';
  if (rose) {
    const size = Math.min(W, H) * (mode === 'land' ? 0.62 : 0.68); const cx = mode === 'land' ? W * 0.58 : W / 2; const top = mode === 'land' ? H * 0.12 : H * 0.14;
    roseLayer = `<g transform="translate(${cx - size / 2} ${top - 36 * size / 620})" opacity=".8">${roseSvg(app.save, { size, frame: true, id: 'nvrose' }).replace('<svg ', '<svg x="0" y="0" ').replace(/<svg[^>]*>/, (m) => m)}</g>`;
  }
  const svg = interior(app, {
    wall: { lit: '#4A4A80', dark: '#12102A', seed: 51, bw: 140, bh: 70, at: { x: W * 0.55, y: H * 0.2, r: Math.max(W, H) } },
    floorY, floor: { lit: '#7A76A8', dark: '#1C1A36', seed: 6, at: { x: W * 0.5, y: floorY + 20 * u, r: 800 * u }, rows: 5 },
    openings: [],
    back: () => `${arcade(-1)}${arcade(1)}${shafts}${roseLayer}`,
    front: () => `${checker()}<path d="M0 ${floorY + 2} H${W}" stroke="${LEAD}" stroke-width="4"/>`,
    vignette: 0.62, tint: ['#10204A', 0.1],
  }, 'nv');
  return { svg, light: { tint: '#D8E6FF', motes: { n: 40 }, rays: [0, 1, 2, 3].map((i) => ({ x0: W * (0.2 + i * 0.2), y0: ya + 30 * u, w0: 60 * u, w1: 140 * u, len: floorY - ya, tilt: 0.3 - i * 0.12, ph: i, color: 'rgba(216,230,255,.12)' })), floor: { x: W * 0.15, y: floorY - 20 * u, w: W * 0.7, h: (H - floorY) * 1.2 }, windows: [] }, floorY };
}
