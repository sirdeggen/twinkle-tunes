// The seven opening pictures, each one drawn in a central safe square so both screen shapes share it.
import { rng } from '../../view/glass.js';
import { chapel, miniRose } from './chapel.js';
import * as porchP from './porch.js';
import { hills, stars, clouds, rain, shards, SHARD_SHAPES } from './shared.js';
import { creatureOf } from '../../data/creatures.js';

const glint = (x, y, r, o = 1) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="#fff" opacity="${o}"/>`;

/** Where Audrey and Pip stand on each page (fractions of W and H, and height as a fraction of H). */
export function actors(page, f) {
  const land = f.mode === 'land';
  switch (page) {
    case 3: if (f.mode === 'phone') return { girl: { state: 'walking', x: 0.24, y: 0.64, h: 0.24 }, pip: { state: 'idle', x: 0.48, y: 0.46, h: 0.07 } }; // the words box is taller here: her feet stay above it
      return { girl: { state: 'walking', x: land ? 0.2 : 0.22, y: land ? 0.845 : 0.74, h: land ? 0.36 : 0.26 }, pip: { state: 'idle', x: land ? 0.31 : 0.36, y: land ? 0.56 : 0.5, h: land ? 0.1 : 0.07 } };
    case 4: return { girl: { state: 'listening', x: land ? 0.24 : 0.3, y: land ? 0.96 : 0.74, h: land ? 0.74 : 0.5 } };
    case 5: return { pip: { state: 'listening', x: land ? 0.5 : 0.5, y: land ? 0.74 : 0.6, h: 0.13 } };
    case 6: return { girl: { state: 'sitting', x: land ? 0.3 : 0.3, y: land ? 0.9 : 0.74, h: land ? 0.52 : 0.4 }, pip: { state: 'listening', x: land ? 0.58 : 0.6, y: land ? 0.82 : 0.68, h: 0.17 } };
    default: return {};
  }
}

export function paint(app, { page = 0 } = {}) {
  if (page >= 5) {
    const out = porchP.paint(app, { variant: 'Wake', progress: 0 });
    const f2 = app.frame; const gl = page === 5 ? glint(f2.W * 0.5, f2.H * 0.74 - 70 * f2.u, 16 * f2.u) : glint(f2.W * 0.64, f2.H * 0.8 - 46 * f2.u, 12 * f2.u, 0.8);
    out.svg = out.svg.replace('</svg>', `${gl}</svg>`);
    return out;
  }
  const f = app.frame; const { W, H } = f; const u = f.u;
  const mn = Math.min(W, H); const cx = W / 2;
  const r = rng(100 + page);
  const night = page <= 2;
  const skyTop = night ? (page === 0 ? '#120A2A' : '#0B0A14') : '#7C8CC4'; const skyMid = night ? (page === 0 ? '#3A1A6A' : '#1B1444') : '#E4A9A0'; const skyLow = night ? '#2B1B5A' : '#FBD6A0';
  const gradients = `<linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>
  <radialGradient id="s-vig" cx="50%" cy="46%" r="75%"><stop offset=".55" stop-color="#030208" stop-opacity="0"/><stop offset="1" stop-color="#030208" stop-opacity=".55"/></radialGradient>`;
  let art = ''; const light = { tint: night ? '#C9D6FF' : '#FFE2B0', motes: { n: 30 }, rays: [], windows: [] };
  const base = H * (f.mode === 'land' ? 0.78 : 0.66);
  const ground = (c1, c2) => `<path d="M-20 ${H} L-20 ${base} C${W * 0.25} ${base - 30 * u} ${W * 0.5} ${base + 10 * u} ${W + 20} ${base - 20 * u} V${H} Z" fill="url(#s-g)"/><linearGradient id="s-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  if (page === 0) { // storm
    const h = mn * 0.55; const bx = cx; const by = base;
    const bolt = (x0, y0) => { let d = `M${x0} ${y0}`; let x = x0; let y = y0; for (let i = 0; i < 7; i++) { x += (r() - 0.45) * 60 * u; y += 70 * u; d += ` L${x} ${y}`; } return d; };
    const b1 = bolt(W * 0.28, 0); const b2 = bolt(W * 0.76, H * 0.02);
    art = `${stars(W, H, 20, 3, 0.3)}${clouds([{ x: W * 0.3, y: H * 0.12, w: W * 0.4, h: 70 * u, color: '#2A1A5A', o: 0.95 }, { x: W * 0.72, y: H * 0.16, w: W * 0.34, h: 60 * u, color: '#3A2478', o: 0.9 }, { x: W * 0.5, y: H * 0.26, w: W * 0.5, h: 50 * u, color: '#1A0E40', o: 0.9 }])}
      <path d="${b1}" stroke="#D8C8FF" stroke-width="${7 * u}" fill="none" stroke-linejoin="round" filter="url(#blur6)" opacity=".8"/><path d="${b1}" stroke="#fff" stroke-width="${3 * u}" fill="none" stroke-linejoin="round"/>
      <path d="${b2}" stroke="#C9A0FF" stroke-width="${6 * u}" fill="none" stroke-linejoin="round" filter="url(#blur6)" opacity=".7"/><path d="${b2}" stroke="#fff" stroke-width="${2.4 * u}" fill="none" stroke-linejoin="round"/>
      ${hills(W, [{ y: base - 60 * u, amp: 20 * u, color: '#1A1240', seed: 5, trees: 10 }], H)}${ground('#241C4E', '#0A0916')}
      ${chapel(bx, by, h, { rose: 'broken', id: 'st0', lit: '#7A70B8' })}
      ${rain(0, 0, W, H, 70, 4)}`;
    light.tint = '#D8C8FF';
    light.windows.push({ rect: { x: W * 0.1, y: 0, w: W * 0.8, h: H * 0.4 }, bloom: ['rgba(190,150,255,.22)', 'rgba(90,50,200,.08)'], panes: [] });
  } else if (page === 1 || page === 2) { // the window whole and singing, then in pieces
    const R = mn * (f.mode === 'land' ? 0.34 : 0.4); const y = H * (f.mode === 'land' ? 0.4 : 0.34);
    const whole = page === 1;
    let beams = ''; let ribbons = '';
    if (whole) for (let i = 0; i < 8; i++) { const c = creatureOf(i); const x0 = cx + (i - 3.5) * R * 0.18; const x1 = cx + (i - 3.5) * R * 0.55; beams += `<polygon points="${x0 - 8 * u},${y + R * 0.9} ${x0 + 8 * u},${y + R * 0.9} ${x1 + 40 * u},${H} ${x1 - 40 * u},${H}" fill="${c.hex}" opacity=".2"/>`; ribbons += `<path d="M${x0} ${y + R * 0.95} C${x0 + 60 * u * (i % 2 ? 1 : -1)} ${y + R * 1.3} ${x1} ${y + R * 1.7} ${x1} ${y + R * 2.1}" stroke="${c.hex}" stroke-width="${4 * u}" fill="none" stroke-linecap="round" filter="url(#blur2)" opacity=".8"/>`; }
    art = `${stars(W, H, 24, 4, 0.5)}<rect x="0" y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#14122A"/>
      <circle cx="${cx}" cy="${y}" r="${R * 1.1}" fill="#2A2750" stroke="#07060C" stroke-width="${10 * u}"/>
      ${whole ? beams : ''}
      <g transform="translate(${cx - 300 * (R / 300)} ${y - 300 * (R / 300)}) scale(${R / 56 / 5.4})"></g>
      ${miniRose(cx, y, R, { all: whole, broken: !whole, holes: whole ? [] : [1, 4, 6, 9, 12, 15], id: 'sr' })}
      ${whole ? ribbons : shards(Array.from({ length: 10 }, (_, i) => ({ x: cx + (i - 5) * R * 0.3 + r() * 30, y: H * 0.8 + r() * H * 0.15, k: (0.9 + r()) * u * 1.4, pts: SHARD_SHAPES[i % 4], glass: ['ruby', 'dull', 'cobalt', 'clear', 'amber', 'dull', 'emerald'][i % 7] })))}
      ${whole ? '' : `<rect width="${W}" height="${H}" fill="#3A3A58" opacity=".28"/>`}`;
    light.windows.push({ rect: { x: cx - R, y: y - R, w: R * 2, h: R * 2 }, bloom: whole ? ['rgba(255,190,120,.34)', 'rgba(140,80,220,.14)'] : ['rgba(120,120,160,.12)', 'rgba(60,60,100,.05)'], panes: [] });
  } else if (page === 3) { // climbing the hill in the morning: the sun comes up behind the chapel, a village sleeps in the valley, the path leads up
    const land = f.mode === 'land';
    const chX = W * (land ? 0.74 : 0.66); const chBase = base - 70 * u; const chH = mn * (land ? 0.3 : 0.36);
    const sunX = chX - W * 0.05; const sunY = base - 92 * u;
    const r3 = rng(103);
    const houses = Array.from({ length: 9 }, (_, i) => { const x = W * (0.05 + i * 0.105 + r3() * 0.03); const y = base - 38 * u + r3() * 10 * u; const w = (26 + r3() * 18) * u; const h = (16 + r3() * 10) * u; const lit = r3() < 0.55; return `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#4A3C78" stroke="#1C1838" stroke-width="${2 * u}"/><polygon points="${x - 3 * u},${y - h} ${x + w / 2},${y - h - 13 * u} ${x + w + 3 * u},${y - h}" fill="#5E4C8E" stroke="#1C1838" stroke-width="${2 * u}"/>${lit ? `<rect x="${x + w * 0.35}" y="${y - h * 0.7}" width="${w * 0.22}" height="${h * 0.38}" fill="#FFC870"/>` : ''}</g>`; }).join('');
    const blades = Array.from({ length: 70 }, () => { const x = r3() * W; const y = H - r3() * 70 * u; const hh = (14 + r3() * 26) * u; return `M${x.toFixed(1)} ${y.toFixed(1)} q${((r3() - 0.5) * 10 * u).toFixed(1)} ${(-hh * 0.6).toFixed(1)} ${((r3() - 0.3) * 14 * u).toFixed(1)} ${(-hh).toFixed(1)}`; }).join(' ');
    const names = ['#C8203A', '#E8891A', '#F2C21E', '#7B3FC4', '#C23A8E', '#EDE6D0'];
    const flowers = Array.from({ length: 16 }, (_, i) => { const x = W * (0.02 + r3() * 0.96); const y = H - (10 + r3() * 90) * u; const c = names[i % names.length]; return `<g><path d="M${x} ${y} v${14 * u}" stroke="#1C1838" stroke-width="${2 * u}"/><circle cx="${x}" cy="${y}" r="${(3.4 + r3() * 2.2) * u}" fill="${c}" stroke="#1C1838" stroke-width="${1.6 * u}"/></g>`; }).join('');
    const posts = Array.from({ length: 6 }, (_, i) => { const t = 0.12 + i * 0.12; const px = W * (0.1 + t * 0.64 + 0.07); const py = base + (1 - t) * 60 * u - 4 * u + (i % 2) * 0; return `<path d="M${px} ${py} v${-26 * u}" stroke="#2A2250" stroke-width="${5 * u}" stroke-linecap="round"/><path d="M${px - 3 * u} ${py - 22 * u} h${6 * u}" stroke="#8A78AE" stroke-width="${1.6 * u}"/>`; }).join('');
    art = `<radialGradient id="s-sun" cx="${sunX}" cy="${sunY}" r="${mn * 1.0}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF4D8" stop-opacity=".98"/><stop offset=".12" stop-color="#FFD59A" stop-opacity=".7"/><stop offset=".45" stop-color="#F29A7A" stop-opacity=".26"/><stop offset="1" stop-color="#F29A7A" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#s-sun)"/>
      <circle cx="${sunX}" cy="${sunY}" r="${34 * u}" fill="#FFF8E4"/>
      ${clouds([{ x: W * 0.22, y: H * 0.14, w: 260 * u, h: 22 * u, color: '#F0B8B0', o: 0.85 }, { x: W * 0.5, y: H * 0.27, w: 300 * u, h: 22 * u, color: '#FFE0C0', o: 0.75 }, { x: W * 0.84, y: H * 0.16, w: 190 * u, h: 18 * u, color: '#F4C0B0', o: 0.7 }, { x: W * 0.14, y: H * 0.34, w: 200 * u, h: 16 * u, color: '#C8A0C8', o: 0.6 }])}
      ${hills(W, [{ y: base - 118 * u, amp: 20 * u, color: '#A892C0', seed: 6, trees: 6 }, { y: base - 66 * u, amp: 14 * u, color: '#7E6AA8', seed: 7, trees: 8 }], H)}
      <linearGradient id="s-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBD6A0" stop-opacity="0"/><stop offset=".5" stop-color="#FBD6A0" stop-opacity=".26"/><stop offset="1" stop-color="#FBD6A0" stop-opacity="0"/></linearGradient><rect x="0" y="${base - 120 * u}" width="${W}" height="${110 * u}" fill="url(#s-mist)"/>
      ${houses}
      ${chapel(chX, chBase, chH, { rose: 'broken', id: 'st3', lit: '#B0A8E0', dark: '#3A3668' })}
      ${hills(W, [{ y: base - 28 * u, amp: 14 * u, color: '#5A4A90', seed: 9, trees: 12 }], H)}
      ${ground('#4A4078', '#1C1838')}
      <path d="M${W * 0.1} ${H} C${W * 0.2} ${base + 40 * u} ${W * 0.5} ${base - 10 * u} ${chX - 10 * u} ${chBase + 10 * u}" stroke="#E8C9A0" stroke-width="${46 * u}" fill="none" stroke-linecap="round" opacity=".55"/>
      <path d="M${W * 0.1} ${H} C${W * 0.2} ${base + 40 * u} ${W * 0.5} ${base - 10 * u} ${chX - 10 * u} ${chBase + 10 * u}" stroke="#FFF0D0" stroke-width="${10 * u}" fill="none" stroke-linecap="round" opacity=".25" transform="translate(${-8 * u} ${-6 * u})"/>
      ${posts}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${W * (0.28 + i * 0.07)} ${H * (0.12 + (i % 3) * 0.05)} q${8 * u} ${-8 * u} ${16 * u} 0 q${8 * u} ${-8 * u} ${16 * u} 0" stroke="#3A2E5A" stroke-width="${2.4 * u}" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="${blades}" stroke="#14102E" stroke-width="${3 * u}" fill="none" stroke-linecap="round"/>${flowers}`;
    light.windows.push({ rect: { x: sunX - 140 * u, y: sunY - 140 * u, w: 280 * u, h: 280 * u }, bloom: ['rgba(255,210,150,.4)', 'rgba(255,150,120,.12)'], panes: [] });
    light.rays = [-0.62, -0.28, 0.06, 0.4].map((t, i) => ({ x0: sunX, y0: sunY, w0: 30 * u, w1: 120 * u, len: H * 0.85, tilt: Math.PI + t, ph: i * 1.7, color: 'rgba(255,222,170,.14)' }));
  } else if (page === 4) { // close: listening
    art = `<radialGradient id="s-w" cx="${W * 0.7}" cy="${H * 0.3}" r="${mn * 0.8}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE6B8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE6B8" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#s-w)"/>
      ${clouds([{ x: W * 0.62, y: H * 0.18, w: 260 * u, h: 26 * u, color: '#F4C0B0', o: 0.7 }])}
      ${hills(W, [{ y: base - 90 * u, amp: 18 * u, color: '#8A78AE', seed: 8, trees: 7 }, { y: base - 30 * u, amp: 16 * u, color: '#5A4A88', seed: 9, trees: 10 }], H)}${ground('#3E3470', '#1C1838')}
      ${chapel(W * (f.mode === 'land' ? 0.74 : 0.68), base - 30 * u, mn * 0.34, { rose: 'broken', id: 'st4', lit: '#9A92D0', dark: '#3A3668' })}`;
    light.windows.push({ rect: { x: W * 0.5, y: 0, w: W * 0.5, h: H * 0.6 }, bloom: ['rgba(255,220,170,.3)', 'rgba(255,160,120,.1)'], panes: [] });
  } else if (false) { // (the porch painter draws pages 5 and 6)
    const fy = H * (f.mode === 'land' ? 0.58 : 0.5);
    art = `<rect width="${W}" height="${H}" fill="#1E1B3A"/><rect y="${fy - H * 0.3}" width="${W}" height="${H * 0.3}" fill="#2C2850"/>
      <radialGradient id="s-d" cx="${W * 0.2}" cy="${H * 0.3}" r="${mn * 0.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F6C9A0" stop-opacity=".55"/><stop offset="1" stop-color="#F6C9A0" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#s-d)"/>
      <rect y="${fy}" width="${W}" height="${H - fy}" fill="url(#s-fl)"/><linearGradient id="s-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3566"/><stop offset="1" stop-color="#14122A"/></linearGradient>
      ${Array.from({ length: 6 }, (_, i) => `<path d="M-10 ${fy + i * (H - fy) / 5} H${W + 10}" stroke="#07060C" stroke-width="3" opacity=".7"/>`).join('')}
      ${shards(Array.from({ length: 16 }, (_, i) => ({ x: W * (0.05 + r() * 0.9), y: fy + 20 * u + r() * (H - fy - 40 * u), k: (0.9 + r() * 1.2) * u * 1.6, pts: SHARD_SHAPES[i % 4], glass: ['ruby', 'amber', 'topaz', 'emerald', 'cobalt', 'violet', 'rose', 'moon'][i % 8] })))}
      ${page === 5 ? glint(W * 0.5, H * 0.7, 14 * u) : ''}`;
    light.tint = '#F6C9A0';
  }
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${gradients}</defs><rect width="${W}" height="${H}" fill="url(#s-sky)"/>${art}<rect width="${W}" height="${H}" fill="url(#s-vig)"/></svg>`;
  light.floor = null;
  return { svg, light };
}
