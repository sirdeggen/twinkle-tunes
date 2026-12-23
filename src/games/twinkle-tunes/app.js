// The shell that every scene shares: the stage and its layout, the save, speech, navigation with the lead wipe.
import { createVoice } from '../../sound.js';
import { LINES, RESPELL } from './data/lines.js';
import { chapterOf } from './data/chapters.js';
import { creatureById } from './data/creatures.js';
import { load, localStore, sanitize, store } from './logic/save.js';
import { frameFor, resolve, place } from './logic/layout-table.js';
import { defsSvg } from './view/glass.js';
import { createSound } from './audio/sound.js';
import { afterPuzzle } from './logic/flow.js';
import { hushPointers } from '../../press.js';

const WHO = { n: 'narrator', a: 'audrey', m: 'mommy', d: 'daddy', i: 'mia', l: 'luke' };

/** The spoken form of a line: the syllables are respelled so the voice says them right. */
export function spoken(text) {
  return text.replace(/\b(Do|Re|Mi|Fa|Sol|La|Ti)\b/g, (m) => RESPELL[m.toLowerCase()] || m);
}

export function createApp(root, { audio, onHome, scenes }) {
  const stage = document.createElement('div');
  stage.className = 'tt';
  stage.innerHTML = `${defsSvg()}<div class="scenes"></div><div class="wipe" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><g fill="none" stroke="#07060C" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"><path pathLength="1" d="M-5 20 C20 12 40 30 60 22 S90 14 105 26"/><path pathLength="1" d="M-5 52 C25 44 45 62 70 50 S95 46 105 58"/><path pathLength="1" d="M-5 84 C20 78 50 92 72 80 S95 76 105 88"/><path pathLength="1" d="M18 -5 C24 25 12 50 22 70 S30 95 26 105"/><path pathLength="1" d="M50 -5 C46 30 58 48 52 74 S48 95 54 105"/><path pathLength="1" d="M82 -5 C88 28 76 52 86 76 S90 96 84 105"/></g></svg></div><div class="overlay"></div>`;
  root.appendChild(stage);
  const scenesEl = stage.querySelector('.scenes');
  const wipeEl = stage.querySelector('.wipe');
  const overlayEl = stage.querySelector('.overlay');
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  stage.appendChild(probe);

  const st = localStore();
  stage.dataset.speech = 'on';
  const app = {
    audio, onHome, stage, overlayEl, W: 0, H: 0, frame: frameFor(1024, 768), variant: null, scene: null, screen: 'none', scenes,
    save: load(st), saved: true, voice: null, sound: createSound(audio), lastLine: null, alive: true, timers: new Set(),
  };
  stage.dataset.speech = app.save.prefs.speech ? 'on' : 'off';
  app.voice = createVoice({ audio, game: 'twinkle-tunes' });
  app.sound = createSound(audio, () => app.save.prefs);

  // ---- layout -------------------------------------------------------------------------------
  function measure() {
    const W = stage.clientWidth || window.innerWidth; const H = stage.clientHeight || window.innerHeight;
    const cs = getComputedStyle(probe);
    const ins = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    const f = frameFor(W - ins.l - ins.r, H - ins.t - ins.b);
    f.ox += ins.l; f.oy += ins.t; f.W = W; f.H = H; f.ins = ins;
    app.W = W; app.H = H; app.frame = f;
    stage.dataset.mode = f.mode;
    // a phone held sideways (or any landscape screen under 560 px high): the whole picture is scaled to about half, so words scale with it
    stage.dataset.short = f.mode === 'land' && H < 560 ? '1' : '0';
    stage.style.setProperty('--u', String(f.u));
    return f;
  }
  /** A reference rectangle by name, scaled and centred for this screen. */
  app.rect = (name, variant = app.variant) => {
    const r = resolve(app.frame.mode, variant)[name];
    return r ? place(app.frame, r) : null;
  };
  /** Place an element at a named rectangle (or a raw {x,y,w,h}). */
  app.at = (el, rect) => {
    const r = typeof rect === 'string' ? app.rect(rect) : rect;
    if (!r || !el) return el;
    el.style.left = `${r.x}px`; el.style.top = `${r.y}px`; el.style.width = `${r.w}px`; el.style.height = `${r.h}px`;
    return el;
  };
  /** The line's rectangle on the scenes that have no board (the same as the puzzle's ask rectangle). */
  app.askRect = () => (app.frame.mode === 'land' ? app.ref(124, 66, 696, 76) : app.frame.mode === 'port' ? app.ref(24, 114, 720, 78) : app.ref(12, 84, 366, 100));
  /** A reference-box rectangle (x, y, w, h at u = 1) turned into screen pixels. */
  app.ref = (x, y, w, h) => place(app.frame, { x, y, w, h });
  let relayoutQueued = false;
  app.relayout = () => {
    measure();
    app.scene?.layout?.();
    app.overlayRelayout?.();
  };
  const queue = () => { if (relayoutQueued) return; relayoutQueued = true; requestAnimationFrame(() => { relayoutQueued = false; if (app.alive) app.relayout(); }); };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(queue) : null;
  ro?.observe(stage);
  window.addEventListener('resize', queue);
  window.addEventListener('orientationchange', queue);

  // ---- timers that die with the scene --------------------------------------------------------
  app.after = (ms, fn) => { const id = setTimeout(() => { app.timers.delete(id); if (app.alive) fn(); }, ms); app.timers.add(id); return id; };
  app.clearTimers = () => { for (const id of app.timers) clearTimeout(id); app.timers.clear(); };

  // ---- the save -------------------------------------------------------------------------------
  let saveTimer = 0;
  const flush = () => { clearTimeout(saveTimer); saveTimer = 0; app.saved = store(st, app.save); };
  app.commit = (patch) => {
    if (patch) Object.assign(app.save, patch);
    app.saved = false;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 150);
  };
  app.flush = flush;
  app.replaceSave = (next) => { app.save = sanitize(next); app.commit(); };
  const onHide = () => { if (document.visibilityState === 'hidden') { flush(); app.hush(); try { app.sound.setAmbience(false); } catch { /* */ } } else { try { app.sound.setAmbience(app.save.prefs.ambience !== false); } catch { /* */ } } };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', flush);

  // ---- speech --------------------------------------------------------------------------------
  /** Names to fill into lines: {loud} {soft} for the chapter, {X} {Y} for the friend she chose and the one who waited. */
  app.vars = (chapter = app.save.chapter) => {
    const ch = chapterOf(chapter); const pair = ch.pair;
    if (!pair) return {};
    const first = app.save.choices[`c${chapter}`] || pair.soft;
    const waited = first === pair.loud ? pair.soft : pair.loud;
    const n = (id) => creatureById(id).name;
    return { loud: n(pair.loud), soft: n(pair.soft), X: n(first), Y: n(waited) };
  };
  app.lineText = (id, vars = app.vars()) => {
    const row = LINES[id]; if (!row) return '';
    return row[1].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  };
  /** Show a line in `el` (an aria-live element) and speak it. Never waits for the voice. */
  app.say = (id, el, vars) => {
    const row = LINES[id]; if (!row) return '';
    const text = app.lineText(id, vars);
    if (el) el.textContent = text;
    app.lastLine = { id, text, who: WHO[row[0]], el };
    if (app.save.prefs.speech) { try { app.voice.speak(spoken(text), { who: WHO[row[0]] }); } catch { /* silence is fine */ } }
    return text;
  };
  app.repeat = () => { const l = app.lastLine; if (l && app.save.prefs.speech) { try { app.voice.speak(spoken(l.text), { who: l.who }); } catch { /* */ } } };
  app.hush = () => { try { app.voice.cancel(); } catch { /* */ } };

  // ---- navigation -----------------------------------------------------------------------------
  let swapId = 0;
  app.go = (name, args = {}, { wipe = true } = {}) => {
    const factory = scenes[name];
    if (!factory) throw new Error(`no scene ${name}`);
    const old = app.scene; const oldEl = old?.el;
    app.hush(); app.clearTimers();
    try { old?.leave?.(); } catch { /* a scene must never trap the player */ }
    measure();
    app.screen = name;
    app.variant = null;
    const next = factory(app, args);
    app.scene = next;
    next.el.classList.add('enter');
    scenesEl.appendChild(next.el);
    next.layout?.();
    next.start?.();
    hushPointers(450);
    if (oldEl) {
      oldEl.classList.add('leaving');
      const my = ++swapId;
      setTimeout(() => { if (my === swapId || oldEl.isConnected) oldEl.remove(); }, 600);
      if (wipe) { wipeEl.className = 'wipe run'; setTimeout(() => { wipeEl.className = 'wipe'; }, 520); }
    }
    setTimeout(() => next.el.classList.remove('enter'), 650);
    app.sound.wipe?.();
    app.sound.ambient(next.ambientName || name, next.ambientLevel ?? 1);
    return next;
  };

  /** Pick the story up where she left it (the Continue button, Back from the window). */
  app.resume = () => {
    const v = app.save;
    if (v.replay) app.commit({ replay: null }); // a replay never hides where the story was
    if (v.scene === 'ending' && v.page < 9 && v.done.p18) { app.go('ending', { page: v.page }); return; }
    if (v.chapter >= 7 || v.scene === 'ending') { app.go('window', { from: 'title' }); return; }
    switch (v.scene) {
      case 'story': app.go('story', { page: v.page }); break;
      case 'wake': app.go('wake'); break;
      case 'choice': app.go('opening', { chapter: v.chapter }); break;
      case 'puzzle': if (v.puzzle && v.done[v.puzzle]) { const nx = afterPuzzle(v.puzzle); if (nx.scene === 'puzzle') app.go('puzzle', { id: nx.id, fresh: true }); else if (nx.scene === 'rest') app.go('rest', { chapter: v.chapter }); else app.go('window', { from: 'title' }); } else if (v.puzzle) app.go('puzzle', { id: v.puzzle, fresh: false }); else app.go('wake'); break;
      case 'rest': app.go('rest', { chapter: v.chapter }); break;
      default: app.go('story', { page: 0 });
    }
  };

  app.destroy = () => {
    app.alive = false;
    flush();
    try { app.scene?.leave?.(); } catch { /* */ }
    app.clearTimers(); ro?.disconnect();
    window.removeEventListener('resize', queue); window.removeEventListener('orientationchange', queue);
    document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', flush);
    app.hush(); try { app.voice.destroy(); } catch { /* */ } try { app.sound.dispose(); } catch { /* */ }
    stage.remove();
  };

  measure();
  return app;
}

