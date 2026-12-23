// The title: a living illustration with the name lettered into the porch, and large picture buttons.
import { baseScene, press } from './base.js';
import { tile, primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { paint } from './places/title.js';
import { openNotes, openConfirm } from './notes.js';
import { chapterOf } from '../data/chapters.js';
import { newStory } from '../logic/save.js';

export function enter(app) {
  const save = app.save;
  const s = baseScene(app, { name: 'title', painter: paint, sound: false, windowBtn: false, title: null });
  const started = save.started;
  const ch = chapterOf(Math.min(6, save.chapter));
  const sub = started ? (save.scene === 'ending' || save.chapter >= 7 ? 'The window sings' : `Chapter ${ch.n} \u00b7 ${ch.title}`) : '';
  const main = started ? primary({ id: 'continue', label: 'Continue' }) : primary({ id: 'begin', label: 'Begin' });
  if (started) main.insertAdjacentHTML('beforeend', `<span class="p-sub">${sub}</span>`);
  main.classList.add('t-main');
  const free = primary({ id: 'free', label: 'Free play', icon: null }); free.classList.add('plain', 't-side');
  const fresh = started ? primary({ id: 'new', label: 'New game', icon: null }) : null; fresh?.classList.add('plain', 't-side');
  const grown = tile({ id: 'grownups', label: 'Grown-ups', icon: 'grown', size: 116 });
  s.hud.append(main, free, ...(fresh ? [fresh] : []), grown);
  const girl = girlEl('idle'); const pip = pipEl('idle');
  s.content.append(girl, pip);

  press(main, () => begin(), { repeat: false });
  press(free, () => app.go('free', { from: 'title' }), { repeat: false });
  if (fresh) press(fresh, () => ask(), { repeat: false });
  press(grown, () => { app.overlayHandle = openNotes(app, () => { app.overlayHandle = null; }); }, { repeat: false });

  function begin() {
    if (!started) { app.commit({ started: true, chapter: 1, scene: 'story', page: 0 }); app.go('story', { page: 0 }); return; }
    app.resume();
  }
  function ask() {
    app.overlayHandle = openConfirm(app, {
      onYes: () => { app.replaceSave(newStory(app.save)); app.commit({ started: true, chapter: 1, scene: 'story', page: 0 }); app.go('story', { page: 0 }); },
      onKeep: () => {},
    });
  }

  s.onLayout = () => {
    const u = app.frame.u; const f = app.frame; const W = app.W; const H = app.H; const mode = f.mode;
    const g = s.painted.geom;
    const bw = (mode === 'phone' ? 230 : 300) * u; const x = W - 24 * u - bw - (mode === 'phone' ? -12 * u : 0);
    const bx = Math.max(8, Math.min(W - bw - 12, x));
    const y0 = mode === 'land' ? H * 0.44 : mode === 'port' ? H * 0.7 : H * 0.6;
    const place = (el, y, h) => Object.assign(el.style, { left: `${bx}px`, top: `${y}px`, width: `${bw}px`, height: `${h * u}px` });
    place(main, y0, 96); place(free, y0 + 108 * u, 80); if (fresh) place(fresh, y0 + 196 * u, 80);
    if (s.buttons.home) Object.assign(s.buttons.home.style, { left: `${24 * u}px`, top: `${24 * u}px`, width: `${96 * u}px`, height: `${96 * u}px` });
    Object.assign(grown.style, { left: `${W - 20 * u - 116 * u}px`, top: `${20 * u}px`, width: `${116 * u}px`, height: `${116 * u}px` });
    const gh = (mode === 'land' ? 276 : mode === 'port' ? 307 : 214) * u / (mode === 'phone' ? 1 : 1);
    const gw = gh * 0.62; const gx = mode === 'phone' ? 8 : Math.max(16, W * 0.03); const gy = H - gh - (mode === 'land' ? 22 * u : 18 * u);
    Object.assign(girl.style, { left: `${gx}px`, top: `${gy}px`, width: `${gw}px`, height: `${gh}px` });
    const k = gh / 200; const ps = gh * 0.26;
    Object.assign(pip.style, { left: `${gx + 14 * k - ps * 0.5}px`, top: `${gy + 126 * k - ps * 0.9}px`, width: `${ps}px`, height: `${ps * 0.96}px`, zIndex: 3 });
    // the lit shards of the rose window and the door throw colour on the hillside
    const q = (x0, y0, c) => ({ poly: [[x0, y0], [x0 + 0.26, y0], [x0 + 0.26, y0 + 0.26], [x0, y0 + 0.26]], color: c, alpha: 0.3 });
    s.light.setPanes(0, [q(0.08, 0.62, '#F2C21E'), q(0.38, 0.7, '#C8203A'), q(0.62, 0.5, '#7B3FC4'), q(0.3, 0.12, '#E8891A')]);
  };
  s.hookState = () => ({ screen: app.overlay || 'title', started: save.started });
  s.rectOf = (t) => {
    const map = { begin: main, continue: main, new: fresh, free, grownups: grown, home: s.buttons.home };
    const e = typeof t === 'string' ? map[t] : null;
    if (typeof t === 'string' && app.overlayHandle) { const h = app.overlayHandle; const o = { yes: h.yes, keep: h.keep, close: h.closeBtn }[t]; if (o) { const q = o.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; } }
    if (!e) return null; const q = e.getBoundingClientRect(); if (!q.width) return null;
    if ((t === 'begin' && started) || (t === 'continue' && !started)) return null;
    return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 };
  };
  s.nextAction = () => { if (app.overlay === 'confirm') return tapOn('yes'); const r = s.rectOf(started ? 'continue' : 'begin'); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why: started ? 'continue' : 'begin' } : null; };
  const tapOn = (n) => { const r = s.rectOf(n); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why: n } : null; };
  s.solution = () => null;
  const ps = s.start; s.start = () => { ps(); girl.dataset.state = 'idle'; };
  return s;
}
