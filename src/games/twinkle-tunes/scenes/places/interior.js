// A generic dark interior: stone wall, tall pointed openings with bright sky behind them, a floor,
// and two hooks for props. Every place that is not the porch is built on this.
import { ashlar, flagstones } from '../../view/stone.js';
import { archPath, voussoirs, hills, clouds } from './shared.js';

/**
 * cfg = { wall:{lit,dark,seed,bw,bh,at}, floorY, floor:{lit,dark,seed,at,rows}, openings:[{x0,x1,ya,ys,yb,sky:[top,mid,low],clouds,louvres,sun,hills}],
 *         back(f), front(f), vignette, tint }
 */
export function interior(app, cfg, tag = 'i') {
  const f = app.frame; const { W, H } = f; const u = f.u;
  let defs = ''; let sky = ''; let rings = ''; let masks = '';
  (cfg.openings || []).forEach((o, i) => {
    const d = archPath(o.x0, o.x1, o.ya, o.ys, o.yb); const id = `${tag}o${i}`;
    defs += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.sky[0]}"/><stop offset=".55" stop-color="${o.sky[1]}"/><stop offset="1" stop-color="${o.sky[2]}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`;
    masks += `<path d="${d}" fill="#000"/>`;
    const ow = o.x1 - o.x0; const oh = o.yb - o.ya;
    let inner = `<rect x="${o.x0 - 10}" y="${o.ya - 10}" width="${ow + 20}" height="${oh + 20}" fill="url(#${id}s)"/>`;
    if (o.sun) inner += `<radialGradient id="${id}g" cx="${o.sun[0]}" cy="${o.sun[1]}" r="${ow * 1.4}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF8DC" stop-opacity=".95"/><stop offset=".3" stop-color="#FFE9A8" stop-opacity=".4"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient><rect x="${o.x0}" y="${o.ya}" width="${ow}" height="${oh}" fill="url(#${id}g)"/><circle cx="${o.sun[0]}" cy="${o.sun[1]}" r="${26 * u}" fill="#FFFBEA"/>`;
    if (o.clouds) inner += clouds(o.clouds.map(([cx, cy, w, h, c, op]) => ({ x: o.x0 + cx * ow, y: o.ya + cy * oh, w: w * ow, h: h * oh, color: c, o: op ?? 0.9 })));
    if (o.hills) inner += hills(o.x1 + 40, o.hills.map((h) => ({ ...h, y: o.ya + h.fy * oh, amp: (h.amp || 10) * u })), o.yb);
    if (o.extra) inner += o.extra(o);
    if (o.louvres) { const n = Math.round(oh / (34 * u)); for (let k = 0; k < n; k++) { const y = o.ya + 20 * u + k * (oh - 20 * u) / n; inner += `<path d="M${o.x0} ${y} H${o.x1} V${y + 9 * u} H${o.x0} Z" fill="#2A2740" stroke="#07060C" stroke-width="3"/><path d="M${o.x0} ${y + 2} H${o.x1}" stroke="#8A86B0" stroke-width="1.6" opacity=".5"/>`; } }
    sky += `<g clip-path="url(#${id}c)">${inner}</g>`;
    const t = (o.ring ?? 40) * u;
    rings += voussoirs(o.x0, o.x1, o.ya, o.ys, t, { seed: 8 + i, lit: cfg.wall.lit, dark: cfg.wall.dark, n: 13 });
    rings += `<path d="${d}" fill="none" stroke="#05040A" stroke-width="${14 * u}" opacity=".5" clip-path="url(#${id}c)"/>`;
    if (o.mullion) rings += `<path d="M${(o.x0 + o.x1) / 2} ${o.ya + 30 * u} V${o.yb}" stroke="#07060C" stroke-width="${9 * u}" clip-path="url(#${id}c)"/>`;
  });
  const wallSvg = `<mask id="${tag}m"><rect width="${W}" height="${H}" fill="#fff"/>${masks}</mask><g mask="url(#${tag}m)">${ashlar(-20, -20, W + 40, H + 40, { seed: cfg.wall.seed || 3, bw: (cfg.wall.bw || 140) * u, bh: (cfg.wall.bh || 70) * u, lit: cfg.wall.lit, dark: cfg.wall.dark, at: cfg.wall.at, id: `${tag}w` })}</g>`;
  const floorSvg = cfg.floorY < H ? `${flagstones(-20, cfg.floorY, W + 40, H - cfg.floorY + 20, { seed: cfg.floor?.seed || 4, lit: cfg.floor?.lit || '#5A5580', dark: cfg.floor?.dark || '#1C1A33', at: cfg.floor?.at, id: `${tag}f`, rows: cfg.floor?.rows || 6 })}<rect x="-20" y="${cfg.floorY}" width="${W + 40}" height="${H - cfg.floorY + 20}" fill="url(#${tag}fs)"/>` : '';
  const shade = `<linearGradient id="${tag}fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040A" stop-opacity="0"/><stop offset="1" stop-color="#05040A" stop-opacity=".55"/></linearGradient><radialGradient id="${tag}v" cx="50%" cy="46%" r="75%"><stop offset=".55" stop-color="#030208" stop-opacity="0"/><stop offset="1" stop-color="#030208" stop-opacity="${cfg.vignette ?? 0.6}"/></radialGradient>`;
  // each opening throws a hard-edged shaft of its own light across the stone, drifting slowly (see the css)
  const shafts = (cfg.openings || []).map((o, i) => {
    const ow = o.x1 - o.x0; const slant = 0.55 * (cfg.floorY - o.yb + 120 * u); const col = o.shaft || o.sky[1];
    const yb = o.yb; const yf = Math.min(H, cfg.floorY + 90 * u);
    const bands = o.mullion ? [[0, 0.46], [0.54, 1]] : [[0, 1]];
    return `<g class="shaft" style="mix-blend-mode:screen" fill="${col}" opacity=".17">${bands.map(([a, b]) => `<polygon points="${o.x0 + ow * a},${yb - 30 * u} ${o.x0 + ow * b},${yb - 30 * u} ${o.x0 + ow * b + slant},${yf} ${o.x0 + ow * a + slant},${yf}"/>`).join('')}</g>`;
  }).join('');
  const tint = cfg.tint ? `<rect width="${W}" height="${H}" fill="${cfg.tint[0]}" opacity="${cfg.tint[1]}"/>` : '';
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${defs}${shade}</defs><rect width="${W}" height="${H}" fill="#14132A"/>${sky}${wallSvg}${rings}${cfg.back ? cfg.back(f) : ''}${floorSvg}${shafts}${cfg.front ? cfg.front(f) : ''}${tint}<rect width="${W}" height="${H}" fill="url(#${tag}v)"/></svg>`;
  return svg;
}
