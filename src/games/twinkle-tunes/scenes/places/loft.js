// Chapter 4, the organ loft: dusk, oil lamps, violet fog rising from the nave below, gilt pipes at the back.
import { interior } from './interior.js';
import { rng, LEAD } from '../../view/glass.js';
import { clouds } from './shared.js';

export function paint(app, { variant = null } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 372)[1] : R(0, 430)[1]) : (mode === 'land' ? R(0, 604)[1] : mode === 'port' ? R(0, 742)[1] : R(0, 690)[1]);
  const ya = mode === 'land' ? R(0, 150)[1] : R(0, 90)[1];
  const r = rng(61);
  const pipes = () => {
    let s = ''; const n = mode === 'land' ? 15 : 12; const x0 = -10; const w = (W + 20) / n; const top = mode === 'port' ? 0 : -20;
    for (let i = 0; i < n; i++) {
      const hgt = (floorY - 70 * u - top) * (0.55 + 0.45 * Math.abs(Math.sin(i * 0.9 + 1))); const x = x0 + i * w + w * 0.08; const pw = w * 0.84; const y = floorY - 60 * u - hgt;
      s += `<g><rect x="${x}" y="${y}" width="${pw}" height="${hgt}" rx="${pw * 0.2}" fill="url(#lp)" stroke="${LEAD}" stroke-width="4"/><ellipse cx="${x + pw / 2}" cy="${y + hgt * 0.78}" rx="${pw * 0.3}" ry="${hgt * 0.05}" fill="#2A1A10" stroke="${LEAD}" stroke-width="3"/><path d="M${x + pw * 0.22} ${y + 10} V${y + hgt - 10}" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/></g>`;
    }
    return `<linearGradient id="lp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A5A1C"/><stop offset=".3" stop-color="#FFE9A0"/><stop offset=".55" stop-color="#E2BD5F"/><stop offset="1" stop-color="#6A4A14"/></linearGradient>${s}`;
  };
  const lamp = (x, y, phase) => `<g class="lamp-sway" style="transform-origin:${x}px ${y}px;animation-delay:-${phase}s"><path d="M${x} ${y} V${y + 50 * u}" stroke="#07060C" stroke-width="4"/><path d="M${x - 16 * u} ${y + 50 * u} h${32 * u} l${-6 * u} ${36 * u} h${-20 * u} z" fill="url(#g-brass)" stroke="${LEAD}" stroke-width="3.4"/><path d="M${x - 11 * u} ${y + 54 * u} h${22 * u} l${-4 * u} ${28 * u} h${-14 * u} z" fill="#FFD27A"/><circle cx="${x}" cy="${y + 70 * u}" r="${90 * u}" fill="url(#hot)" opacity=".55"/></g>`;
  const dusk = ['#2A1A4A', '#7A3F6A', '#E8A070'];
  const openings = [{ x0: R(-30, 0)[0], x1: R(240, 0)[0], ya: ya + 20 * u, ys: ya + (floorY - ya) * 0.4, yb: floorY - 50 * u, sky: dusk, ring: 40, hills: [{ fy: 0.7, amp: 10, color: '#4A2A5A', seed: 3, trees: 4 }] }];
  const fog = () => { let s = ''; for (let i = 0; i < 7; i++) s += `<ellipse cx="${r() * W}" cy="${floorY - 10 * u + r() * 60 * u}" rx="${(160 + r() * 200) * u}" ry="${(26 + r() * 26) * u}" fill="#8F7FB0" opacity=".22" filter="url(#blur14)"/>`; return s; };
  const svg = interior(app, {
    wall: { lit: '#8A5A44', dark: '#2A1A1C', seed: 31, bw: 90, bh: 60, at: { x: R(300, 0)[0], y: floorY - 140 * u, r: Math.max(W, H) * 0.9 } },
    floorY, floor: { lit: '#8A6A44', dark: '#241810', seed: 8, at: { x: R(300, 0)[0], y: floorY + 10 * u, r: 640 * u }, rows: 6 },
    openings,
    back: () => `${pipes()}<rect x="-10" y="${floorY - 66 * u}" width="${W + 20}" height="${20 * u}" fill="#3A2A20" stroke="${LEAD}" stroke-width="4"/>${lamp(R(270, 0)[0], ya - 30 * u, 0)}${lamp(R(880, 0)[0], ya - 30 * u, 2.4)}`,
    front: () => fog(),
    vignette: 0.6, tint: ['#5A2A6A', 0.12],
  }, 'lo');
  void clouds;
  return { svg, light: { tint: '#FFD27A', motes: { n: 36 }, rays: [{ x0: R(270, 0)[0] - 30 * u, y0: ya + 60 * u, w0: 60 * u, w1: 120 * u, len: floorY - ya, tilt: 0.1, color: 'rgba(255,210,122,.14)' }, { x0: R(880, 0)[0] - 30 * u, y0: ya + 60 * u, w0: 60 * u, w1: 120 * u, len: floorY - ya, tilt: -0.1, ph: 3, color: 'rgba(255,210,122,.12)' }], floor: { x: W * 0.2, y: floorY - 10 * u, w: W * 0.6, h: (H - floorY) * 1.2 }, windows: [{ rect: { x: R(-30, 0)[0], y: ya, w: 270 * u, h: floorY - ya }, bloom: ['rgba(230,140,120,.22)', 'rgba(120,60,160,.12)'], panes: [] }] }, floorY };
}
