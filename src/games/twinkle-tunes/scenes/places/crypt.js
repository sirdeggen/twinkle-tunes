// Chapter 5, the crypt of echoes: night, candles on stone brackets, a moonlit grate and a still pool.
import { interior } from './interior.js';
import { candle } from './shared.js';
import { LEAD } from '../../view/glass.js';

export function paint(app, { variant = null } = {}) {
  const f = app.frame; const { W, H, mode } = f; const u = f.u;
  const R = (x, y) => [f.ox + x * u, f.oy + y * u];
  const wake = variant === 'Wake';
  const floorY = wake ? (mode === 'land' ? R(0, 392)[1] : R(0, 450)[1]) : (mode === 'land' ? R(0, 620)[1] : mode === 'port' ? R(0, 760)[1] : R(0, 700)[1]);
  const ya = mode === 'land' ? R(0, 120)[1] : R(0, 90)[1];
  const grate = (o) => { let s = ''; for (let i = 1; i < 5; i++) s += `<path d="M${o.x0 + (o.x1 - o.x0) * i / 5} ${o.ya} V${o.yb}" stroke="#07060C" stroke-width="${6 * u}"/>`; return `${s}<path d="M${o.x0} ${(o.ya + o.yb) / 2} H${o.x1}" stroke="#07060C" stroke-width="${6 * u}"/>`; };
  const moon = R(800, 0)[0];
  const openings = [{ x0: moon - 70 * u, x1: moon + 70 * u, ya: ya, ys: ya + 120 * u, yb: ya + 260 * u, sky: ['#0A0F1E', '#2A4478', '#5A7AB8'], ring: 30, extra: (o) => `${grate(o)}<circle cx="${o.x0 + 40 * u}" cy="${o.ya + 60 * u}" r="${24 * u}" fill="#E8F0FF"/>` }];
  const pillar = (x) => `<g><rect x="${x - 34 * u}" y="${ya - 30 * u}" width="${68 * u}" height="${floorY - ya + 30 * u}" fill="url(#cp)" stroke="${LEAD}" stroke-width="4"/><ellipse cx="${x}" cy="${floorY}" rx="${44 * u}" ry="${10 * u}" fill="#2A3560" stroke="${LEAD}" stroke-width="3"/></g>`;
  const candles = [[R(30, 0)[0], R(0, 300)[1]], [R(70, 0)[0], R(0, 460)[1]], [R(262, 0)[0], R(0, 250)[1]], [R(262, 0)[0], R(0, 520)[1]], [R(1000, 0)[0], R(0, 260)[1]], [R(960, 0)[0], R(0, 560)[1]], [R(520, 0)[0], R(0, 128)[1]], [R(700, 0)[0], R(0, 128)[1]], [R(900, 0)[0], R(0, 128)[1]]];
  const pool = () => `<ellipse cx="${W * 0.5}" cy="${floorY + (H - floorY) * 0.55}" rx="${W * 0.36}" ry="${(H - floorY) * 0.26}" fill="#070A18" stroke="${LEAD}" stroke-width="5"/><ellipse cx="${W * 0.5}" cy="${floorY + (H - floorY) * 0.55}" rx="${W * 0.34}" ry="${(H - floorY) * 0.22}" fill="url(#cpool)"/>${candles.slice(0, 5).map(([x]) => `<path d="M${x} ${floorY + (H - floorY) * 0.4} v${(H - floorY) * 0.3}" stroke="#FFB45A" stroke-width="3" opacity=".25" filter="url(#blur2)"/>`).join('')}<ellipse class="ripple" cx="${W * 0.62}" cy="${floorY + (H - floorY) * 0.55}" rx="${20 * u}" ry="${6 * u}" fill="none" stroke="#fff" stroke-width="1.4"/>`;
  const svg = interior(app, {
    wall: { lit: '#3A4A80', dark: '#0A0F22', seed: 41, bw: 120, bh: 62, at: { x: moon, y: ya + 120 * u, r: Math.max(W, H) * 0.9 } },
    floorY, floor: { lit: '#3A4A78', dark: '#0A0E22', seed: 5, at: { x: moon - 100 * u, y: floorY + 10 * u, r: 640 * u }, rows: 6 },
    openings,
    back: () => `<defs><linearGradient id="cp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A2250"/><stop offset=".4" stop-color="#4A5A98"/><stop offset="1" stop-color="#0E1230"/></linearGradient><radialGradient id="cpool" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#2A3A78"/><stop offset="1" stop-color="#05071A"/></radialGradient></defs>${pillar(R(-10, 0)[0])}${pillar(R(1040, 0)[0])}<path d="M${R(-10, 0)[0]} ${ya} Q${W * 0.3} ${ya - 90 * u} ${W * 0.5} ${ya}" stroke="#2A3560" stroke-width="${14 * u}" fill="none"/><path d="M${W * 0.5} ${ya} Q${W * 0.8} ${ya - 90 * u} ${W + 20} ${ya}" stroke="#2A3560" stroke-width="${14 * u}" fill="none"/>`,
    front: () => `${pool()}${candles.map(([x, y]) => candle(x, y, 0.9 * u)).join('')}`,
    vignette: 0.7, tint: ['#10204A', 0.18],
  }, 'cr');
  return { svg, light: { tint: '#FFB45A', motes: { n: 30 }, rays: [{ x0: moon - 20 * u, y0: ya + 40 * u, w0: 80 * u, w1: 160 * u, len: floorY - ya, tilt: 0.25, color: 'rgba(190,210,255,.14)' }], floor: { x: moon - 300 * u, y: floorY - 20 * u, w: 600 * u, h: (H - floorY) * 1.1 }, windows: [{ rect: { x: moon - 70 * u, y: ya, w: 140 * u, h: 260 * u }, bloom: ['rgba(170,200,255,.26)', 'rgba(60,90,200,.12)'], panes: [] }, ...candles.map(([x, y]) => ({ rect: { x: x - 30 * u, y: y - 80 * u, w: 60 * u, h: 60 * u }, bloom: ['rgba(255,180,90,.22)', 'rgba(255,120,40,.06)'], panes: [] }))] }, floorY };
}
