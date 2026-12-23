// The seven opening pages: one picture each, a line of text, Next and Skip.
import { baseScene, press } from './base.js';
import { tile, primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { paint, actors } from './places/story.js';

const PAGES = [['open.1'], ['open.2'], ['open.3'], ['open.4'], ['open.5'], ['open.6', 'open.pip'], ['open.7']];

export function enter(app, { page = 0 } = {}) {
  page = Math.max(0, Math.min(PAGES.length - 1, page));
  const s = baseScene(app, { name: 'story', painter: (a, o) => paint(a, { ...o, page }), sound: false, windowBtn: false });
  if (page >= 5) s.ambientName = 'porch';
  app.commit({ scene: 'story', page });
  const text = document.createElement('div'); text.className = 'story-text'; text.setAttribute('aria-live', 'polite');
  const next = primary({ id: 'next', label: 'Next', icon: 'nextDark' });
  const skip = tile({ id: 'skip', label: 'Skip', icon: 'skip', size: 72 });
  s.hud.append(text, next, skip);
  press(text, () => app.repeat(), { repeat: true });
  const girl = girlEl('idle'); const pip = pipEl('idle'); girl.style.display = 'none'; pip.style.display = 'none';
  s.content.append(girl, pip);
  let lineI = 0;
  const lines = PAGES[page];
  const show = (i) => { lineI = i; app.say(lines[i], text); };
  function go(to) {
    if (to >= PAGES.length) { app.commit({ scene: 'wake', page: 0 }); app.go('wake'); return; }
    app.commit({ page: to }); app.go('story', { page: to }, { wipe: true });
  }
  press(next, () => go(page + 1)); press(skip, () => { app.commit({ scene: 'wake', page: 0 }); app.go('wake'); });
  s.onLayout = () => {
    const u = app.frame.u; const W = app.W; const H = app.H; const mode = app.frame.mode;
    const nw = 220 * u; const nh = 96 * u;
    Object.assign(next.style, { left: `${W - 24 * u - nw}px`, top: `${H - 24 * u - nh}px`, width: `${nw}px`, height: `${nh}px`, minWidth: '0' });
    const sk = mode === 'phone' ? 64 : 72;
    Object.assign(skip.style, { left: `${24 * u}px`, top: `${H - 24 * u - sk * u - 6}px`, width: `${sk * u}px`, height: `${sk * u}px` });
    const sx = 24 * u + sk * u + 14 * u; const sw = W - 24 * u - nw - 14 * u - sx;
    const sh = mode === 'land' ? 100 * u : mode === 'port' ? 110 * u : 154 * u;
    const textBottom = H - 24 * u;
    if (mode === 'land') Object.assign(text.style, { left: `${sx}px`, top: `${textBottom - sh}px`, width: `${sw}px`, height: `${sh}px` });
    else Object.assign(text.style, { left: `${24 * u}px`, top: `${textBottom - nh - 16 * u - sh}px`, width: `${W - 48 * u}px`, height: `${sh}px` });
    const a = actors(page, app.frame);
    for (const [el, spec, aspect] of [[girl, a.girl, 0.62], [pip, a.pip, 1.04]]) {
      if (!spec) { el.style.display = 'none'; continue; }
      el.style.display = ''; el.dataset.state = spec.state;
      const h = spec.h * H * (mode === 'phone' ? 1.05 : 1); const w = h * aspect;
      Object.assign(el.style, { left: `${spec.x * W - w / 2}px`, top: `${spec.y * H - h}px`, width: `${w}px`, height: `${h}px` });
    }
    if (page === 6 && a.pip) pip.style.transform = 'scaleX(-1)';
  };
  s.hookState = () => ({ screen: 'story', page, line: lineI });
  s.rectOf = (t) => { const e = { next, skip, home: s.buttons.home }[t]; if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
  s.nextAction = () => { const r = s.rectOf('next'); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why: 'turn the page' } : null; };
  s.solution = () => null;
  const ps = s.start;
  s.start = () => { ps(); show(0); if (lines.length > 1) app.after(3600, () => { if (app.screen === 'story') show(1); }); };
  return s;
}
