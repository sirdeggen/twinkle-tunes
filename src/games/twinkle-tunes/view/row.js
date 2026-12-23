// The row-like boards: a leaded row of cells (echo, rule, clue), beat columns, the height board with its
// hollow beads, the chord tower, and the melody-and-chords boards. All draw from `work`; none judges.
import { jewelEl } from './jewel.js';
import { createChips } from './chips.js';
import { creatureOf } from '../data/creatures.js';
import { CHORDS } from '../data/puzzles.js';

export const CHORD_NAMES = { I: 'Home', IV: 'Away', V: 'Almost' };
export const CHORD_GLASS = { I: 'ruby', IV: 'emerald', V: 'cobalt' };
export const CHORD_HEX = { I: '#C8203A', IV: '#1E9A5A', V: '#2457C9' };

const div = (cls, parent) => { const e = document.createElement('div'); e.className = cls; parent?.appendChild(e); return e; };
const pos = (e, x, y, w, h) => { e.style.left = `${x}px`; e.style.top = `${y}px`; if (w != null) e.style.width = `${w}px`; if (h != null) e.style.height = `${h}px`; return e; };

/** A chord cell/glass face: three stacked creature dots and the chord's word. */
export function chordFace(name, small = false) {
  const el = div(`chord-face ${small ? 'small' : ''}`);
  el.style.setProperty('--glow', CHORD_HEX[name]);
  el.dataset.chord = name;
  el.innerHTML = `<span class="cf-stack">${CHORDS[name].map((d) => `<i style="background:${creatureOf(d).hex}"></i>`).join('')}</span><span class="cf-word">${CHORD_NAMES[name]}</span>`;
  return el;
}

export function createRow(app, p, host, hooks) {
  const root = div('row', host);
  const kind = p.kind;
  const beats = !!p.beats;
  const mode = kind === 'chord' ? 'tower' : (kind === 'echo' && p.ghost) ? 'height' : beats ? 'beats' : kind === 'harmonise' ? 'harmonise' : kind === 'great' ? 'great' : 'cells';
  const chips = createChips(p);
  if (chips.count) root.appendChild(chips.el);
  const nSlots = mode === 'harmonise' ? 0 : mode === 'beats' ? p.beats : (p.target ? p.target.length : p.slots);
  const G = { fw: 0, fh: 0, cell: 80, slots: [], chordCells: [], melody: [] };
  const slotEls = []; const jewels = new Map(); let prev = [];
  const cursor = div('cursor', root);
  const ghosts = []; const beatDots = []; const chordCellEls = []; const chordJewels = [];
  const stage = div('row-stage', root);
  const state = { work: { notes: [], lens: [], chords: [] }, sel: null, solved: false, hintSlot: null };

  // ---- build the static parts --------------------------------------------------------------
  const make = () => {
    stage.innerHTML = ''; slotEls.length = 0; ghosts.length = 0; beatDots.length = 0; chordCellEls.length = 0;
    const count = mode === 'beats' ? p.beats : mode === 'harmonise' ? 0 : nSlots;
    for (let i = 0; i < count; i++) {
      const s = div(`slot ${mode}`, stage); s.dataset.i = String(i);
      s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', `Slot ${i + 1}`);
      div('seam', s);
      s.addEventListener('pointerdown', (e) => { e.stopPropagation(); hooks.onSlot?.(i, e); });
      slotEls.push(s);
      if (mode === 'beats') { const d = div('beat-dot', stage); beatDots.push(d); }
    }
    if (mode === 'height') for (let i = 0; i < nSlots; i++) ghosts.push(div('ghost-bead', stage));
    const cc = mode === 'harmonise' ? p.chordCount : mode === 'great' ? p.chordCount : 0;
    for (let k = 0; k < cc; k++) {
      const c = div('chord-cell', stage); c.dataset.k = String(k); c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', `Chord ${k + 1}`);
      c.addEventListener('pointerdown', (e) => { e.stopPropagation(); hooks.onChordCell?.(k, e); });
      chordCellEls.push(c);
    }
    if (mode === 'harmonise') {
      G.melody = p.melody.map((d, i) => { const j = jewelEl(d, 30); j.classList.add('mini'); if (i % 2 === 0) j.classList.add('first'); j.dataset.i = String(i); stage.appendChild(j); return j; });
    }
  };
  make();

  // ---- geometry ------------------------------------------------------------------------------
  function layout(fw, fh) {
    const u = app.frame.u; const phone = app.frame.mode === 'phone';
    G.fw = fw; G.fh = fh;
    root.style.width = `${fw}px`; root.style.height = `${fh}px`;
    // chips on top
    let top = 0;
    const compact = phone || app.stage.dataset.short === '1'; // the rules are a button and a list there
    const hideAt = phone ? 4 : 5; // on a phone five rules are a list behind a button; sideways, only the seven of the Great Song are
    chips.el.style.display = compact && chips.count > hideAt ? 'none' : '';
    if (chips.count && !(compact && chips.count > hideAt)) {
      chips.el.style.width = `${fw}px`;
      const chipH = chips.el.classList.contains('grid') ? 38 : (phone ? 40 : 44) * u;
      chips.el.style.setProperty('--chip-h', `${chipH}px`);
      top = chips.el.offsetHeight || 0;
      // estimate rows from text length when not yet measured
      if (!top) { const per = (d) => (d.text.length * 8.6 + 52) * u; let rows = 1; let x = 0; for (const d of chips.defs) { const w = per(d) + 8; if (x + w > fw) { rows++; x = 0; } x += w; } top = rows * (chipH + 6); }
      top += 8 * u;
    }
    const avail = fh - top;
    G.top = top;
    const gap = (phone ? 6 : 10) * u;
    if (mode === 'cells' || mode === 'great') {
      const groups = (p.id === 'p14' || p.id === 'p18') ? 2 : 1;
      const rows = phone && nSlots > 5 ? 2 : 1;
      const perRow = Math.ceil(nSlots / rows);
      const bigGap = groups > 1 ? 26 * u : 0;
      let cell = Math.min((nSlots <= 6 ? 96 : 76) * u, (fw - gap * (perRow - 1) - bigGap) / perRow);
      cell = Math.max(64 * (phone ? 1 : u), cell);
      const chordRow = mode === 'great' ? (rows > 1 ? Math.max(Math.min(cell * 0.7, 44 * u), phone ? 60 : 0) : cell * 0.86) : 0;
      const used = rows * cell + (rows - 1) * gap + (chordRow ? (chordRow + gap) * rows + (rows > 1 ? 0 : gap) : 0);
      let y0 = top + Math.max(0, (avail - used) / 2);
      G.cell = cell; G.slots = [];
      for (let r = 0; r < rows; r++) {
        const inRow = Math.min(perRow, nSlots - r * perRow);
        const rowW = inRow * cell + (inRow - 1) * gap + bigGap;
        let x = (fw - rowW) / 2;
        for (let c = 0; c < inRow; c++) {
          const i = r * perRow + c;
          if (groups > 1 && c === inRow / 2 && r === 0) x += bigGap;
          G.slots[i] = { x, y: y0 + r * (cell + gap + (rows > 1 && chordRow ? chordRow + gap : 0)), w: cell, h: cell }; x += cell + gap;
        }
      }
      if (mode === 'great') {
        G.chordCells = [];         for (let k = 0; k < p.chordCount; k++) { const a = G.slots[2 * k]; const b = G.slots[2 * k + 1]; G.chordCells[k] = { x: a.x + 3, y: rows > 1 ? a.y + cell + gap : y0 + rows * (cell + gap) + gap, w: (b.x + b.w) - a.x - 6, h: chordRow }; }
      }
    } else if (mode === 'beats') {
      const n = p.beats; const col = Math.min(96 * u, (fw - gap * (n - 1)) / n); const cell = Math.max(64 * (phone ? 1 : u), col);
      const perRow = n > 4 && phone ? 4 : n; const rows = Math.ceil(n / perRow);
      const rowW = perRow * cell + (perRow - 1) * gap; let y0 = top + Math.max(0, (avail - rows * (cell + 24 * u)) / 2);
      G.cell = cell; G.slots = [];
      for (let i = 0; i < n; i++) { const r = Math.floor(i / perRow); const c = i % perRow; G.slots[i] = { x: (fw - rowW) / 2 + c * (cell + gap), y: y0 + r * (cell + 24 * u), w: cell, h: cell }; }
    } else if (mode === 'height') {
      const n = nSlots; const col = Math.min(96 * u, (fw - gap * (n - 1)) / n); const rowsH = avail - 8 * u; const rowStep = Math.max(24 * u, (rowsH - col * 0.7) / 7);
      const rowW = n * col + (n - 1) * gap;
      G.cell = Math.min(col, 72 * u); G.slots = []; G.rowStep = rowStep; G.base = top + avail - 6 * u - G.cell;
      for (let i = 0; i < n; i++) G.slots[i] = { x: (fw - rowW) / 2 + i * (col + gap) + (col - G.cell) / 2, y: top, w: G.cell, h: G.cell, colX: (fw - rowW) / 2 + i * (col + gap), colW: col };
      G.rowW = rowW;
    } else if (mode === 'tower') {
      const cell = Math.min(80 * u, (avail - gap * 2) / 3); G.cell = cell; G.slots = [];
      const x = fw / 2 - cell / 2; const y0 = top + (avail - (3 * cell + 2 * gap)) / 2;
      for (let i = 0; i < 3; i++) G.slots[i] = { x, y: y0 + (2 - i) * (cell + gap), w: cell, h: cell };
    } else if (mode === 'harmonise') {
      const n = p.chordCount; const cw = Math.min(100 * u, (fw - gap * (n - 1)) / n); const mini = Math.min(34 * u, cw / 2 - 2);
      const cellH = Math.max(64 * (phone ? 1 : u), Math.min(86 * u, avail * 0.4));
      const used = mini + 18 * u + cellH; let y0 = top + Math.max(0, (avail - used) / 2);
      const rowW = n * cw + (n - 1) * gap; const x0 = (fw - rowW) / 2;
      G.cell = cw; G.chordCells = []; G.mini = mini;
      for (let k = 0; k < n; k++) G.chordCells[k] = { x: x0 + k * (cw + gap), y: y0 + mini + 18 * u, w: cw, h: cellH };
      G.melodyPos = p.melody.map((_, i) => { const k = Math.floor(i / 2); const side = i % 2; return { x: x0 + k * (cw + gap) + (cw - mini * 2 - 4) / 2 + side * (mini + 4), y: y0, w: mini, h: mini }; });
    }
    place();
  }

  function place() {
    slotEls.forEach((s, i) => { const q = G.slots[i]; if (q) pos(s, q.x, mode === 'height' ? q.y : q.y, q.w, mode === 'height' ? G.fh - q.y : q.h); });
    if (mode === 'height') slotEls.forEach((s, i) => { const q = G.slots[i]; pos(s, q.colX, G.top, q.colW, G.fh - G.top); s.style.setProperty('--col', '1'); });
    if (mode === 'beats') beatDots.forEach((d, i) => { const q = G.slots[i]; pos(d, q.x + q.w / 2 - 5, q.y + q.h + 6 * app.frame.u, 10, 10); });
    chordCellEls.forEach((c, k) => { const q = G.chordCells[k]; if (q) pos(c, q.x, q.y, q.w, q.h); });
    if (mode === 'harmonise') G.melody.forEach((j, i) => { const q = G.melodyPos[i]; pos(j, q.x, q.y, q.w, q.h); j.style.width = `${q.w}px`; j.style.height = `${q.h}px`; });
    if (mode === 'height') ghosts.forEach((g, i) => { const c = heightPos(i, p.target[i]); pos(g, c.x, c.y, c.w, c.h); });
    render(state, true);
  }

  const heightPos = (i, deg) => { const q = G.slots[i]; return { x: q.x, y: G.base - deg * G.rowStep, w: q.w, h: q.h }; };

  /** The rectangle (inside the row) where note i's jewel sits. */
  function jewelBox(i, len = 1) {
    if (mode === 'height') return heightPos(i, state.work.notes[i] ?? 0);
    const q = G.slots[i]; if (!q) return null;
    if (mode === 'beats' && len === 2) { const q2 = G.slots[i + 1]; if (q2 && q2.y === q.y) return { x: q.x, y: q.y, w: q2.x + q2.w - q.x, h: q.h }; }
    return q;
  }
  /** Slot index of each note in beats mode (a long note covers two columns). */
  function columnsOf(lens) { const cols = []; let c = 0; for (const l of lens) { cols.push(c); c += l; } return cols; }

  function render(st, instant = false) {
    Object.assign(state, st);
    const w = state.work; const notes = w.notes || []; const lens = w.lens || [];
    const cols = beats ? columnsOf(lens.length === notes.length ? lens : notes.map(() => 1)) : notes.map((_, i) => i);
    // jewels
    const keep = new Set();
    notes.forEach((deg, i) => {
      const col = cols[i]; const len = beats ? (lens[i] || 1) : 1; keep.add(i);
      let j = jewels.get(i); const key = `${deg}-${len}`;
      const q = jewelBox(mode === 'height' ? i : col, len); if (!q) return;
      const size = Math.min(q.h, mode === 'beats' && len === 2 ? q.h : q.w) * (mode === 'height' ? 1 : 0.88);
      if (!j || j.dataset.key !== key) {
        const old = j; j?.remove();
        j = jewelEl(deg, size, mode === 'beats' && len === 2 ? { wide: q.w * 0.94 } : {}); j.dataset.key = key; j.dataset.slot = String(i);
        j.setAttribute('role', 'button'); j.setAttribute('aria-label', `${creatureOf(deg).name} in slot ${i + 1}`);
        j.addEventListener('pointerdown', (e) => { e.stopPropagation(); hooks.onJewel?.(i, e); });
        stage.appendChild(j); jewels.set(i, j);
        if (!old && !instant) flyIn(j, q, size);
      }
      const ex = (q.w - size) / 2; const ey = (q.h - size) / 2;
      j.style.width = `${size}px`; j.style.height = `${size}px`;
      j.style.left = `${q.x + ex}px`; j.style.top = `${q.y + ey}px`;
      if (mode === 'beats' && len === 2) { j.classList.add('long'); j.style.width = `${q.w * 0.94}px`; j.style.left = `${q.x + q.w * 0.03}px`; }
      else j.style.width = `${size}px`;
      j.classList.toggle('sel', state.sel === i);
      j.classList.toggle('right', !!(p.feedback === 'slot' && p.target && p.target[i] === deg && (!p.targetLens || p.targetLens[i] === len)));
    });
    for (const [i, j] of [...jewels]) if (!keep.has(i)) { j.remove(); jewels.delete(i); }
    prev = notes.slice();
    // seams: gold when a slot is right and the puzzle reveals per slot
    slotEls.forEach((s, i) => {
      const ni = beats ? cols.indexOf(i) : i;
      const right = p.feedback === 'slot' && p.target && ni >= 0 && notes[ni] === p.target[ni] && (!p.targetLens || (lens[ni] || 1) === p.targetLens[ni]);
      s.classList.toggle('ok', !!right);
      const covered = beats && cols.some((c, k) => (lens[k] || 1) === 2 && c + 1 === i);
      s.classList.toggle('covered', !!covered);
      s.classList.toggle('filled', beats ? cols.includes(i) || covered : i < notes.length);
    });
    // ghost beads: filled when a jewel lands on its height
    ghosts.forEach((g, i) => g.classList.toggle('hit', notes[i] === p.target[i]));
    // cursor
    const used = beats ? lens.reduce((a, b) => a + b, 0) : notes.length;
    const idx = state.sel != null && notes[state.sel] != null ? (beats ? cols[state.sel] : state.sel) : used;
    const q = G.slots[idx];
    if (q && !state.solved && (mode !== 'cells' || notes.length < nSlots || state.sel != null)) {
      cursor.style.display = '';
      if (mode === 'height') pos(cursor, q.colX, G.top, q.colW, G.fh - G.top); else pos(cursor, q.x - 4, q.y - 4, q.w + 8, q.h + 8);
    } else cursor.style.display = 'none';
    // chords
    chordCellEls.forEach((c, k) => {
      c.innerHTML = ''; const name = (w.chords || [])[k];
      c.classList.toggle('filled', !!name); c.classList.toggle('sel', state.sel === `c${k}`);
      if (name) c.appendChild(chordFace(name, true));
    });
    if (mode === 'harmonise' || mode === 'great') {
      const melody = mode === 'harmonise' ? p.melody : notes;
      const chs = w.chords || [];
      chordCellEls.forEach((c, k) => { const ok = chs[k] && melody[2 * k] !== undefined && (CHORDS[chs[k]] || []).includes(((melody[2 * k] % 7) + 7) % 7); c.classList.toggle('holds', !!ok && (mode !== 'harmonise' || chs.length === p.chordCount)); });
      if (mode === 'harmonise') G.melody.forEach((j, i) => { const k = Math.floor(i / 2); j.classList.toggle('shine', chs.length === p.chordCount && i % 2 === 0 && !!chs[k] && (CHORDS[chs[k]] || []).includes(((p.melody[i] % 7) + 7) % 7)); });
    }
    const full = mode === 'harmonise' ? (w.chords || []).length === p.chordCount : beats ? lens.reduce((a, b) => a + b, 0) === p.beats : notes.length === nSlots;
    chips.update(mode === 'harmonise' ? { chords: w.chords || [], notes: [] } : { ...w, lens: beats ? lens : notes.map(() => 1) }, full);
    // hint glow on a slot
    slotEls.forEach((s, i) => s.classList.toggle('hinted', state.hintSlot === i));
  }

  function flyIn(j, q, size) {
    const from = hooks.flyFrom?.(); if (!from) return;
    const r = root.getBoundingClientRect();
    const tx = q.x + (q.w - size) / 2 + r.left; const ty = q.y + (q.h - size) / 2 + r.top;
    try { j.animate([{ transform: `translate(${from.x - tx - (size - from.w) / 2}px, ${from.y - ty - (size - from.h) / 2}px) scale(${from.w / size})`, opacity: 0.8 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: 160, easing: 'ease-out' }); } catch { /* old engines */ }
  }

  const rel = (el) => { const r = root.getBoundingClientRect(); const q = el.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2, rx: q.left - r.left }; };

  return {
    el: root, kind: mode, layout, render, chips, rel,
    slotEl: (i) => slotEls[i], chordCellEl: (k) => chordCellEls[k],
    slotRect: (i) => { const el = slotEls[i]; if (!el) return null; const q = rel(el); if (mode === 'height') { const c = heightPos(i, 0); const r = root.getBoundingClientRect(); return { x: r.left + c.x, y: r.top + c.y, w: c.w, h: c.h }; } return q; },
    slotCount: () => (mode === 'beats' ? p.beats : nSlots),
    nearestSlot: (x, y, slop = 56) => {
      const r = root.getBoundingClientRect(); let best = -1; let bd = Infinity;
      G.slots.forEach((q, i) => { if (!q) return; const cx = r.left + q.x + q.w / 2; const cy = mode === 'height' ? r.top + G.top + (G.fh - G.top) / 2 : r.top + q.y + q.h / 2; const dx = Math.abs(x - cx) - q.w / 2; const dy = mode === 'height' ? 0 : Math.abs(y - cy) - q.h / 2; const d = Math.hypot(Math.max(0, dx), Math.max(0, dy)); if (d < bd) { bd = d; best = i; } });
      return bd <= slop * app.frame.u + 18 ? best : -1;
    },
    nearestChord: (x, y, slop = 56) => {
      const r = root.getBoundingClientRect(); let best = -1; let bd = Infinity;
      G.chordCells.forEach((q, k) => { const dx = Math.abs(x - (r.left + q.x + q.w / 2)) - q.w / 2; const dy = Math.abs(y - (r.top + q.y + q.h / 2)) - q.h / 2; const d = Math.hypot(Math.max(0, dx), Math.max(0, dy)); if (d < bd) { bd = d; best = k; } });
      return bd <= slop * app.frame.u + 18 ? best : -1;
    },
    pulse: (i) => { const j = jewels.get(i); if (!j) return; j.classList.remove('pulse'); void j.offsetWidth; j.classList.add('pulse'); },
    pulseChord: (k) => { const c = chordCellEls[k]; if (!c) return; c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); },
    geometry: () => G,
  };
}
