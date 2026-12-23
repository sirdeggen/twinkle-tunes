// Chapter 1, the porch: dawn after the last drizzle. A pointed arch opens on the wet hillside,
// the low sun at the left; the floor is wet flagstone with puddles holding the sky.
import { rng } from '../../view/glass.js';
import { ashlar, flagstones } from '../../view/stone.js';
import { archPath, voussoirs, hills, rain, clouds, shards, SHARD_SHAPES, latticeGlass, candle } from './shared.js';

export function geometry(f, variant = null) {
  const R = (x, y) => [f.ox + x * f.u, f.oy + y * f.u];
  if (variant === 'Wake') {
    if (f.mode === 'land') return { o: { x0: R(-40, 0)[0], x1: R(430, 0)[0], ya: R(0, 80)[1], ys: R(0, 250)[1], yb: R(0, 372)[1] }, floorY: R(0, 372)[1], sun: R(160, 352) };
    if (f.mode === 'port') return { o: { x0: R(-40, 0)[0], x1: R(808, 0)[0], ya: R(0, 60)[1], ys: R(0, 300)[1], yb: R(0, 430)[1] }, floorY: R(0, 430)[1], sun: R(200, 410) };
    return { o: { x0: R(-30, 0)[0], x1: R(420, 0)[0], ya: R(0, 70)[1], ys: R(0, 250)[1], yb: R(0, 380)[1] }, floorY: R(0, 380)[1], sun: R(110, 360) };
  }
  if (f.mode === 'land') return { o: { x0: R(-40, 0)[0], x1: R(430, 0)[0], ya: R(0, 92)[1], ys: R(0, 330)[1], yb: R(0, 604)[1] }, floorY: R(0, 604)[1], sun: R(150, 520) };
  if (f.mode === 'port') return { o: { x0: R(-40, 0)[0], x1: R(808, 0)[0], ya: R(0, 70)[1], ys: R(0, 420)[1], yb: R(0, 742)[1] }, floorY: R(0, 742)[1], sun: R(200, 690) };
  return { o: { x0: R(-30, 0)[0], x1: R(420, 0)[0], ya: R(0, 80)[1], ys: R(0, 360)[1], yb: R(0, 690)[1] }, floorY: R(0, 690)[1], sun: R(110, 640) };
}

export function paint(app, { progress = 0, variant = null } = {}) {
  const f = app.frame; const W = f.W; const H = f.H;
  const { o, floorY, sun } = geometry(f, variant);
  const [sx, sy] = sun; const u = f.u;
  const open = archPath(o.x0, o.x1, o.ya, o.ys, o.yb);
  const r = rng(11);
  const fog = `<linearGradient id="p-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232A4A"/><stop offset=".38" stop-color="#5A5078"/><stop offset=".68" stop-color="#B07C88"/><stop offset="1" stop-color="#F2B98C"/></linearGradient>
  <radialGradient id="p-sun" cx="${sx}" cy="${sy}" r="${420 * u}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF1CC" stop-opacity="1"/><stop offset=".12" stop-color="#FFD59A" stop-opacity=".85"/><stop offset=".4" stop-color="#F29A7A" stop-opacity=".35"/><stop offset="1" stop-color="#F29A7A" stop-opacity="0"/></radialGradient>
  <linearGradient id="p-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D8C0" stop-opacity="0"/><stop offset=".6" stop-color="#F6D8C0" stop-opacity=".45"/><stop offset="1" stop-color="#F6D8C0" stop-opacity="0"/></linearGradient>
  <linearGradient id="p-reveal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05040A" stop-opacity=".0"/><stop offset="1" stop-color="#05040A" stop-opacity=".55"/></linearGradient>
  <linearGradient id="p-floorshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040A" stop-opacity=".0"/><stop offset="1" stop-color="#05040A" stop-opacity=".55"/></linearGradient>
  <clipPath id="p-open"><path d="${open}"/></clipPath>
  <mask id="p-wallmask"><rect width="${W}" height="${H}" fill="#fff"/><path d="${open}" fill="#000"/></mask>`;
  const hy = o.yb - 190 * u;
  const sky = `<g clip-path="url(#p-open)">
    <rect x="${o.x0 - 20}" y="${o.ya - 20}" width="${o.x1 - o.x0 + 40}" height="${o.yb - o.ya + 40}" fill="url(#p-sky)"/>
    ${clouds([{ x: o.x0 + (o.x1 - o.x0) * 0.62, y: o.ya + (o.yb - o.ya) * 0.3, w: 190 * u, h: 22 * u, color: '#6E5C88' }, { x: o.x0 + (o.x1 - o.x0) * 0.3, y: o.ya + (o.yb - o.ya) * 0.46, w: 230 * u, h: 26 * u, color: '#D08E94', o: 0.7 }, { x: o.x0 + (o.x1 - o.x0) * 0.78, y: o.ya + (o.yb - o.ya) * 0.52, w: 170 * u, h: 18 * u, color: '#F0B49A', o: 0.65 }, { x: o.x0 + (o.x1 - o.x0) * 0.5, y: o.ya + (o.yb - o.ya) * 0.14, w: 150 * u, h: 16 * u, color: '#3A3A64' }])}
    <rect x="${o.x0 - 20}" y="${o.ya - 20}" width="${o.x1 - o.x0 + 40}" height="${o.yb - o.ya + 40}" fill="url(#p-sun)"/>
    <circle cx="${sx}" cy="${sy}" r="${34 * u}" fill="#FFF4D8"/>
    ${hills(W, [{ y: hy - 40 * u, amp: 12 * u, color: '#8A6C88', seed: 3, trees: 6 }, { y: hy + 8 * u, amp: 14 * u, color: '#5E4F7A', seed: 4, trees: 9 }, { y: hy + 60 * u, amp: 12 * u, color: '#3C3560', seed: 5, trees: 11 }], o.yb)}
    <rect x="${o.x0}" y="${hy - 20 * u}" width="${o.x1 - o.x0}" height="${100 * u}" fill="url(#p-mist)"/>
    <g opacity="${Math.max(0, 1 - progress * 0.9)}">${rain(o.x0, o.ya, o.x1 - o.x0, o.yb - o.ya, 34, 8)}</g>
  </g>`;
  const wall = `<g mask="url(#p-wallmask)">${ashlar(-20, -20, W + 40, H + 40, { seed: 6, bw: 150 * u, bh: 74 * u, lit: '#6A6590', dark: '#26233F', at: { x: sx + 120 * u, y: sy - 140 * u, r: Math.max(W, H) * 0.95 }, id: 'pw' })}</g>`;
  const ring = voussoirs(o.x0, o.x1, o.ya, o.ys, 46 * u, { seed: 8, lit: '#8A8AB0', dark: '#3A3658', n: 15 });
  // the wake scene's blank right-hand wall: two small leaded lancets catching the dawn, and a lit sconce between them
  let lancets = '';
  if (variant === 'Wake' && f.mode === 'land') {
    const R2 = (x, y) => [f.ox + x * u, f.oy + y * u];
    const ya = R2(0, 168)[1]; const yb = R2(0, 346)[1]; const rw = 118 * u;
    [[520, 1], [800, 2]].forEach(([x, k]) => {
      const x0 = R2(x, 0)[0]; const x1 = x0 + rw; const ys = ya + rw * 0.9; const d = archPath(x0, x1, ya, ys, yb); const id = `pl${k}`;
      lancets += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect x="${x0}" y="${ya}" width="${rw}" height="${yb - ya}" fill="url(#p-sky)"/>${latticeGlass({ x0, x1, ya, yb }, { u, seed: 70 + k, pal: 'porch', id: `plt${k}`, dim: 0.72 })}<path d="M${(x0 + x1) / 2} ${ya + 20 * u} V${yb}" stroke="#05040A" stroke-width="${7 * u}"/></g>${voussoirs(x0, x1, ya, ys, 20 * u, { seed: 20 + k, lit: '#8A8AB0', dark: '#3A3658', n: 11 })}<path d="${d}" fill="none" stroke="#05040A" stroke-width="${5 * u}"/><polygon points="${x0 - 14 * u},${yb} ${x1 + 14 * u},${yb} ${x1 + 22 * u},${yb + 14 * u} ${x0 - 22 * u},${yb + 14 * u}" fill="#6A6590" stroke="#05040A" stroke-width="3"/>`;
    });
    const sx2 = R2(678, 0)[0]; const sy2 = R2(0, 290)[1];
    lancets += `<defs><radialGradient id="plpool" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFB45A" stop-opacity=".42"/><stop offset=".55" stop-color="#FF9A3C" stop-opacity=".1"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient></defs><ellipse cx="${sx2}" cy="${sy2 - 26 * u}" rx="${130 * u}" ry="${160 * u}" fill="url(#plpool)"/><path d="M${sx2 - 20 * u} ${sy2 + 20 * u} h${40 * u} l${-8 * u} ${28 * u} h${-24 * u} Z" fill="#2A2740" stroke="#05040A" stroke-width="3"/>${candle(sx2, sy2, 1.4 * u)}`;
  }
  const reveal = `<path d="${open}" fill="none" stroke="#05040A" stroke-width="${16 * u}" opacity=".55" clip-path="url(#p-open)"/><path d="${open}" fill="none" stroke="#F4D0A0" stroke-width="${2.4 * u}" opacity=".5" clip-path="url(#p-open)" transform="translate(${1.6 * u},${1.6 * u})"/>`;
  const floor = `${flagstones(-20, floorY, W + 40, H - floorY + 20, { seed: 4, lit: '#6E688F', dark: '#1E1C36', at: { x: sx + 260 * u, y: floorY + 30 * u, r: 640 * u }, id: 'pf', rows: 6 })}
    <rect x="-20" y="${floorY}" width="${W + 40}" height="${H - floorY + 20}" fill="url(#p-floorshade)"/>`;
  // puddles hold the sky and the sun
  const puddles = [[0.18, 0.1, 150], [0.52, 0.34, 120], [0.8, 0.12, 100], [0.34, 0.62, 170]].map(([px, py, w], i) => {
    const cx = f.ox + (f.mode === 'land' ? 1024 : f.mode === 'port' ? 768 : 390) * u * px; const cy = floorY + (H - floorY) * (0.15 + py * 0.9);
    const rx = w * u * (f.mode === 'phone' ? 0.6 : 1); const ry = rx * 0.16;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#p-sky)" opacity=".62" stroke="#05040A" stroke-width="2.4"/><ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.2}" rx="${rx * 0.38}" ry="${ry * 0.3}" fill="#FFE8C4" opacity=".55"/><ellipse class="ripple" cx="${cx + rx * 0.2}" cy="${cy}" rx="${rx * 0.2}" ry="${ry * 0.2}" fill="none" stroke="#FFF" stroke-width="1.2" style="animation-delay:-${i * 1.3}s"/>`;
  }).join('');
  const sh = [];
  const rr = rng(5);
  const spots = f.mode === 'land' ? [[40, 680], [236, 724], [600, 714], [938, 690], [980, 740], [380, 748]] : f.mode === 'port' ? [[700, 780], [420, 770], [90, 900], [660, 860], [600, 990], [320, 1010]] : [[300, 760], [150, 800], [60, 840], [330, 820], [240, 830], [20, 770]];
  const names = ['ruby', 'cobalt', 'emerald', 'amber', 'violet', 'rose'];
  spots.forEach(([x, y], i) => sh.push({ x: f.ox + x * u, y: f.oy + y * u, k: (0.9 + rr() * 0.8) * u * 1.1, pts: SHARD_SHAPES[i % 4], glass: names[i] }));
  const glints = shards(sh);
  const vig = `<radialGradient id="p-vig" cx="50%" cy="46%" r="75%"><stop offset=".55" stop-color="#030208" stop-opacity="0"/><stop offset="1" stop-color="#030208" stop-opacity=".6"/></radialGradient><rect width="${W}" height="${H}" fill="url(#p-vig)"/>`;
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${fog}</defs><rect width="${W}" height="${H}" fill="#14132A"/>${sky}${wall}${reveal}${ring}${lancets}${floor}${puddles}${glints}${vig}</svg>`;
  const rays = [0, 1, 2].map((i) => ({ x0: o.x1 * (0.35 + i * 0.12), y0: o.ya + (o.yb - o.ya) * (0.18 + i * 0.06), w0: 70 * u, w1: 120 * u, len: (o.yb - o.ya) * 1.2, tilt: -0.5 - i * 0.07, ph: i * 2, color: 'rgba(255,215,160,.20)' }));
  return {
    svg,
    light: {
      tint: '#F6C9A0', motes: { n: 30 }, rays,
      floor: { x: f.ox + 120 * u, y: floorY - 20 * u, w: 800 * u, h: (H - floorY) * 1.2 },
      windows: [{ rect: { x: o.x0 + (o.x1 - o.x0) * 0.1, y: sy - 160 * u, w: (o.x1 - o.x0) * 0.8, h: 320 * u }, bloom: ['rgba(255,190,120,.26)', 'rgba(220,110,120,.10)'], panes: [] }],
    },
    floorY,
  };
}
