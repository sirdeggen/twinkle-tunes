// The title picture: the hill chapel at night under a big moon, the rose window dark but for four lit shards,
// the name lettered in gold glass across the porch, a lantern glow at the door.
import { chapel, doorGlow } from './chapel.js';
import { hills, stars, clouds } from './shared.js';

export function geometry(f) {
  const { W, H, mode } = f; const u = f.u;
  if (mode === 'land') return { cx: W * 0.4, base: H * 0.88, h: H * 0.78, moon: [W * 0.82, H * 0.14], moonR: 46 * u };
  if (mode === 'port') return { cx: W * 0.5, base: H * 0.68, h: H * 0.52, moon: [W * 0.2, H * 0.2], moonR: 46 * u };
  return { cx: W * 0.5, base: H * 0.58, h: H * 0.4, moon: [W * 0.2, H * 0.2], moonR: 34 * u };
}

export function paint(app) {
  const f = app.frame; const { W, H } = f; const u = f.u;
  const g = geometry(f); const k = g.h / 380;
  const [mx, my] = g.moon;
  const sky = `<linearGradient id="t-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0A14"/><stop offset=".55" stop-color="#1B1444"/><stop offset="1" stop-color="#2B1B5A"/></linearGradient>
  <radialGradient id="t-moon" cx="${mx}" cy="${my}" r="${g.moonR * 6}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D8E6FF" stop-opacity=".55"/><stop offset=".25" stop-color="#8FA8F0" stop-opacity=".2"/><stop offset="1" stop-color="#8FA8F0" stop-opacity="0"/></radialGradient>
  <radialGradient id="t-ground" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#2A2450"/><stop offset="1" stop-color="#0B0A18"/></radialGradient>
  <linearGradient id="t-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2860"/><stop offset=".5" stop-color="#171335"/><stop offset="1" stop-color="#0A0916"/></linearGradient>`;
  const moon = `<circle cx="${mx}" cy="${my}" r="${g.moonR * 6}" fill="url(#t-moon)"/><circle cx="${mx}" cy="${my}" r="${g.moonR}" fill="#F4ECD8"/><circle cx="${mx - g.moonR * 0.3}" cy="${my - g.moonR * 0.2}" r="${g.moonR * 0.2}" fill="#D8CDB0" opacity=".7"/><circle cx="${mx + g.moonR * 0.3}" cy="${my + g.moonR * 0.3}" r="${g.moonR * 0.28}" fill="#D8CDB0" opacity=".5"/><circle cx="${mx + g.moonR * 0.1}" cy="${my - g.moonR * 0.45}" r="${g.moonR * 0.12}" fill="#D8CDB0" opacity=".6"/>`;
  const hy = g.base - 40 * u;
  const far = hills(W, [{ y: hy - g.h * 0.35, amp: 24 * u, color: '#231C52', seed: 2, trees: 8 }, { y: hy - g.h * 0.1, amp: 20 * u, color: '#1A1540', seed: 3, trees: 12 }], H);
  // the near hill climbs from the left: a big curve
  const hill = `<path d="M-20 ${H} L-20 ${g.base - g.h * 0.05} C${W * 0.2} ${g.base - g.h * 0.12} ${W * 0.4} ${g.base - 10 * u} ${W * 0.55} ${g.base} S${W * 0.9} ${g.base + 10 * u} ${W + 20} ${g.base - 20 * u} V${H} Z" fill="url(#t-hill)"/>`;
  const path = `<path d="M${g.cx - 18 * k} ${g.base + 2} C${g.cx - 60 * k} ${g.base + 40 * u} ${W * 0.2} ${g.base + 60 * u} ${W * 0.06} ${H * 0.97} L${W * 0.28} ${H * 0.97} C${W * 0.3} ${g.base + 40 * u} ${g.cx + 10 * k} ${g.base + 24 * u} ${g.cx + 24 * k} ${g.base + 2} Z" fill="#4A4678" opacity=".55"/>`;
  const trees = `<g fill="#0A0916">${[0.06, 0.12, 0.88, 0.95, 0.78].map((p, i) => { const x = W * p; const y = g.base + 20 * u + (i % 2) * 14 * u; const hh = (70 + (i % 3) * 22) * u; return `<path d="M${x} ${y - hh} L${x + hh * 0.22} ${y} L${x - hh * 0.22} ${y} Z M${x} ${y - hh * 0.6} l${hh * 0.3} ${hh * 0.5} h${-hh * 0.6} z" />`; }).join('')}</g>`;
  const cl = clouds([{ x: W * 0.2, y: H * 0.2, w: 220 * u, h: 16 * u, color: '#3A2E7A', o: 0.5 }, { x: W * 0.62, y: H * 0.3, w: 260 * u, h: 18 * u, color: '#2A2260', o: 0.55 }, { x: mx - 80 * u, y: my + 40 * u, w: 160 * u, h: 12 * u, color: '#4A4A9A', o: 0.35 }]);
  // lettering: live SVG text so the font is the real Uncial
  const fw = 250 * k; const cxL = g.cx; const ty = g.base - 380 * k + 240 * k; const fs1 = 54 * k; const gap = 54 * k;
  const bannerTop = ty - 62 * k; const bannerH = gap + 100 * k; const bw2 = 340 * k; const bx0 = cxL - bw2 / 2;
  const pennant = `M${bx0} ${bannerTop} H${bx0 + bw2} L${bx0 + bw2 - 16 * k} ${bannerTop + bannerH / 2} L${bx0 + bw2} ${bannerTop + bannerH} H${bx0} L${bx0 + 16 * k} ${bannerTop + bannerH / 2} Z`;
  const banner = `<defs><linearGradient id="t-ban" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26357A"/><stop offset=".6" stop-color="#121A4E"/><stop offset="1" stop-color="#090D2E"/></linearGradient></defs>
    <path d="${pennant}" fill="url(#t-ban)" stroke="#07060C" stroke-width="${8 * k}" stroke-linejoin="round"/>
    <path d="${pennant}" fill="none" stroke="#E2BD5F" stroke-width="${1.8 * k}" transform="translate(${bx0 + bw2 / 2} ${bannerTop + bannerH / 2}) scale(.93 .8) translate(${-(bx0 + bw2 / 2)} ${-(bannerTop + bannerH / 2)})" opacity=".8"/>
    <path d="M${bx0 + 10 * k} ${bannerTop + 8 * k} H${bx0 + bw2 - 10 * k}" stroke="#8FA8F0" stroke-width="${2 * k}" opacity=".35"/>`;
  const lettering = `${banner}<g class="titlecard" font-family="'Uncial Antiqua', 'Andika', serif" text-anchor="middle">
    <g filter="url(#blur6)" opacity=".6"><text x="${cxL}" y="${ty}" font-size="${fs1}" fill="#FFB45A" textLength="${fw}" lengthAdjust="spacingAndGlyphs">Twinkle</text><text x="${cxL}" y="${ty + gap}" font-size="${fs1}" fill="#FFB45A" textLength="${fw * 0.64}" lengthAdjust="spacingAndGlyphs">Tunes</text></g>
    <text x="${cxL}" y="${ty}" font-size="${fs1}" fill="url(#goldText)" stroke="#07060C" stroke-width="${4 * k}" paint-order="stroke" stroke-linejoin="round" textLength="${fw}" lengthAdjust="spacingAndGlyphs">Twinkle</text>
    <text x="${cxL}" y="${ty + gap}" font-size="${fs1}" fill="url(#goldText)" stroke="#07060C" stroke-width="${4 * k}" paint-order="stroke" stroke-linejoin="round" textLength="${fw * 0.64}" lengthAdjust="spacingAndGlyphs">Tunes</text></g>`;
  // the doorway throws an amber pool and the coloured diamonds of its glass across the path
  const poolCols = ['#C8203A', '#E8891A', '#1E9A5A', '#2457C9', '#7B3FC4', '#F2C21E', '#C23A8E'];
  const pool = `<ellipse cx="${g.cx}" cy="${g.base + 16 * k}" rx="${150 * k}" ry="${26 * k}" fill="url(#t-pool)" opacity=".85"/>
    <g style="mix-blend-mode:screen" opacity=".3">${poolCols.map((c, i) => { const x0 = g.cx - 126 * k + i * 36 * k; return `<polygon points="${x0},${g.base + 2 * k} ${x0 + 30 * k},${g.base + 2 * k} ${x0 + 52 * k - i * 5 * k},${g.base + 66 * k} ${x0 + 14 * k - i * 5 * k},${g.base + 66 * k}" fill="${c}"/>`; }).join('')}</g>`;
  const doorY = g.base - 60 * k;
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${sky}<radialGradient id="t-pool"><stop offset="0" stop-color="#FFD590" stop-opacity=".9"/><stop offset=".6" stop-color="#E8891A" stop-opacity=".35"/><stop offset="1" stop-color="#E8891A" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#t-sky)"/>${stars(W, H, 70, 9, 0.62)}${cl}${moon}
    ${far}${hill}${path}${trees}
    ${doorGlow(g.cx, doorY, 230 * k, 0.5)}${pool}
    ${chapel(g.cx, g.base, g.h, { rose: 'shards', id: 'tt' })}
    ${lettering}
    <rect width="${W}" height="${H}" fill="url(#t-vig)"/>
    <radialGradient id="t-vig" cx="50%" cy="46%" r="75%"><stop offset=".6" stop-color="#030208" stop-opacity="0"/><stop offset="1" stop-color="#030208" stop-opacity=".55"/></radialGradient>
  </svg>`;
  const roseC = [g.cx, g.base - g.h + 108 * k];
  return {
    svg,
    light: {
      tint: '#C9D6FF', motes: { n: 40 }, rays: [], floor: { x: g.cx - 330 * k, y: g.base - 30 * k, w: 660 * k, h: (H - g.base) * 1.3 },
      windows: [{ rect: { x: roseC[0] - 56 * k, y: roseC[1] - 56 * k, w: 112 * k, h: 112 * k }, bloom: ['rgba(200,150,255,.5)', 'rgba(90,60,220,.2)'], panes: [] }, { rect: { x: g.cx - 40 * k, y: g.base - 120 * k, w: 80 * k, h: 120 * k }, bloom: ['rgba(255,180,90,.30)', 'rgba(255,120,40,.10)'], panes: [] }],
    },
    geom: g,
  };
}
