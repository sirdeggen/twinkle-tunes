// One puzzle: the place, the Board, the Choir, Audrey and Pip, the four controls and the judging.
import { baseScene, press } from './base.js';
import { tile, primary } from '../view/hud.js';
import { boardFrame } from '../view/frame.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { createSteps } from '../view/steps.js';
import { createRow } from '../view/row.js';
import { createStaff } from '../view/staff.js';
import { createShards } from '../view/shards.js';
import { createChoir } from '../view/choir.js';
import { createTray } from '../view/chords.js';
import { createChips } from '../view/chips.js';
import { roseSvg } from '../view/rose.js';
import { PUZZLES } from '../data/puzzles.js';
import { CAROLS } from '../data/carols.js';
import { chapterOf } from '../data/chapters.js';
import { creatureOf } from '../data/creatures.js';
import { check } from '../logic/check.js';
import { anySolution } from '../logic/solve.js';
import { cleanWork, emptyWork } from '../logic/save.js';
import { createLadder, nextRung, resetLadder, createIdle } from '../logic/hints.js';
import { schedule, scheduleLength } from '../logic/music.js';
import { afterPuzzle, INTRO } from '../logic/flow.js';

export const puzzleById = (id) => PUZZLES.find((p) => p.id === id) || null;
const ROW_KINDS = ['echo', 'rule', 'clue', 'chord', 'harmonise', 'great'];
const UNIQUE = ['clue', 'chord'];

export function enter(app, { id, replay = false, intro = null, fresh = true } = {}) {
  const p = puzzleById(id);
  const ch = chapterOf(p.chapter);
  const phoneNow = app.frame.mode === 'phone';
  const variant = p.kind === 'sort' ? 'Steps' : p.kind === 'order' ? 'Shards' : p.id === 'p18' ? 'Tall'
    : phoneNow && p.beats ? 'Beats' : phoneNow && (p.tray || []).length > 0 && p.tray.length <= 4 && !(p.rules || []).length ? 'Low' : null;
  const s = baseScene(app, { place: ch.place, name: 'puzzle', variant, title: ch.title, progress: (p.n - 1) / 3 });
  const ui = { sel: null, solved: false, tries: 0, rung: createLadder(), idle: createIdle(performance.now()), paneOpen: false, history: [], log: [], mode: 'short', hintSlot: null, introTimers: [], flyFrom: null, resting: false };
  let work = replay ? cleanWork(p, app.save.replay?.work) : cleanWork(p, app.save.work);
  if (!replay && app.save.puzzle !== p.id) work = emptyWork();
  if (!replay) app.commit({ scene: 'puzzle', puzzle: p.id, chapter: p.chapter, work: { ...work } });
  s.pid = p.id; s.p = p;
  app.sound.setRoom(p.chapter); s.ambientLevel = p.chapter === 1 ? Math.max(0.05, 1 - (p.n - 1) * 0.45) : 1;
  const awake = new Set(app.save.awake);
  const isRow = ROW_KINDS.includes(p.kind);
  const beats = !!p.beats;
  const slotTotal = p.kind === 'sort' ? p.start.length : p.kind === 'order' ? p.shards.length : p.kind === 'harmonise' ? p.chordCount : p.target ? p.target.length : p.slots || 0;
  const hasChoir = !['sort', 'order', 'harmonise'].includes(p.kind);
  const hasTray = p.kind === 'harmonise' || p.kind === 'great';
  const wantsLetters = p.chapter >= 4;

  // ---- the line ----------------------------------------------------------------------------
  const ask = document.createElement('button'); ask.className = 'ask'; ask.type = 'button';
  ask.setAttribute('aria-label', 'Hear the line again');
  ask.innerHTML = `<span class="ask-ico"><svg viewBox="0 0 84 84" width="40" height="40" aria-hidden="true" fill="none" stroke="#4A3A2A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 34 h10 l14 -12 v38 l-14 -12 h-10 Z"/><path d="M52 32 q8 10 0 20 M60 24 q14 18 0 36"/></svg>Hear</span><span class="ask-text" aria-live="polite"></span>`;
  const askText = ask.querySelector('.ask-text');
  s.hud.appendChild(ask);
  press(ask, () => app.repeat());
  const sayAsk = () => app.say(`${p.id}.ask`, askText);

  // ---- the board ---------------------------------------------------------------------------
  const board = document.createElement('div'); board.className = `board kind-${p.kind}`;
  s.content.appendChild(board);
  const frameHost = document.createElement('div'); frameHost.className = 'board-frame'; board.appendChild(frameHost);
  const fieldHost = document.createElement('div'); fieldHost.className = 'board-field'; board.appendChild(fieldHost);

  const hooks = {
    flyFrom: () => { const f = ui.flyFrom; ui.flyFrom = null; return f; },
    onSing: (deg) => { app.sound.note(deg, { dur: 0.7 }); touch(); },
    onSelect: (i) => { ui.sel = i; refresh(); },
    onSwap: (i, j) => swap(i, j),
    onSlot: (i) => { touch(); selectSlot(i); },
    onChordCell: (k) => { touch(); selectChord(k); },
    onJewel: (i, e) => jewelDown(i, e),
    onColumn: (i) => { touch(); columnTap(i); },
    onPress: (k) => shardPress(k),
    onTap: (k) => shardTap(k),
    onDrop: (k, x, y) => shardDrop(k, x, y),
  };
  const view = p.kind === 'sort' ? createSteps(app, p, fieldHost, hooks)
    : p.kind === 'order' ? createShards(app, p, fieldHost, hooks)
      : (p.kind === 'read' || p.kind === 'write') ? createStaff(app, p, fieldHost, hooks)
        : createRow(app, p, fieldHost, hooks);

  // ---- the choir, the tray, the stones, the arrows ------------------------------------------
  const choir = hasChoir ? createChoir(app, p.tray, {
    onPress: (deg, el) => choirPress(deg, el), onTap: (deg, el) => choirTap(deg, el),
    onDrop: (deg, x, y, el) => choirDrop(deg, x, y, el),
  }, { awake: p.id === 'p02' || p.chapter === 1 ? awake : null }) : null;
  if (choir) { s.content.appendChild(choir.el); choir.letters(wantsLetters); }
  const tray = hasTray ? createTray(app, p.choices, { onPress: (name) => { app.sound.chord(name, { dur: 0.9 }); touch(); }, onTap: (name) => chordTap(name), onDrop: (name, x, y) => chordDrop(name, x, y) }) : null;
  if (tray) s.content.appendChild(tray.el);
  const stones = {};
  if (beats) {
    for (const [k, label, icon] of [['short', 'Short', 'short'], ['long', 'Long', 'long']]) { const b = tile({ id: k, label, icon, size: 84, outside: true, toggle: true }); s.hud.appendChild(b); stones[k] = b; press(b, () => setMode(k)); }
  }
  // on a phone, a puzzle with many rules shows a Rules button which opens the chips as a list
  const compactNow = app.frame.mode === 'phone' || app.stage.dataset.short === '1';
  const rulesBtn = compactNow && (view.chips?.count || 0) > (app.frame.mode === 'phone' ? 4 : 5) ? tile({ id: 'rules', label: 'Rules', icon: 'rules', size: 84, outside: true }) : null;
  if (rulesBtn) { s.hud.appendChild(rulesBtn); press(rulesBtn, () => openRules()); }
  function openRules() {
    const el = document.createElement('div'); el.className = 'modal rules';
    const panel = document.createElement('div'); panel.className = 'rules-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Rules');
    const list = createChips(p); panel.appendChild(list.el); list.update(work, isFull());
    const close = tile({ id: 'close', label: 'Close', icon: 'close', size: 84, outside: true }); press(close, () => { el.remove(); app.overlay = null; app.overlayRelayout = null; }, { repeat: false });
    el.append(panel, close); app.overlayEl.appendChild(el); app.overlay = 'rules';
    const lay = () => { const u = app.frame.u; Object.assign(panel.style, { left: '12px', right: '12px', top: `${90 * u}px` }); Object.assign(close.style, { left: `${(app.W - 84 * u) / 2}px`, bottom: `${30 * u}px`, width: `${84 * u}px`, height: `${106 * u}px` }); };
    lay(); app.overlayRelayout = lay;
  }
  const arrows = {};
  if (p.kind === 'write') {
    for (const [k, label] of [['up', 'Up'], ['down', 'Down']]) { const b = tile({ id: k, label, icon: k, size: 84, outside: true }); s.hud.appendChild(b); arrows[k] = b; press(b, () => nudge(k === 'up' ? 1 : -1)); }
  }

  // ---- controls -----------------------------------------------------------------------------
  const controls = {};
  for (const [key, label, icon] of [['lamp', 'Listen', 'lamp'], ['sing', 'Sing it', 'sing'], ['undo', 'Undo', 'undo'], ['hint', 'Hint', 'hint']]) {
    const b = tile({ id: key, label, icon, size: 84, outside: true }); s.hud.appendChild(b); controls[key] = b;
  }
  press(controls.lamp, () => lamp());
  press(controls.sing, () => singBack());
  press(controls.undo, () => undo());
  press(controls.hint, () => hint());

  // ---- characters --------------------------------------------------------------------------
  const girl = girlEl('listening'); s.content.appendChild(girl);
  const pip = pipEl('idle'); s.content.appendChild(pip);
  const setGirl = (state, ms = 0) => { girl.dataset.state = state; if (ms) app.after(ms, () => { if (girl.dataset.state === state) girl.dataset.state = 'idle'; }); };
  const setPip = (state, ms = 0) => { pip.dataset.state = state; if (ms) app.after(ms, () => { if (pip.dataset.state === state) pip.dataset.state = 'idle'; }); };

  const sizes = () => ({ fw: fieldHost.clientWidth, fh: fieldHost.clientHeight });
  function layoutScene() {
    app.at(ask, 'ask');
    const br = app.rect('board'); app.at(board, br);
    const u = app.frame.u; const phone = app.frame.mode === 'phone';
    const fr = boardFrame(br.w, br.h, { t: (phone ? 20 : 30) * u, u, peak: phone ? 14 : 22, palette: ch.place });
    frameHost.innerHTML = fr.svg;
    Object.assign(fieldHost.style, { left: `${fr.field.x}px`, top: `${fr.field.y}px`, width: `${fr.field.w}px`, height: `${fr.field.h}px` });
    for (const k of Object.keys(controls)) app.at(controls[k], k);
    const mode = app.frame.mode;
    const sr = app.rect('stones');
    const place2 = (obj, names) => { names.forEach((n, i) => { const b = obj[n]; if (!b || !sr) return; const w = 84 * u; app.at(b, { x: sr.x + (mode === 'phone' ? 0 : 0) + i * (w + 16 * u), y: sr.y, w, h: 106 * u }); }); };
    if (beats) place2(stones, ['short', 'long']);
    const compact = mode === 'phone' || app.stage.dataset.short === '1';
    if (rulesBtn) rulesBtn.style.display = compact ? '' : 'none';
    if (rulesBtn && mode !== 'phone' && compact) app.at(rulesBtn, sr && !beats ? { x: sr.x, y: sr.y, w: 84 * u, h: 106 * u } : app.ref(40, 396, 84, 106));
    else if (rulesBtn && sr && beats) app.at(rulesBtn, { x: sr.x + (beats ? 2 : 0) * (84 * u + 16 * u), y: sr.y, w: 84 * u, h: 106 * u });
    else if (rulesBtn && !choir) app.at(rulesBtn, app.ref(12, 548, 84, 106));
    if (p.kind === 'write') place2(arrows, ['up', 'down']);
    if (choir) {
      const cr = app.rect('choir');
      choir.layout(cr, { single: beats, reserve: rulesBtn && mode === 'phone' ? 1 : 0 });
      const rr = choir.reservedRect?.();
      if (rulesBtn && rr && mode === 'phone') app.at(rulesBtn, { x: rr.x + (rr.w - 84 * u) / 2, y: rr.y + (rr.h - 106 * u) / 2 - 4 * u, w: 84 * u, h: 106 * u });
    }
    if (tray) {
      let tr = app.rect('chordTray');
      if (!tr && mode === 'phone') tr = app.ref(12, p.id === 'p18' ? 724 : 548, 366, p.id === 'p18' ? 66 : 120);
      if (!choir && app.rect('choir')) tr = app.rect('choir');
      tray.layout(tr);
    }
    const ar = app.rect('audrey');
    girl.style.display = pip.style.display = (mode === 'phone' && hasTray) ? 'none' : '';
    const gh = ar.h; const gw = gh * 0.62;
    Object.assign(girl.style, { left: `${ar.x + 24 * u}px`, top: `${ar.y}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; const k = gh / 200;
    Object.assign(pip.style, { left: `${ar.x + 24 * u + 14 * k - ps * 0.5}px`, top: `${ar.y + 126 * k - ps * 0.9}px`, width: `${ps}px`, height: `${ps * 0.96}px`, zIndex: 3 });
    const { fw, fh } = sizes();
    view.layout(fw, fh);
    refresh();
    if (ui.paneOpen) layoutPane();
  }
  s.onLayout = layoutScene;
  // the board's glass throws coloured light on the floor
  function boardLight() {
    const br = app.rect('board'); if (!br || !s.painted) return;
    const idx = s.painted.light.windows.length;
    s.boardWindow = idx;
    const spec = s.painted.light;
    const panes = [];
    const notes = work.notes || [];
    notes.forEach((d, i) => { const c = creatureOf(d); const n = Math.max(slotTotal, 1); panes.push({ poly: [[(i + 0.15) / n, 0.2], [(i + 0.85) / n, 0.2], [(i + 0.85) / n, 0.8], [(i + 0.15) / n, 0.8]], color: c.hex, alpha: 0.28 }); });
    (work.chords || []).forEach((c, i) => { const n = Math.max(p.chordCount || 4, 1); panes.push({ poly: [[(i + 0.2) / n, 0.1], [(i + 0.8) / n, 0.1], [(i + 0.8) / n, 0.4], [(i + 0.2) / n, 0.4]], color: { I: '#C8203A', IV: '#1E9A5A', V: '#2457C9' }[c] || '#E8891A', alpha: 0.24 }); });
    if (spec.windows.length === idx) spec.windows.push({ rect: br, bloom: ['rgba(255,196,120,.16)', 'rgba(140,80,230,.10)'], panes });
    else { spec.windows[idx].rect = br; spec.windows[idx].panes = panes; }
    s.light.setPanes(idx, panes);
  }

  // ---- state -------------------------------------------------------------------------------
  const touch = () => ui.idle.touch(performance.now());
  const used = () => (beats ? (work.lens || []).reduce((a, b) => a + b, 0) : (work.notes || []).length);
  function isFull() {
    switch (p.kind) {
      case 'order': return (work.order || []).length === p.shards.length;
      case 'harmonise': return (work.chords || []).length === p.chordCount;
      case 'great': return (work.notes || []).length === p.slots && (work.chords || []).length === p.chordCount;
      case 'sort': return false;
      default: return beats ? used() === p.beats : (work.notes || []).length === slotTotal;
    }
  }
  function viewState() {
    return { work, sel: ui.sel, solved: ui.solved, hintSlot: ui.hintSlot, letters: wantsLetters };
  }
  function refresh() {
    view.render(viewState());
    if (stones.short) { stones.short.classList.toggle('on', ui.mode === 'short'); stones.long.classList.toggle('on', ui.mode === 'long'); stones.short.setAttribute('aria-pressed', String(ui.mode === 'short')); stones.long.setAttribute('aria-pressed', String(ui.mode === 'long')); }
    if (choir && UNIQUE.includes(p.kind)) for (const deg of p.tray) choir.creature(deg)?.classList.toggle('used', (work.notes || []).includes(deg));
    try { boardLight(); } catch { /* the light is only decoration; it must never stop the judging */ }
  }
  function persist() { if (replay) app.commit({ replay: { puzzle: p.id, work: { ...work } } }); else app.commit({ work: { ...work } }); }
  function changed() { resetLadder(ui.rung); ui.hintSlot = null; persist(); if (p.kind !== 'sort' && isFull()) app.after(60, judge); refresh(); touch(); }

  // ---- sorting (steps) ----------------------------------------------------------------------
  function swap(i, j) {
    if (ui.solved) return;
    const notes = work.notes.length ? [...work.notes] : [...p.start];
    [notes[i], notes[j]] = [notes[j], notes[i]];
    ui.history.push([i, j]); work = { ...work, notes }; ui.sel = null; resetLadder(ui.rung);
    app.sound.tink('place'); persist(); refresh(); touch();
    if (check(p, work)) success();
  }

  // ---- placing --------------------------------------------------------------------------------
  function placeNote(deg, { slot = null, fromEl = null } = {}) {
    if (ui.solved || p.kind === 'sort' || p.kind === 'order') return false;
    if (fromEl) { const q = fromEl.getBoundingClientRect(); ui.flyFrom = { x: q.left, y: q.top, w: q.width, h: q.height }; }
    const notes = [...(work.notes || [])]; const lens = [...(work.lens || [])];
    if (UNIQUE.includes(p.kind) && notes.includes(deg) && !(ui.sel !== null && notes[ui.sel] === deg)) { choir?.hop(deg); return false; }
    const len = beats ? (ui.mode === 'long' ? 2 : 1) : 1;
    let at = slot ?? (ui.sel !== null && ui.sel < notes.length ? ui.sel : notes.length);
    if (typeof ui.sel === 'string') at = notes.length;
    if (p.kind === 'write' || p.kind === 'read') { if (at > notes.length) at = notes.length; }
    if (at < notes.length) {
      if (beats) { const total = used() - (lens[at] || 1) + len; if (total > p.beats) { shake(stones[ui.mode]); return false; } lens[at] = len; }
      notes[at] = deg;
    } else {
      const cap = p.kind === 'great' ? p.slots : slotTotal;
      if (beats) { if (used() + len > p.beats) { shake(stones[ui.mode]); return false; } } else if (notes.length >= cap) { choir?.hop(deg); return false; }
      notes.push(deg); if (beats) lens.push(len); ui.log.push('n');
    }
    work = { ...work, notes, lens: beats ? lens : [] }; ui.sel = null;
    app.sound.tink('place'); changed();
    return true;
  }
  function placeChord(name, { slot = null } = {}) {
    if (ui.solved) return false;
    const chords = [...(work.chords || [])];
    const at = slot ?? (typeof ui.sel === 'string' ? Number(ui.sel.slice(1)) : chords.length);
    if (at < chords.length) chords[at] = name; else if (chords.length < p.chordCount) { chords.push(name); ui.log.push('c'); } else return false;
    work = { ...work, chords }; ui.sel = null; tray.glow(name);
    app.sound.tink('place'); changed(); return true;
  }
  function choirPress(deg, el) {
    hooks.onSing(deg);
    if (!awake.has(deg) && (p.chapter === 1)) wakeNow(deg);
    choir.sing(deg, 600); choir.tag(deg, true); app.after(900, () => choir.tag(deg, false));
    const c = creatureOf(deg); s.light.flash(c.hex, el.getBoundingClientRect().left + 40, el.getBoundingClientRect().top);
  }
  function choirTap(deg, el) {
    if (ui.solved) return;
    cancelIntro();
    if (p.kind === 'write') { writeSet(deg); return; }
    placeNote(deg, { fromEl: el });
  }
  function choirDrop(deg, x, y, el) {
    if (ui.solved) return;
    cancelIntro();
    const slot = view.nearestSlot?.(x, y);
    if (slot === undefined || slot < 0) { choir.hop(deg); return; }
    if (p.kind === 'write') { writeSet(deg, slot); return; }
    const notes = work.notes || [];
    if (beats) { placeNote(deg, { fromEl: el }); return; }
    // the board fills from the left: a drop beyond the next empty place is not taken, the friend hops back
    if (slot > notes.length && p.kind !== 'sort') { choir.hop(deg); view.pulseCursor?.(); return; }
    placeNote(deg, { slot, fromEl: el });
  }
  function chordTap(name) { cancelIntro(); placeChord(name); }
  function chordDrop(name, x, y) { const k = view.nearestChord?.(x, y); if (k >= 0) { if (k > (work.chords || []).length) { view.pulseCursor?.(); return; } placeChord(name, { slot: k }); } else placeChord(name); }
  function selectSlot(i) {
    if (ui.solved) return;
    const n = (work.notes || []).length;
    if (beats) { const cols = []; let c = 0; for (const l of work.lens || []) { cols.push(c); c += l; } const k = cols.findIndex((c0, kk) => i >= c0 && i < c0 + (work.lens[kk] || 1)); ui.sel = k >= 0 ? k : null; } else ui.sel = i < n ? (ui.sel === i ? null : i) : null;
    refresh();
    if (ui.sel !== null && work.notes[ui.sel] !== undefined) app.sound.note(work.notes[ui.sel], { dur: 0.5 });
  }
  function selectChord(k) { ui.sel = k < (work.chords || []).length ? (ui.sel === `c${k}` ? null : `c${k}`) : null; refresh(); const c = (work.chords || [])[k]; if (c) app.sound.chord(c, { dur: 0.8 }); }
  function setMode(m) { ui.mode = m; app.sound.tink('ui'); refresh(); }
  function jewelDown(i, e) {
    touch(); if (ui.solved) return;
    const deg = work.notes[i]; app.sound.note(deg, { dur: 0.5 });
    const origin = { x: e.clientX, y: e.clientY }; let moved = false;
    const boardRect = board.getBoundingClientRect();
    const move = (ev) => { if (Math.hypot(ev.clientX - origin.x, ev.clientY - origin.y) > 12) moved = true; };
    const up = (ev) => {
      window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true);
      const out = ev.clientX < boardRect.left - 10 || ev.clientX > boardRect.right + 10 || ev.clientY < boardRect.top - 10 || ev.clientY > boardRect.bottom + 10;
      if (moved && out) { takeAway(i); return; }
      if (beats) flipLen(i); else { ui.sel = ui.sel === i ? null : i; refresh(); }
    };
    window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  }
  function takeAway(i) {
    const notes = [...work.notes]; const lens = [...(work.lens || [])]; notes.splice(i, 1); if (beats) lens.splice(i, 1);
    work = { ...work, notes, lens }; ui.sel = null; app.sound.tink('undo'); changed();
  }
  function flipLen(i) {
    const lens = [...work.lens]; const nl = lens[i] === 2 ? 1 : 2; if (used() - lens[i] + nl > p.beats) { shake(stones.long); return; }
    lens[i] = nl; work = { ...work, lens }; app.sound.note(work.notes[i], { dur: nl * 0.6 }); changed();
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  // ---- the staff -------------------------------------------------------------------------------
  function columnTap(i) {
    if (ui.solved) return; cancelIntro();
    const n = (work.notes || []).length;
    if (p.kind === 'write') {
      if (i < n) { ui.sel = ui.sel === i ? null : i; refresh(); app.sound.note(work.notes[i], { dur: 0.5 }); }
      else if (i === n) { work = { ...work, notes: [...work.notes, 0] }; ui.sel = i; app.sound.note(0, { dur: 0.5 }); ui.log.push('n'); changed(); }
    } else if (i < n) { ui.sel = ui.sel === i ? null : i; refresh(); }
  }
  function writeSet(deg, col = null) {
    const n = (work.notes || []).length; const at = col != null ? Math.min(col, n) : (ui.sel !== null && ui.sel < n ? ui.sel : n);
    if (at >= p.target.length) return;
    const notes = [...work.notes]; if (at < n) notes[at] = deg; else { notes.push(deg); ui.log.push('n'); }
    work = { ...work, notes }; ui.sel = at; changed();
  }
  function nudge(dir) {
    if (ui.solved || ui.sel === null || typeof ui.sel !== 'number') { const n = (work.notes || []).length; if (n) ui.sel = n - 1; else return; }
    const notes = [...work.notes]; const v = Math.max(0, Math.min(7, notes[ui.sel] + dir));
    if (v === notes[ui.sel]) return; notes[ui.sel] = v; work = { ...work, notes }; app.sound.note(v, { dur: 0.5 }); changed();
  }

  // ---- shards ------------------------------------------------------------------------------------
  function shardPress(k) {
    touch(); const ph = p.shards[k]; const sch = schedule(ph, ph.map((_, i) => (i === ph.length - 1 ? 2 : 1)), 126);
    for (const e of sch) app.sound.note(e.note, { dur: e.dur, at: e.at });
  }
  function shardTap(k) {
    if (ui.solved) return; cancelIntro();
    const order = [...(work.order || [])];
    const at = order.indexOf(k);
    if (at >= 0) { order.splice(at, 1); ui.log = ui.log.slice(0, order.length); } else if (order.length < p.shards.length) { order.push(k); ui.log.push('s'); }
    work = { ...work, order }; app.sound.tink(at >= 0 ? 'undo' : 'place'); changed();
  }
  function shardDrop(k, x, y) {
    if (ui.solved) return; cancelIntro();
    const j = view.seamIndexAt(x, y); let order = [...(work.order || [])];
    order = order.filter((q) => q !== k);
    if (j < 0) { work = { ...work, order }; changed(); return; }
    order.splice(Math.min(j, order.length), 0, k);
    work = { ...work, order }; app.sound.tink('place'); changed();
  }

  // ---- undo ---------------------------------------------------------------------------------------
  function undo() {
    if (ui.solved) return;
    if (p.kind === 'sort') { const last = ui.history.pop(); if (!last) return; const notes = [...work.notes]; [notes[last[0]], notes[last[1]]] = [notes[last[1]], notes[last[0]]]; work = { ...work, notes }; app.sound.tink('undo'); persist(); refresh(); return; }
    const kind = ui.log.pop() || ((work.chords || []).length ? 'c' : (work.order || []).length ? 's' : 'n');
    if (kind === 'c' && (work.chords || []).length) work = { ...work, chords: work.chords.slice(0, -1) };
    else if (kind === 's' && (work.order || []).length) work = { ...work, order: work.order.slice(0, -1) };
    else if ((work.notes || []).length) work = { ...work, notes: work.notes.slice(0, -1), lens: beats ? (work.lens || []).slice(0, -1) : [] };
    else return;
    ui.sel = null; app.sound.tink('undo'); changed();
  }

  // ---- hearing -------------------------------------------------------------------------------------
  const CAROL = (id) => CAROLS.find((c) => c.id === id);
  /** The notes, beat lengths and tempo of an arrangement, and what to light as it plays. */
  function arrangement(w) {
    if (p.kind === 'order') {
      const notes = []; const lens = []; for (const k of w.order || []) { const ph = p.shards[k]; ph.forEach((d, i) => { notes.push(d); lens.push(i === ph.length - 1 ? 2 : 1); }); }
      return { notes, lens, bpm: 126, chords: [] };
    }
    if (p.kind === 'harmonise') {
      const joy = CAROL('joy'); const beatsList = [...joy.phrases[0].beats, ...joy.phrases[joy.phrases.length - 1].beats];
      return { notes: p.melody, lens: p.melody.map((_, i) => Math.max(0.5, beatsList[i] || 1)), bpm: 108, chords: w.chords || [], pair: true };
    }
    if (p.kind === 'chord') return { chordNotes: w.notes || [] };
    const notes = w.notes?.length ? w.notes : p.kind === 'sort' ? p.start : [];
    return { notes, lens: beats ? w.lens : notes.map(() => 1), bpm: 96, chords: w.chords || [], pair: p.kind === 'great' };
  }
  function playArr(w = work) {
    const a = arrangement(w);
    if (a.chordNotes) {
      const ns = a.chordNotes; ns.forEach((d) => app.sound.note(d, { dur: 1.2, vel: 0.6 }));
      [...ns].sort((x, y) => x - y).forEach((d, i) => app.sound.note(d, { dur: 0.5, at: 1.4 + i * 0.4 }));
      ns.forEach((d, i) => app.after(0, () => view.pulse?.(i)));
      return 2900;
    }
    const sch = schedule(a.notes, a.lens, a.bpm);
    for (const e of sch) {
      app.sound.note(e.note, { dur: e.dur, at: e.at });
      app.after(e.at * 1000, () => { if (p.kind === 'sort') view.hop(e.note); else if (p.kind === 'order') { /* shards pulse by phrase */ } else view.pulse?.(e.i); choir?.sing(e.note, e.dur * 1000); });
    }
    if (a.chords?.length) a.chords.forEach((c, k) => { const t = a.pair ? sch[Math.min(2 * k, sch.length - 1)]?.at || 0 : k * 2; app.sound.chord(c, { dur: 1.0, at: t, soft: true }); app.after(t * 1000, () => view.pulseChord?.(k)); });
    return scheduleLength(sch) * 1000;
  }
  function targetPlay() {
    if (!p.target) return 0;
    const sch = schedule(p.target, p.targetLens || p.target.map(() => 1), 96);
    for (const e of sch) { app.sound.note(e.note, { dur: e.dur, at: e.at }); app.after(e.at * 1000, () => choir?.sing(e.note, e.dur * 1000)); }
    if (beats && view.rel) { const total = (p.targetLens || []).reduce((a, b) => a + b, 0) || p.beats; for (let b = 0; b < total; b++) app.after(b * 625, () => { app.sound.tink('tick'); const d = view.el.querySelectorAll('.beat-dot')[b]; if (d) { d.classList.add('lit'); app.after(300, () => d.classList.remove('lit')); } }); }
    return scheduleLength(sch) * 1000;
  }
  const hearsTarget = () => !!p.target && p.id !== 'p12' && p.kind !== 'read' || p.id === 'p11';
  function lamp() {
    cancelIntro(); setGirl('listening', 1800); sayAsk(); touch();
    if (hearsTarget()) { const ms = targetPlay(); setPip('listening', ms + 300); }
  }
  function singBack() { cancelIntro(); touch(); if (p.kind === 'sort') playArr({ notes: work.notes.length ? work.notes : p.start }); else playArr(); }

  // ---- judging -----------------------------------------------------------------------------------
  function judge() {
    if (ui.solved || ui.resting) return;
    if (check(p, work)) { success(); return; }
    ui.tries += 1;
    const ms = playArr(); setPip('thinking', ms + 600); setGirl('thinking', ms + 600);
    if (ui.tries >= 2) controls.hint.classList.add('pulse');
  }
  function success() {
    if (ui.solved) return;
    ui.solved = true; cancelIntro(); controls.hint.classList.remove('pulse');
    const answer = p.kind === 'sort' ? { notes: [...(work.notes.length ? work.notes : p.start)] } : { notes: [...(work.notes || [])], lens: [...(work.lens || [])], chords: [...(work.chords || [])], order: [...(work.order || [])] };
    refresh(); view.render?.({ ...viewState(), solved: true });
    setGirl('glad', 1800); setPip('glad', 1000);
    for (const deg of new Set(answer.notes)) choir?.creature(deg) && (choir.creature(deg).dataset.state = 'idle');
    if (replay) app.commit({ done: app.save.done[p.id] ? app.save.done : { ...app.save.done, [p.id]: answer }, replay: null });
    else {
      // the next step is saved at once, so a reload on the pane card never reopens a solved puzzle
      const nx = afterPuzzle(p.id);
      const where = nx.scene === 'puzzle' ? { scene: 'puzzle', puzzle: nx.id } : nx.scene === 'rest' ? { scene: 'rest', puzzle: null } : { scene: 'ending', puzzle: null, chapter: 7, page: 0 };
      app.commit({ done: { ...app.save.done, [p.id]: answer }, work: emptyWork(), ...where });
    }
    const len = playArr(answer.notes || answer.chords || answer.order ? { ...answer } : work);
    app.sound.pane?.(p.id);
    ui.skip = app.after(Math.min(2600, Math.max(1500, len + 400)), () => showPane());
    s.content.addEventListener('pointerdown', skipToPane, { once: true });
  }
  function skipToPane() { if (ui.skip) { clearTimeout(ui.skip); ui.skip = 0; } if (!ui.paneOpen) showPane(); }

  // ---- the pane card -------------------------------------------------------------------------------
  let card = null; let nextBtn = null;
  function showPane() {
    if (ui.paneOpen) return;
    ui.paneOpen = true; ask.style.visibility = 'hidden';
    card = document.createElement('div'); card.className = 'panecard';
    const dim = document.createElement('div'); dim.className = 'pc-dim';
    const frame = document.createElement('div'); frame.className = 'pc-frame';
    const strip = document.createElement('div'); strip.className = 'pc-strip'; strip.setAttribute('aria-live', 'polite');
    card.append(dim, frame, strip);
    nextBtn = primary({ id: 'next', label: 'Next', icon: 'nextDark', aria: replay ? 'Back to the window' : 'Next' }); nextBtn.classList.add('pc-next'); card.appendChild(nextBtn);
    press(nextBtn, () => advance());
    s.hud.appendChild(card);
    layoutPane();
    frame.innerHTML = roseSvg(app.save, { size: frame.clientWidth, flare: p.id, frame: false });
    app.say(`${p.id}.done`, strip);
    card.classList.add('in');
  }
  function layoutPane() {
    if (!card) return;
    const W = app.W; const H = app.H; const u = app.frame.u; const mode = app.frame.mode;
    const size = Math.min(W - 24, mode === 'land' ? H - 150 * u : H - 270 * u, Math.min(W, H) * 0.86);
    const frame = card.querySelector('.pc-frame'); const strip = card.querySelector('.pc-strip');
    const cy = mode === 'land' ? (H - 130 * u) / 2 + 8 : (H - 220 * u) / 2 + 10;
    Object.assign(frame.style, { width: `${size}px`, height: `${size}px`, left: `${(W - size) / 2}px`, top: `${cy - size / 2}px` });
    const sh = 84 * u * (mode === 'phone' ? 1.3 : 1);
    const bw = 220 * u; const bh = 96 * u; const b = card.querySelector('.pc-next');
    const bx = W - 24 * u - bw; const by = H - 24 * u - bh;
    Object.assign(b.style, { left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${bh}px`, minWidth: '0' });
    if (mode === 'land') Object.assign(strip.style, { left: `${24 * u}px`, width: `${bx - 40 * u}px`, top: `${by + 4 * u}px`, height: `${bh - 8 * u}px` });
    else { const sw = Math.min(W - 24, 760 * u); Object.assign(strip.style, { left: `${(W - sw) / 2}px`, width: `${sw}px`, top: `${by - sh - 14 * u}px`, height: `${sh}px` }); }
    const fr = frame.querySelector('svg'); if (fr) { fr.setAttribute('width', size); fr.setAttribute('height', size); }
  }
  function advance() {
    app.hush();
    if (replay) { app.go('window', { from: 'replay' }); return; }
    const nx = afterPuzzle(p.id);
    if (nx.scene === 'puzzle') {
      app.commit({ scene: 'puzzle', puzzle: nx.id, work: emptyWork() });
      app.go('puzzle', { id: nx.id, intro: INTRO[nx.id] || null });
    } else if (nx.scene === 'rest') { app.commit({ scene: 'rest', puzzle: null, work: emptyWork() }); app.go('rest', { chapter: p.chapter }); }
    else { app.commit({ scene: 'ending', puzzle: null, chapter: 7, page: 0 }); app.go('ending'); }
  }

  // ---- hints ---------------------------------------------------------------------------------------
  /** What the next step is: { slot, deg, len, chord, shard } from a completion that agrees with what she has. */
  function nextStep() {
    const sol = anySolution(p, work);
    if (p.kind === 'sort') { const notes = work.notes.length ? work.notes : p.start; const i = notes.findIndex((d, k) => d !== sol.notes[k]); return i < 0 ? null : { slot: i, deg: sol.notes[i], from: notes.indexOf(sol.notes[i]) }; }
    if (p.kind === 'order') { const o = work.order || []; if (o.length >= sol.order.length) return null; const bad = o.findIndex((k, i) => p.shards[k].join() !== p.shards[sol.order[i]].join()); const slot = bad >= 0 ? bad : o.length; return { slot, shard: sol.order[slot], replace: bad >= 0 }; }
    if (p.kind === 'harmonise') { const c = work.chords || []; const bad = c.findIndex((x, i) => x !== sol.chords[i]); const slot = bad >= 0 ? bad : c.length; if (slot >= sol.chords.length) return null; return { slot, chord: sol.chords[slot], replace: bad >= 0 }; }
    const notes = work.notes || []; const lens = work.lens || [];
    const bad = notes.findIndex((d, i) => d !== sol.notes[i] || (beats && (lens[i] || 1) !== sol.lens[i]));
    const total = p.kind === 'great' ? p.slots : sol.notes.length;
    if (bad >= 0) return { slot: bad, deg: sol.notes[bad], len: beats ? sol.lens[bad] : 1, replace: true };
    if (notes.length < total && (beats ? used() < p.beats : true)) return { slot: notes.length, deg: sol.notes[notes.length], len: beats ? sol.lens[notes.length] : 1 };
    if (p.kind === 'great') { const c = work.chords || []; const bc = c.findIndex((x, i) => x !== sol.chords[i]); const slot = bc >= 0 ? bc : c.length; if (slot >= sol.chords.length) return null; return { slot, chord: sol.chords[slot], replace: bc >= 0, chordPhase: true }; }
    return null;
  }
  function hint() {
    if (ui.solved || ui.hintBusy) return; cancelIntro(); controls.hint.classList.remove('pulse');
    const rung = nextRung(ui.rung); work = { ...work, hints: Math.min(99, (work.hints || 0) + 1) }; persist();
    app.say(`hint.${rung}`, askText);
    const st = nextStep(); if (!st) return;
    clearHalos();
    if (rung === 1) { if (hearsTarget()) targetPlay(); ui.hintSlot = st.chord === undefined && st.shard === undefined ? st.slot : null; if (p.kind === 'sort') choir?.halo; if (p.kind === 'sort') view.halo(work.notes.length ? work.notes[st.slot] : p.start[st.slot], true); if (st.shard !== undefined) view.halo?.(st.shard, true); refresh(); return; }
    if (rung >= 2) {
      if (st.deg !== undefined) { if (p.kind === 'sort') view.halo(st.deg, true); else choir?.halo(st.deg, true); if (beats) { const m = st.len === 2 ? 'long' : 'short'; stones[m]?.classList.add('pulse'); } }
      if (st.chord) tray?.halo(st.chord, true);
      if (st.shard !== undefined) view.halo(st.shard, true);
    }
    if (rung >= 3) { ui.hintBusy = true; setPip('flying', 900); app.after(700, () => { ui.hintBusy = false; clearHalos(); doStep(nextStep()); }); }
  }
  function clearHalos() { for (const d of p.tray || []) { choir?.halo(d, false); if (p.kind === 'sort') view.halo(d, false); } for (const c of p.choices || []) tray?.halo(c, false); for (let k = 0; k < (p.shards?.length || 0); k++) view.halo?.(k, false); stones.short?.classList.remove('pulse'); stones.long?.classList.remove('pulse'); }
  /** Perform one step for her (the hint ladder's last rung, and the play hook's reference). */
  function doStep(st) {
    if (!st || ui.solved) return;
    if (p.kind === 'sort') { const notes = work.notes.length ? work.notes : p.start; swap(st.slot, notes.indexOf(st.deg)); return; }
    if (st.shard !== undefined) { const order = [...(work.order || [])]; if (st.replace) order.length = st.slot; order.push(st.shard); work = { ...work, order }; app.sound.tink('place'); changed(); return; }
    if (st.chord) { const chords = [...(work.chords || [])]; if (st.replace) chords[st.slot] = st.chord; else chords.push(st.chord); work = { ...work, chords }; changed(); return; }
    if (beats) ui.mode = st.len === 2 ? 'long' : 'short';
    ui.sel = st.replace ? st.slot : null;
    if (p.kind === 'write') { writeSet(st.deg, st.slot); return; }
    placeNote(st.deg, { fromEl: choir?.creature(st.deg) });
  }

  // ---- intro lines, wakes and the staff reveal ------------------------------------------------------
  function cancelIntro() { for (const t of ui.introTimers) clearTimeout(t); ui.introTimers = []; if (ui.introOn) { ui.introOn = false; sayAsk(); } }
  const WAKE = { 'c1.hedgehog': 1, 'c1.fox': 3, 'c1.robin': 5, 'c1.wren': 6, 'c1.bat': 7 };
  function wakeNow(deg) {
    if (awake.has(deg)) return; awake.add(deg); choir?.wake(deg);
    app.commit({ awake: [...awake].sort() });
  }
  function runIntro(lines) {
    ui.introOn = true; let t = 0;
    lines.forEach((lid, i) => {
      ui.introTimers.push(setTimeout(() => {
        if (!ui.introOn || !app.alive) return;
        app.say(lid, askText);
        if (WAKE[lid] !== undefined) { wakeNow(WAKE[lid]); choir?.sing(WAKE[lid], 700); app.sound.note(WAKE[lid], { dur: 0.8 }); }
        if (lid === 'c4.staff') { view.reveal?.(); }
        if (lid === 'c4.letters') { choir?.letters(true); }
        if (lid === 'c3.beat') { /* the stones are already lit; the Lamp shows the drips */ }
        if (lid === 'c2.step') demoStepSkip();
        if (i === lines.length - 1) ui.introTimers.push(setTimeout(() => { if (ui.introOn) { ui.introOn = false; sayAsk(); if (hearsTarget() && fresh) targetPlay(); } }, 2800));
      }, t));
      t += lid.startsWith('c1.') ? 1900 : 3000;
    });
  }
  function demoStepSkip() {
    if (!choir) return;
    const order = p.tray.slice(0, 3); order.forEach((d, i) => app.after(i * 700, () => { choir.hop(d); choir.sing(d, 300); app.sound.note(d, { dur: 0.4 }); }));
  }

  // ---- shake, wiggle ------------------------------------------------------------------------------
  const idleTick = setInterval(() => { if (ui.solved || ui.paneOpen || !app.alive) return; if (ui.idle.due(performance.now())) { setPip('wiggle', 900); app.sound.tink('tick'); } }, 2000);

  // ---- the hook ----------------------------------------------------------------------------------
  s.hookState = () => ({ screen: ui.paneOpen ? 'pane' : 'puzzle', chapter: p.chapter, puzzle: p.id, kind: p.kind, slots: slotTotal, filled: p.kind === 'sort' ? (check(p, work) ? slotTotal : (work.notes.length ? work.notes.filter((d, i) => d === p.solution[i]).length : p.start.filter((d, i) => d === p.solution[i]).length)) : p.kind === 'order' ? (work.order || []).length : p.kind === 'harmonise' ? (work.chords || []).length : p.kind === 'great' ? (work.notes || []).length + (work.chords || []).length : (beats ? used() : (work.notes || []).length), solved: ui.solved, sel: ui.sel, hints: work.hints || 0, stone: ui.mode, intro: !!ui.introOn });
  const r2 = (q) => (q ? { x: q.x ?? q.left, y: q.y ?? q.top, w: q.w ?? q.width, h: q.h ?? q.height, cx: (q.x ?? q.left) + (q.w ?? q.width) / 2, cy: (q.y ?? q.top) + (q.h ?? q.height) / 2 } : null);
  s.rectOf = (t) => {
    const el = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? r2(q) : null; };
    if (typeof t === 'string') {
      if (t === 'next') return el(nextBtn);
      return el(controls[t] || stones[t] || arrows[t] || (t === 'rules' ? rulesBtn : null) || s.buttons[t]);
    }
    if (t.creature !== undefined) return p.kind === 'sort' ? r2(view.creatureRect(t.creature)) : r2(choir?.rect(t.creature));
    if (t.step !== undefined) return r2(view.slotRect(t.step));
    if (t.slot !== undefined) return r2(view.slotRect(t.slot));
    if (t.cell !== undefined) return p.kind === 'harmonise' || p.kind === 'great' ? el(view.chordCellEl?.(t.cell)) : r2(view.slotRect(t.cell));
    if (t.column !== undefined) return r2(view.slotRect(t.column));
    if (t.shard !== undefined) return r2(view.shardRect?.(t.shard));
    if (t.chord !== undefined) return r2(tray?.rect(t.chord));
    if (t.short) return el(stones.short); if (t.long) return el(stones.long); if (t.up) return el(arrows.up); if (t.down) return el(arrows.down);
    return null;
  };
  s.nextAction = () => {
    if (ui.solved || ui.paneOpen) return ui.paneOpen ? tapOf('next', 'next') : null;
    const st = nextStep(); if (!st) return null;
    if (p.kind === 'sort') { const from = s.rectOf({ creature: st.deg }); const to = s.rectOf({ step: st.slot }); return from && to ? { type: 'drag', from: { x: from.cx, y: from.cy }, to: { x: to.cx, y: to.cy }, why: `put ${creatureOf(st.deg).name} on step ${st.slot + 1}` } : null; }
    if (st.shard !== undefined) { if (st.replace) return tapOf({ shard: (work.order || [])[st.slot] }, 'take a wrong shard back'); return tapOf({ shard: st.shard }, 'next shard'); }
    if (st.chord) { if (st.replace && ui.sel !== `c${st.slot}`) return tapOf({ cell: st.slot }, 'choose the chord cell'); return tapOf({ chord: st.chord }, 'chord'); }
    if (beats && ui.mode !== (st.len === 2 ? 'long' : 'short')) return tapOf(st.len === 2 ? { long: true } : { short: true }, 'set the stone');
    if (p.kind === 'write') {
      const n = (work.notes || []).length;
      if (st.replace && ui.sel !== st.slot) return tapOf({ column: st.slot }, 'select the column');
      if (st.slot >= n) { const a = tapOf({ column: n }, 'start the next column'); if (ui.sel !== n) return a; }
      const cur = work.notes[st.slot]; if (cur !== undefined && cur !== st.deg) return tapOf(st.deg > cur ? { up: true } : { down: true }, 'move the bead');
      return null;
    }
    if (st.replace && ui.sel !== st.slot) return tapOf(p.kind === 'read' ? { slot: st.slot } : { slot: st.slot }, 'choose the slot to replace');
    return tapOf({ creature: st.deg }, `tap ${creatureOf(st.deg).name}`);
  };
  function tapOf(target, why) { const r = s.rectOf(target); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why } : null; }
  s.solution = () => (p.kind === 'sort' ? { notes: p.solution } : p.solution);

  // ---- start -------------------------------------------------------------------------------------
  const prevStart = s.start;
  s.start = () => {
    prevStart();
    refresh();
    girl.dataset.state = 'listening'; app.after(1600, () => { if (girl.dataset.state === 'listening') girl.dataset.state = 'idle'; });
    if (replay || !fresh || ui.solved) { sayAsk(); return; }
    const lines = intro || null;
    if (lines?.length) runIntro(lines);
    else { sayAsk(); if (hearsTarget() && fresh && !(app.save.puzzle === p.id && (work.notes || []).length)) { const ms = targetPlay(); setPip('listening', ms + 400); } }
    if (p.kind === 'read' || p.kind === 'write') { if (p.id === 'p10' && lines?.includes('c4.staff')) { /* reveal arrives with the line */ } else view.reveal?.(); }
  };
  const prevLeave = s.leave;
  s.leave = () => { clearInterval(idleTick); for (const t of ui.introTimers) clearTimeout(t); prevLeave(); };
  s.chapterN = p.chapter;
  return s;
}
