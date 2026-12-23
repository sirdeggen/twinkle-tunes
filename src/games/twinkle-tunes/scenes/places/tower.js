// Chapter 2, the bell tower: a bright, windy morning seen from inside the dark belfry.
import { interior } from './interior.js';
import { beam, bell, lightBars } from './shared.js';

export function paint(app, { variant = null } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 372)[1] : R(0, 430)[1]) : (mode === 'land' ? R(0, 604)[1] : mode === 'port' ? R(0, 742)[1] : R(0, 690)[1]);
  const sky = ['#2C4F8F', '#6FA0DC', '#CFE3F6'];
  const clouds = [[0.3, 0.3, 0.5, 0.06, '#FFFFFF', 0.95], [0.7, 0.5, 0.6, 0.07, '#F0F6FF', 0.9], [0.4, 0.72, 0.7, 0.07, '#FFFFFF', 0.85], [0.8, 0.18, 0.4, 0.05, '#E4EEFF', 0.8]];
  const L = mode === 'land' ? { x0: R(-30, 0)[0], x1: R(300, 0)[0] } : { x0: R(-30, 0)[0], x1: R(300, 0)[0] };
  const ya = mode === 'land' ? R(0, 96)[1] : R(0, 70)[1]; const ys = ya + (floorY - ya) * 0.45;
  const wind = (o) => { let s = '<g class="wind" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7">'; for (let i = 0; i < 4; i++) { const y = o.ya + (o.yb - o.ya) * (0.25 + i * 0.17); s += `<path d="M${o.x0 - 20} ${y} q${60 * u} ${-18 * u} ${120 * u} 0 t${120 * u} 0 t${120 * u} 0" style="animation-delay:-${i * 1.1}s"/>`; } return `${s}</g>`; };
  const openings = [{ x0: L.x0, x1: L.x1, ya, ys, yb: floorY, sky, clouds, louvres: true, ring: 46, sun: [L.x1 * 0.8, ya + (floorY - ya) * 0.2], extra: wind }];
  if (mode !== 'land') openings.push({ x0: R(478, 0)[0], x1: R(798, 0)[0], ya, ys, yb: floorY, sky, clouds, louvres: true, ring: 46, extra: wind });
  const cx0 = (L.x0 + L.x1) / 2;
  const svg = interior(app, {
    wall: { lit: '#5A5A92', dark: '#1B1A36', seed: 12, bw: 130, bh: 66, at: { x: L.x1, y: ya + 140 * u, r: Math.max(W, H) * 0.95 } },
    floorY, floor: { lit: '#7A6A98', dark: '#241E3A', seed: 9, at: { x: L.x1 + 160 * u, y: floorY + 20 * u, r: 640 * u }, rows: 6 },
    openings,
    back: () => `${beam(-20, ya - 10 * u, W + 20, ya - 10 * u, 28 * u)}${beam(L.x1 + 20 * u, ya - 10 * u, L.x1 + 220 * u, floorY - 150 * u, 22 * u)}${beam(-20, floorY - 30 * u, W + 20, floorY - 30 * u, 24 * u)}
      <path d="M${cx0} ${ya + 40 * u} V${ya + 70 * u}" stroke="#3A2A24" stroke-width="6"/>${bell(cx0, ya + 70 * u, 150 * u, 170 * u)}<path d="M${cx0} ${ya + 250 * u} q${8 * u} ${80 * u} 0 ${150 * u}" stroke="#C8B08A" stroke-width="${5 * u}" fill="none" stroke-linecap="round" class="rope"/>`,
    front: () => lightBars(L.x0 + 60 * u, floorY, (L.x1 - L.x0) * 0.8, H - floorY, 7, '#FFF2D0', mode === 'land' ? 1.1 : 0.6, 0.16),
    vignette: 0.62,
  }, 'tw');
  return {
    svg,
    light: { tint: '#FFF2D0', motes: { n: 36 }, rays: [0, 1, 2].map((i) => ({ x0: L.x1 * (0.5 + i * 0.12), y0: ya + 80 * u + i * 40 * u, w0: 60 * u, w1: 110 * u, len: (floorY - ya) * 1.1, tilt: -0.55 - i * 0.05, ph: i * 2, color: 'rgba(255,246,214,.16)' })), floor: { x: L.x0 + 100 * u, y: floorY - 20 * u, w: 700 * u, h: (H - floorY) * 1.2 }, windows: [{ rect: { x: L.x0, y: ya, w: L.x1 - L.x0, h: floorY - ya }, bloom: ['rgba(255,244,214,.28)', 'rgba(170,200,255,.12)'], panes: [] }] },
    floorY,
  };
}
