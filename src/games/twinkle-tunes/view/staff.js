// The Staff board of Chapter 4: five lead lines, heads at their places. `read` boards show dark target heads and a
// slot under each column; `write` boards show only columns. The beads rise to their own height.
import { creatureOf } from '../data/creatures.js';
import { LINES, rowY, needsLedger, parchment } from '../logic/staff.js';
import { jewelEl } from './jewel.js';
import { LEAD } from './glass.js';

const CLEF = 'M30 118 C14 116 8 96 20 84 C32 72 48 66 48 46 C48 26 34 14 28 28 C23 41 36 58 42 82 C47 104 44 120 30 122 C18 124 12 112 20 104 C25 99 34 102 31 109';

export function createStaff(app, p, host, hooks, { columns = null, freeplay = false, compact = false } = {}) {
  const read = p?.kind === 'read';
  const n = columns ?? p.target.length;
  const root = document.createElement('div'); root.className = 'staff'; host.appendChild(root);
  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg'); svg.setAttribute('class', 'staff-svg'); svg.setAttribute('aria-hidden', 'true'); root.appendChild(svg);
  const layer = document.createElement('div'); layer.className = 'staff-layer'; root.appendChild(layer);
  const G = { fw: 0, fh: 0 };
  let beads = []; let slots = []; let state = { work: { notes: [] }, sel: null, solved: false, reveal: false };
  const colEls = [];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'col'; c.dataset.i = String(i); c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', `Column ${i + 1}`);
    c.addEventListener('pointerdown', (e) => { e.stopPropagation(); hooks.onColumn?.(i, e); });
    layer.appendChild(c); colEls.push(c);
    if (read) { const s = document.createElement('div'); s.className = 'slot read'; s.dataset.i = String(i); s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', `Slot ${i + 1}`); s.addEventListener('pointerdown', (e) => { e.stopPropagation(); hooks.onSlot?.(i, e); }); const seam = document.createElement('div'); seam.className = 'seam'; s.appendChild(seam); layer.appendChild(s); slots.push(s); }
  }
  const cursor = document.createElement('div'); cursor.className = 'cursor'; layer.appendChild(cursor);

  function geo() {
    const u = app.frame.u; const fw = G.fw; const fh = G.fh;
    const step = Math.min((read || compact ? 18 : 24) * u, (fh - (read ? 116 * u : compact ? 26 * u : 40 * u)) / 11.5); // writing has no slot row, so its staff may grow to fill the board
    const left = Math.min(76 * u, fw * 0.12); const cw = (fw - left - 12 * u) / n;
    const baseY = (read ? fh - 110 * u : compact ? fh - 14 * u : fh - 26 * u) - 4 * u;
    return { u, step, left, cw, baseY };
  }
  function layout(fw, fh) {
    G.fw = fw; G.fh = fh; root.style.width = `${fw}px`; root.style.height = `${fh}px`;
    svg.setAttribute('width', fw); svg.setAttribute('height', fh); svg.setAttribute('viewBox', `0 0 ${fw} ${fh}`);
    draw(); render(state);
  }
  const headBox = (g, i, d) => { const x = g.left + i * g.cw + g.cw / 2; return { x, y: rowY(d, g.baseY, g.step) }; };

  function draw() {
    const g = geo(); const { step } = g;
    const y2 = rowY(2, g.baseY, step); const y10 = rowY(10, g.baseY, step);
    // the parchment reaches below Do, whose head sits two steps under the bottom line, so no head is ever cut by its edge
    const parchH = parchment({ baseY: g.baseY, step, u: g.u, fh: G.fh }).height;
    let s = `<defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#F4ECD8"/><stop offset="1" stop-color="#F4ECD8" stop-opacity=".7"/></linearGradient></defs>`;
    // glow behind the lines
    s += `<rect x="4" y="${y10 - 22 * g.u}" width="${G.fw - 8}" height="${parchH}" rx="10" fill="#EADFC0" opacity=".95"/><rect x="4" y="${y10 - 22 * g.u}" width="${G.fw - 8}" height="${parchH}" rx="10" fill="#FFF6D8" opacity=".35" style="mix-blend-mode:soft-light"/><rect x="4" y="${y10 - 22 * g.u}" width="${G.fw - 8}" height="${parchH}" rx="10" fill="none" stroke="${LEAD}" stroke-width="4" opacity=".8"/>`;
    for (const d of LINES) { const y = rowY(d, g.baseY, step); s += `<path d="M${g.left - 14} ${y} H${G.fw - 8}" stroke="${LEAD}" stroke-width="9" stroke-linecap="round"/><path d="M${g.left - 14} ${y} H${G.fw - 8}" stroke="#E2BD5F" stroke-width="1.5" stroke-linecap="round" transform="translate(0 -2.2)" opacity=".9"/>`; }
    // ledger stub for Do, drawn under column 0 only when a head sits there (see render)
    const cx = 8 + (g.left - 20) / 2; const ch = Math.min(130, (y2 - y10) * 1.5) / 1;
    const sc = ch / 130; const ty = y10 - 18 * sc * 0;
    s += `<g class="clef" transform="translate(${cx - 24 * sc} ${ty - 14 * sc}) scale(${sc})"><path d="${CLEF}" fill="none" stroke="${LEAD}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="clef-line" pathLength="1" d="${CLEF}" fill="none" stroke="#E2BD5F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    svg.innerHTML = s;
    root.classList.toggle('reveal', !!state.reveal);
    colEls.forEach((c, i) => { const x = g.left + i * g.cw; Object.assign(c.style, { left: `${x}px`, top: '0px', width: `${g.cw}px`, height: `${G.fh}px` }); });
    slots.forEach((e, i) => { const sz = Math.max(Math.min(g.cw - 3, 76 * g.u), 64); Object.assign(e.style, { left: `${g.left + i * g.cw + (g.cw - sz) / 2}px`, top: `${G.fh - sz - 6 * g.u}px`, width: `${sz}px`, height: `${sz}px` }); });
    G.g = g;
  }

  function render(st) {
    state = { ...state, ...st };
    const g = G.g || geo(); if (!G.g) G.g = g;
    for (const b of beads) b.remove(); beads = [];
    const notes = state.work.notes || [];
    const headW = Math.min(g.cw * 0.7, 40 * g.u); const headH = headW * 0.72;
    // target heads (read) and the beads she made
    if (read) p.target.forEach((d, i) => {
      const q = headBox(g, i, d); const filled = notes[i] === d && p.feedback === 'slot';
      const h = document.createElement('div'); h.className = `head target ${filled ? 'filled' : ''}`; Object.assign(h.style, { left: `${q.x - headW / 2}px`, top: `${q.y - headH / 2}px`, width: `${headW}px`, height: `${headH}px` }); layer.appendChild(h); beads.push(h);
      if (needsLedger(d)) beads.push(ledger(g, q.x, q.y, headW));
    });
    const lensNow = state.work.lens || [];
    notes.forEach((d, i) => {
      const q = headBox(g, i, d); const c = creatureOf(d); const long = lensNow[i] === 2;
      const h = document.createElement('div'); h.className = `head bead ${state.sel === i ? 'sel' : ''} ${read && p.target[i] === d ? 'right' : ''}`;
      h.style.setProperty('--glow', c.hex); h.style.background = `radial-gradient(circle at 38% 32%, #fff8, transparent 40%), ${c.hex}`;
      Object.assign(h.style, { left: `${q.x - headW / 2}px`, top: `${q.y - headH / 2}px`, width: `${long ? headW * 1.5 : headW}px`, height: `${headH}px` });
      if (long) h.classList.add('long');
      h.innerHTML = `<span class="letter">${state.letters ? c.letter : ''}</span>`;
      layer.appendChild(h); beads.push(h);
      if (needsLedger(d)) beads.push(ledger(g, q.x, q.y, headW));
    });
    // jewels in the read slots
    if (read) slots.forEach((s, i) => { s.innerHTML = '<div class="seam"></div>'; if (notes[i] !== undefined) { const j = jewelEl(notes[i], s.clientWidth * 0.9 || 60); j.style.position = 'absolute'; j.style.left = '5%'; j.style.top = '5%'; s.appendChild(j); } s.classList.toggle('ok', p.feedback === 'slot' && notes[i] === p.target[i]); });
    // cursor
    const idx = state.sel != null ? state.sel : notes.length;
    if (idx < n && !state.solved) { cursor.style.display = ''; if (read) { const s = slots[idx]; Object.assign(cursor.style, { left: `${s.offsetLeft - 4}px`, top: `${s.offsetTop - 4}px`, width: `${s.offsetWidth + 8}px`, height: `${s.offsetHeight + 8}px` }); } else Object.assign(cursor.style, { left: `${g.left + idx * g.cw + 4}px`, top: '4px', width: `${g.cw - 8}px`, height: `${G.fh - 8}px` }); } else cursor.style.display = 'none';
    colEls.forEach((c, i) => c.classList.toggle('filled', notes[i] !== undefined));
    root.classList.toggle('reveal', !!state.reveal);
  }
  function ledger(g, x, y, w) { const l = document.createElement('div'); l.className = 'ledger'; Object.assign(l.style, { left: `${x - w * 0.85}px`, top: `${y - 2}px`, width: `${w * 1.7}px` }); layer.appendChild(l); return l; }

  /** Animate the reveal: the clef draws itself and the lines glow. */
  function reveal() { root.classList.remove('revealing'); void root.offsetWidth; root.classList.add('revealing'); }

  return {
    el: root, kind: 'staff', layout, render, reveal,
    slotEl: (i) => slots[i], colEl: (i) => colEls[i],
    slotRect: (i) => { const e = read ? slots[i] : colEls[i]; if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; },
    nearestSlot(x, y) { let best = -1; let bd = Infinity; (read ? slots : colEls).forEach((e, i) => { const q = e.getBoundingClientRect(); const d = Math.hypot(Math.max(0, Math.abs(x - (q.left + q.width / 2)) - q.width / 2), read ? Math.max(0, Math.abs(y - (q.top + q.height / 2)) - q.height / 2) : 0); if (d < bd) { bd = d; best = i; } }); return bd <= 74 ? best : -1; },
    slotCount: () => n,
    pulse(i) { const q = beads.filter((b) => b.classList.contains('bead'))[i]; if (q) { q.classList.remove('pulse'); void q.offsetWidth; q.classList.add('pulse'); } },
  };
}
