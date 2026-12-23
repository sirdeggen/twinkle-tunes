// One puzzle: the place, the Board, the Choir, Audrey and Pip, the four controls and the judging.
import { baseScene, press } from './base.js';
import { tile } from '../view/hud.js';
import { boardFrame } from '../view/frame.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { createSteps } from '../view/steps.js';
import { PUZZLES } from '../data/puzzles.js';
import { chapterOf } from '../data/chapters.js';
import { check } from '../logic/check.js';
import { anySolution } from '../logic/solve.js';
import { cleanWork, emptyWork } from '../logic/save.js';
import { createLadder, nextRung, resetLadder, createIdle } from '../logic/hints.js';
import { schedule } from '../logic/music.js';
import { creatureOf } from '../data/creatures.js';
import { ICONS } from '../view/hud.js';

export const puzzleById = (id) => PUZZLES.find((p) => p.id === id) || null;

export function enter(app, { id, replay = false, intro = [], fresh = true } = {}) {
  const p = puzzleById(id);
  const ch = chapterOf(p.chapter);
  const s = baseScene(app, { place: ch.place, name: 'puzzle', variant: p.kind === 'sort' ? 'Steps' : null, title: ch.title, progress: (p.n - 1) / 3 });
  const ui = { sel: null, solved: false, tries: 0, rung: createLadder(), idle: createIdle(performance.now()), paneOpen: false, history: [] };
  let work = replay ? cleanWork(p, app.save.replay?.work) : cleanWork(p, app.save.work);
  if (app.save.puzzle !== p.id && !replay) work = emptyWork();
  if (!replay) app.commit({ scene: 'puzzle', puzzle: p.id, chapter: p.chapter });
  s.pid = p.id; s.p = p;

  // ---- the line ----------------------------------------------------------------------------
  const ask = document.createElement('button'); ask.className = 'ask'; ask.type = 'button';
  ask.setAttribute('aria-label', 'Hear the line again');
  ask.innerHTML = `<span class="ask-ico"><svg viewBox="0 0 84 84" width="40" height="40" aria-hidden="true" fill="none" stroke="#4A3A2A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 34 h10 l14 -12 v38 l-14 -12 h-10 Z"/><path d="M52 32 q8 10 0 20 M60 24 q14 18 0 36"/></svg>Hear</span><span class="ask-text" aria-live="polite"></span>`;
  const askText = ask.querySelector('.ask-text');
  s.hud.appendChild(ask);
  press(ask, () => app.repeat());
  const sayAsk = () => app.say(`${p.id}.ask`, askText);

  // ---- the board ---------------------------------------------------------------------------
  const board = document.createElement('div'); board.className = 'board';
  s.content.appendChild(board);
  const frameHost = document.createElement('div'); frameHost.className = 'board-frame'; board.appendChild(frameHost);
  const fieldHost = document.createElement('div'); fieldHost.className = 'board-field'; board.appendChild(fieldHost);

  const hooks = {
    onSing: (deg) => { app.sound.note(deg, { dur: 0.7 }); ui.idle.touch(performance.now()); },
    onSelect: (i) => { ui.sel = i; refresh(); },
    onSwap: (i, j) => swap(i, j),
  };
  const view = createSteps(app, p, fieldHost, hooks);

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
  const girl = girlEl('idle'); s.content.appendChild(girl);
  const pip = pipEl('idle'); s.content.appendChild(pip);

  function layoutScene() {
    app.at(ask, 'ask');
    const br = app.rect('board'); app.at(board, br);
    const u = app.frame.u;
    const fr = boardFrame(br.w, br.h, { t: 30 * u, u });
    frameHost.innerHTML = fr.svg;
    Object.assign(fieldHost.style, { left: `${fr.field.x}px`, top: `${fr.field.y}px`, width: `${fr.field.w}px`, height: `${fr.field.h}px` });
    view.layout(fr.field.w, fr.field.h);
    for (const k of Object.keys(controls)) app.at(controls[k], k);
    const ar = app.rect('audrey');
    const gh = ar.h; const gw = gh * 0.62;
    Object.assign(girl.style, { left: `${ar.x + 24 * u}px`, top: `${ar.y}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; const k = gh / 200;
    Object.assign(pip.style, { left: `${ar.x + 24 * u + (76 + 6) * k - ps * 0.5}px`, top: `${ar.y + 72 * k - ps * 0.88}px`, width: `${ps}px`, height: `${ps * 0.96}px`, zIndex: 3 });
    refresh();
  }
  s.onLayout = layoutScene;

  // ---- work ---------------------------------------------------------------------------------
  function refresh() {
    view.render({ work, sel: ui.sel, solved: ui.solved });
    s.light.setPanes?.(s.boardWindow ?? 1, []);
  }
  function persist() { if (!replay) app.commit({ work: { ...work } }); else app.commit({ replay: { puzzle: p.id, work: { ...work } } }); }

  function swap(i, j) {
    if (ui.solved) return;
    const notes = work.notes.length ? [...work.notes] : [...p.start];
    [notes[i], notes[j]] = [notes[j], notes[i]];
    ui.history.push([i, j]);
    work = { ...work, notes }; ui.sel = null; resetLadder(ui.rung);
    app.sound.note(notes[j], { dur: 0.4 }); app.sound.tink?.('place');
    persist(); refresh(); ui.idle.touch(performance.now());
    if (check(p, work)) success();
  }
  function undo() {
    if (ui.solved) return;
    const last = ui.history.pop(); if (!last) return;
    const notes = [...work.notes]; [notes[last[0]], notes[last[1]]] = [notes[last[1]], notes[last[0]]];
    work = { ...work, notes }; app.sound.tink?.('undo'); persist(); refresh();
  }
  function playWork(w = work) {
    const notes = w.notes.length ? w.notes : p.start;
    const sch = schedule(notes, w.lens, 96);
    for (const e of sch) app.after(e.at * 1000, () => { app.sound.note(e.note, { dur: e.dur }); view.hop(e.note); });
    return sch.length ? (sch[sch.length - 1].at + sch[sch.length - 1].dur) * 1000 : 0;
  }
  function lamp() { setGirl('listening', 1800); sayAsk(); ui.idle.touch(performance.now()); }
  function singBack() { playWork(); ui.idle.touch(performance.now()); }
  function hint() {
    if (ui.solved) return;
    const rung = nextRung(ui.rung); work = { ...work, hints: Math.min(99, (work.hints || 0) + 1) };
    app.say(`hint.${rung}`, askText);
    const sol = p.solution;
    const notes = work.notes.length ? work.notes : p.start;
    const i = notes.findIndex((d, k) => d !== sol[k]);
    if (i < 0) return;
    const want = sol[i];
    if (rung === 1) view.halo(notes[i], true);
    if (rung >= 2) { view.halo(notes[i], false); view.halo(want, true); app.after(1400, () => view.halo(want, false)); }
    if (rung >= 3) { const j = notes.indexOf(want); setPip('flying', 800); app.after(600, () => swap(i, j)); }
    persist();
  }

  function setGirl(state, ms = 0) { girl.dataset.state = state; if (ms) app.after(ms, () => { if (girl.dataset.state === state) girl.dataset.state = 'idle'; }); }
  function setPip(state, ms = 0) { pip.dataset.state = state; if (ms) app.after(ms, () => { if (pip.dataset.state === state) pip.dataset.state = 'idle'; }); }

  function success() {
    ui.solved = true; refresh();
    setGirl('glad', 1600); setPip('glad', 1000);
    const done = { notes: [...work.notes], lens: [], chords: [], order: [] };
    app.commit({ done: { ...app.save.done, [p.id]: done }, work: emptyWork() });
    const len = playWork(work);
    app.after(Math.max(1800, len + 500), () => app.go('rest', {}, { wipe: false }));
  }

  // ---- the hook ----------------------------------------------------------------------------
  s.hookState = () => ({ screen: ui.paneOpen ? 'pane' : 'puzzle', chapter: p.chapter, puzzle: p.id, kind: p.kind, slots: p.start.length, filled: p.start.length, solved: ui.solved, sel: ui.sel, hints: work.hints || 0 });
  s.rectOf = (t) => {
    const r = (el) => { const q = el.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
    if (typeof t === 'string') { if (controls[t]) return r(controls[t]); if (s.buttons[t]) return r(s.buttons[t]); return null; }
    if (t?.step !== undefined || t?.slot !== undefined) { const q = view.slotRect(t.step ?? t.slot); return q ? { ...q, cx: q.x + q.w / 2, cy: q.y + q.h / 2 } : null; }
    if (t?.creature !== undefined) { const q = view.creatureRect(t.creature); return q ? { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 } : null; }
    return null;
  };
  s.nextAction = () => {
    if (ui.solved) return null;
    const sol = p.solution; const notes = work.notes.length ? work.notes : p.start;
    const i = notes.findIndex((d, k) => d !== sol[k]); if (i < 0) return null;
    const from = s.rectOf({ creature: sol[i] }); const to = s.rectOf({ step: i });
    return { type: 'drag', from: { x: from.cx, y: from.cy }, to: { x: to.cx, y: to.cy }, why: `put ${creatureOf(sol[i]).name} on step ${i + 1}` };
  };
  s.solution = () => p.solution;

  // ---- start -------------------------------------------------------------------------------
  const prevStart = s.start;
  s.start = () => {
    prevStart();
    sayAsk();
  };
  const prevLeave = s.leave;
  s.leave = () => { prevLeave(); };
  void anySolution; void ICONS;
  return s;
}
