// The rose window she builds (section 5.1): a heart, six petals, twelve lights, a ring of her own songs and
// four corner quatrefoils for the friends who were visited. A lit pane is drawn from what she actually made.
import { PUZZLES, CHORDS } from '../data/puzzles.js';
import { CHAPTERS } from '../data/chapters.js';
import { CREATURES, creatureOf } from '../data/creatures.js';
import { LEAD, SHEEN, solder } from './glass.js';

const PI = Math.PI;
const P = (r, a) => [300 + r * Math.sin(a * PI / 180), 300 - r * Math.cos(a * PI / 180)];
const f1 = (n) => n.toFixed(1);
const pt = ([x, y]) => `${f1(x)} ${f1(y)}`;

function sector(r0, r1, a0, a1, gap = 3) {
  const da0 = (gap / r1) * 180 / PI; const da1 = (gap / r0) * 180 / PI;
  const ro0 = r0 + gap; const ro1 = r1 - gap;
  return `M${pt(P(ro1, a0 + da0))} A${ro1} ${ro1} 0 0 1 ${pt(P(ro1, a1 - da0))} L${pt(P(ro0, a1 - da1))} A${ro0} ${ro0} 0 0 0 ${pt(P(ro0, a0 + da1))} Z`;
}
function petal(r0, r1, a0, a1) {
  const mid = (a0 + a1) / 2;
  return `M${pt(P(r0 + 3, a0 + 4))} L${pt(P(r1 - 18, a0 + 4))} L${pt(P(r1 - 2, mid))} L${pt(P(r1 - 18, a1 - 4))} L${pt(P(r0 + 3, a1 - 4))} A${r0 + 3} ${r0 + 3} 0 0 0 ${pt(P(r0 + 3, a0 + 4))} Z`;
}
function quatrefoil(cx, cy, r) {
  return [0, 90, 180, 270].map((a) => { const x = cx + Math.sin(a * PI / 180) * r * 0.55; const y = cy - Math.cos(a * PI / 180) * r * 0.55; return `M${f1(x + r * 0.5)} ${f1(y)} A${r * 0.5} ${r * 0.5} 0 1 1 ${f1(x - r * 0.5)} ${f1(y)} A${r * 0.5} ${r * 0.5} 0 1 1 ${f1(x + r * 0.5)} ${f1(y)} Z`; }).join(' ');
}

const puzzleOf = (id) => PUZZLES.find((p) => p.id === id);
const CHORD_ROOT = { I: 0, IV: 3, V: 4 };

/** What a pane looks like for an answer: the colours and the tune. */
export function paneInfo(pid, ans) {
  const p = puzzleOf(pid);
  if (!ans) return null;
  let notes = ans.notes || [];
  if (p.kind === 'order') notes = (ans.order || []).flatMap((i) => p.shards[i]);
  if (p.kind === 'harmonise') notes = p.melody;
  const lens = ans.lens && ans.lens.length === notes.length ? ans.lens : notes.map(() => 1);
  let colors;
  if (p.kind === 'sort') colors = [creatureOf(Math.max(...notes)).glass];
  else if (p.kind === 'chord') colors = [...new Set(notes.map((d) => creatureOf(d).glass))];
  else if (p.kind === 'harmonise') colors = ['ruby', 'emerald', 'cobalt'];
  else if (p.kind === 'great') colors = (ans.chords || []).map((c) => creatureOf(CHORD_ROOT[c] ?? 0).glass);
  else colors = [creatureOf(notes[notes.length - 1] ?? 0).glass];
  return { notes, lens, colors, kind: p.kind };
}

/** Where each pane sits: id, kind, polar box. */
export function panes() {
  const out = [];
  for (const ch of CHAPTERS) {
    const base = (ch.n - 1) * 60;
    ch.puzzles.forEach((pid, i) => {
      if (i === 0) out.push({ id: pid, type: 'petal', a0: base, a1: base + 60, r0: 70, r1: 150 });
      else out.push({ id: pid, type: 'light', a0: base + (i - 1) * 30, a1: base + i * 30, r0: 152, r1: 250 });
    });
  }
  out.push({ id: 'heart', type: 'heart', a0: 0, a1: 360, r0: 0, r1: 68 });
  for (let k = 0; k < 16; k++) out.push({ id: `song${k}`, type: 'song', a0: k * 22.5, a1: (k + 1) * 22.5, r0: 254, r1: 292, k });
  return out;
}

function threadPath(info, pane) {
  const n = info.notes.length; if (!n) return '';
  const pad = 0.14; const a0 = pane.a0; const a1 = pane.a1; const r0 = pane.r0; const r1 = pane.r1;
  const total = info.lens.reduce((a, b) => a + b, 0) || n;
  let acc = 0; const pts = [];
  info.notes.forEach((d, i) => {
    const l = info.lens[i] || 1; const t = (acc + l / 2) / total; acc += l;
    const ang = a0 + (a1 - a0) * (pad + t * (1 - 2 * pad));
    const rad = r0 + (r1 - r0) * (0.2 + (d / 7) * 0.6);
    pts.push(P(rad, ang));
  });
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${pt(q)}`).join(' ');
  const wide = info.lens.some((l) => l === 2);
  return `<path d="${d}" fill="none" stroke="#FFF6D8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${wide ? '' : ''}<path d="${d}" fill="none" stroke="#FFF6D8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/>`;
}

/** The glass colour each unlit pane answers to in free play: the eight friends' colours, round the window. */
export const DREAM_GLASS = CREATURES.map((c) => c.glass);

let uid = 0;
/**
 * The window as SVG text. `size` is the pixel width. `flare` is a pane id to show brighter,
 * `dim` dims everything else, `frame` adds the stone frame and corner quatrefoils.
 */
export function roseSvg(save, { size = 600, flare = null, frame = true, id = `rw${uid++}`, glow = true, only = null, dream = false } = {}) {
  const all = panes(save);
  const dreams = [];
  const lit = []; const dark = []; const lead = []; const threads = []; const solders = []; const hits = []; const flares = [];
  const colorOf = (g) => `url(#g-${g})`;
  const ringStone = '#2A2740';
  let pi = -1;
  for (const pn of all) {
    pi += 1;
    let ans = null; let info = null;
    if (pn.type === 'song') { const s = save.songs?.[pn.k]; if (s) { ans = s; info = paneInfo('p09', { notes: s.notes, lens: s.lens }); } }
    else if (pn.id === 'heart') { if (save.heart) { ans = save.heart; info = paneInfo('p18', save.heart); } }
    else if (save.done?.[pn.id]) { ans = save.done[pn.id]; info = paneInfo(pn.id, ans); }
    const d = pn.type === 'heart' ? `M${pt(P(65, 0))} A65 65 0 1 1 ${pt(P(65, 359.9))} Z` : pn.type === 'petal' ? petal(pn.r0, pn.r1, pn.a0, pn.a1) : sector(pn.r0, pn.r1, pn.a0, pn.a1, pn.type === 'song' ? 2.5 : 3);
    hits.push(`<path d="${d}" data-pane="${pn.id}" fill="transparent" style="pointer-events:all"/>`);
    if (only && only !== pn.id && !(only === 'songs' && pn.type === 'song')) { dark.push(`<path d="${d}" fill="url(#smoke)"/>`); lead.push(`<path d="${d}"/>`); continue; }
    if (!info) {
      dark.push(`<path d="${d}" fill="url(#smoke)"/>`);
      // free play: unlit glass still remembers its colour, and glows when the friend of that colour sings
      if (dream) dreams.push(`<path d="${d}" class="dream" data-glass="${DREAM_GLASS[pi % 8]}" fill="url(#g-${DREAM_GLASS[pi % 8]})"/>`);
    }
    else {
      const [c0] = info.colors; const flared = flare === pn.id;
      if (info.colors.length > 1 && pn.type !== 'song') {
        // several colours: wedges of the pane's own angle
        const ids = `${id}-${pn.id}`;
        lit.push(`<clipPath id="${ids}"><path d="${d}"/></clipPath><g clip-path="url(#${ids})">${info.colors.map((g, k) => { const n = info.colors.length; const aa0 = pn.a0 + (pn.a1 - pn.a0) * (k / n); const aa1 = pn.a0 + (pn.a1 - pn.a0) * ((k + 1) / n); return pn.type === 'heart' ? `<path d="M300 300 L${pt(P(80, k * 90))} A80 80 0 0 1 ${pt(P(80, (k + 1) * 90))} Z" fill="${colorOf(g)}"/>` : `<path d="${sector(pn.r0 - 6, pn.r1 + 6, aa0, aa1, 0)}" fill="${colorOf(g)}"/>`; }).join('')}</g>`);
      } else lit.push(`<path d="${d}" fill="${colorOf(c0 || 'amber')}"/>`);
      lit.push(`<path d="${d}" fill="url(#hot)" opacity="${flared ? 0.55 : 0.5}"/><path d="${d}" fill="none" stroke="#FFE9A0" stroke-width="2" stroke-linejoin="round" opacity=".85"/>`);
      if (flared) flares.push(`<path d="${d}" fill="none" stroke="#FFF0B0" stroke-width="7" stroke-linejoin="round" filter="url(#blur6)" opacity=".95"/><path d="${d}" fill="none" stroke="#FFF8D8" stroke-width="3" stroke-linejoin="round"/>`);
      threads.push(threadPath(info, pn));
    }
    lead.push(`<path d="${d}"/>`);
    if (pn.type !== 'song' && pn.type !== 'heart') { const q = P(pn.r1 - 3, pn.a0); solders.push(solder(q[0], q[1], 5.5)); }
  }
  // corner quatrefoils: the friends who were visited
  const corner = [[44, 44], [556, 44], [556, 556], [44, 556]];
  const quat = [2, 3, 4, 5].map((c, i) => {
    const ch = CHAPTERS[c - 1]; const mended = save.mended?.[`c${c}`]; const first = save.choices?.[`c${c}`];
    const waited = first ? (first === ch.pair.loud ? ch.pair.soft : ch.pair.loud) : null;
    const g = mended && waited ? CREATURES.find((x) => x.id === waited).glass : null;
    return `<path d="${quatrefoil(corner[i][0], corner[i][1], 24)}" fill="${g ? colorOf(g) : '#14132A'}" stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"/>`;
  }).join('');
  // the window is set into a deep stone arch: bevelled ashlar, voussoir joints, a shadowed reveal
  const house = 'M-14 616 V64 L300 -44 L614 64 V616 Z';
  const joints = Array.from({ length: 28 }, (_, k) => { const a = k * 360 / 28; const q0 = P(304, a); const q1 = P(392, a); return `M${pt(q0)} L${pt(q1)}`; }).join(' ');
  const frameSvg = frame ? `<clipPath id="${id}-h"><path d="${house}"/></clipPath>
    <path d="${house}" fill="url(#archStone)"/>
    <g clip-path="url(#${id}-h)"><path d="${joints}" stroke="#12102A" stroke-width="3.4" opacity=".55" fill="none"/><path d="${joints}" stroke="#B4B0DC" stroke-width="1.2" opacity=".28" fill="none" transform="translate(1.6 1.6)"/><circle cx="300" cy="300" r="372" fill="none" stroke="#12102A" stroke-width="3" opacity=".5"/></g>
    <path d="${house}" fill="none" stroke="#B8B4E0" stroke-width="3" opacity=".35" transform="translate(-2 -2)"/><path d="${house}" fill="none" stroke="${LEAD}" stroke-width="8"/>${quat}
    <circle cx="300" cy="300" r="324" fill="none" stroke="#06050E" stroke-width="30" opacity=".6"/><circle cx="300" cy="300" r="314" fill="none" stroke="#06050E" stroke-width="2" />
    <circle cx="300" cy="300" r="300" fill="${ringStone}" stroke="${LEAD}" stroke-width="10"/>` : `<circle cx="300" cy="300" r="300" fill="${ringStone}" stroke="${LEAD}" stroke-width="10"/>`;
  const vb = frame ? '-10 -36 620 656' : '0 0 600 600';
  const [vw, vh] = frame ? [620, 656] : [600, 600];
  return `<svg class="rose" width="${size}" height="${size * vh / vw}" viewBox="${vb}" aria-hidden="true" overflow="visible">
    ${frameSvg}
    <g filter="url(#glassDark)">${dark.join('')}</g>
    <g filter="url(#glass)">${lit.join('')}</g>
    ${dreams.length ? `<g filter="url(#glass)" class="dreams">${dreams.join('')}</g>` : ''}
    ${threads.join('')}
    <g fill="none" stroke="${LEAD}" stroke-width="6" stroke-linejoin="round">${lead.join('')}</g>
    <g fill="none" stroke="${SHEEN}" stroke-width="1.4" opacity=".5" transform="translate(-1.4 -1.4)">${lead.join('')}</g>
    <g stroke="${LEAD}" stroke-width="5" fill="none"><circle cx="300" cy="300" r="68"/><circle cx="300" cy="300" r="151"/><circle cx="300" cy="300" r="252"/></g>
    ${solders.join('')}
    ${frame ? '<circle cx="300" cy="300" r="298" fill="url(#reveal)" pointer-events="none"/>' : ''}
    ${flares.join('')}
    <g class="hits">${hits.join('')}</g>
  </svg>`;
}

/** Lit panes for the light canvas: polygons in the window's own box (u across, v up), with glass colours. */
export function roseLightPanes(save) {
  const out = [];
  for (const pn of panes(save)) {
    const ans = pn.type === 'song' ? save.songs?.[pn.k] : pn.id === 'heart' ? save.heart : save.done?.[pn.id];
    if (!ans) continue;
    const info = paneInfo(pn.type === 'song' ? 'p09' : pn.id === 'heart' ? 'p18' : pn.id, ans); if (!info) continue;
    const mid = (pn.a0 + pn.a1) / 2; const rm = (pn.r0 + pn.r1) / 2; const q = pn.type === 'heart' ? [300, 300] : P(rm, mid);
    const hw = Math.max(12, (pn.r1 - pn.r0) * 0.4);
    const u = q[0] / 600; const v = 1 - q[1] / 600; const s = hw / 600;
    const hex = CREATURES.find((c) => c.glass === info.colors[0])?.hex || '#E8891A';
    out.push({ poly: [[u - s, v - s], [u + s, v - s], [u + s, v + s], [u - s, v + s]], color: hex, alpha: 0.3 });
  }
  return out;
}

export { CHORDS };
