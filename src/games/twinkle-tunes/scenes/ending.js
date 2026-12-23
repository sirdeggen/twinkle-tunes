// The ending: dawn in the nave. The Great Song rises, every pane lights, the village listens, and then Audrey
// only listens. The three equal buttons appear last.
import { baseScene, press } from './base.js';
import { primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { personEl } from '../view/people.js';
import { roseSvg, roseLightPanes, paneInfo } from '../view/rose.js';
import { openConfirm } from './notes.js';
import { newStory } from '../logic/save.js';
import { schedule } from '../logic/music.js';
import * as nave from './places/nave.js';
import { CHORDS } from '../data/puzzles.js';

const LINES = ['end.1', 'end.2', 'end.3', 'end.mia', 'end.luke', 'end.4', 'end.daddy', 'end.5', 'end.6', 'end.7'];

export function enter(app, { page = null } = {}) {
  const s = baseScene(app, { place: 'nave', name: 'ending', variant: 'Wake', windowBtn: false, sound: true, progress: 1, painter: (a, o) => nave.paint(a, { ...o, rose: false }) });
  app.sound.setRoom(6);
  if (!app.save.heart && app.save.done.p18) { const a = app.save.done.p18; app.commit({ heart: { notes: [...a.notes], lens: [], chords: [...(a.chords || [])], order: [] } }); }
  app.commit({ scene: 'ending', chapter: 7 });
  let i = Math.max(0, Math.min(LINES.length - 1, page ?? app.save.page ?? 0));
  const text = document.createElement('div'); text.className = 'story-text'; text.setAttribute('aria-live', 'polite'); s.hud.appendChild(text);
  const roseEl = document.createElement('div'); roseEl.className = 'rose-big'; s.content.appendChild(roseEl);
  const door = document.createElement('div'); door.className = 'sidedoor'; s.content.appendChild(door);
  const family = ['mommy', 'daddy', 'mia', 'luke'].map((id, k) => { const el = personEl(id, k % 2 ? 'stand' : 'hands'); s.content.appendChild(el); return el; });
  const girl = girlEl('back'); const pip = pipEl('idle'); s.content.append(girl, pip);
  const next = primary({ id: 'next', label: 'Next', icon: 'nextDark' }); s.hud.appendChild(next);
  const finals = [primary({ id: 'stay', label: 'Stay and look', icon: 'stay' }), primary({ id: 'free', label: 'Free play', icon: 'free' }), primary({ id: 'again', label: 'Begin the story again', icon: 'again' })];
  finals.forEach((b) => { b.classList.add('plain', 'rest-btn'); b.style.display = 'none'; s.hud.appendChild(b); });
  press(next, () => go(i + 1));
  press(finals[0], () => app.go('window', { from: 'title' })); press(finals[1], () => app.go('free', { from: 'title' }));
  press(finals[2], () => { app.overlayHandle = openConfirm(app, { onYes: () => { app.replaceSave(newStory(app.save)); app.commit({ started: true, chapter: 1, scene: 'story', page: 0 }); app.go('story', { page: 0 }); }, onKeep: () => {} }); });
  let finalShown = false;
  function drawRose(flare = null) { const size = roseEl.clientWidth || 400; roseEl.innerHTML = roseSvg(app.save, { size, frame: true, flare }); s.light.setPanes(s.roseWin ?? 0, roseLightPanes(app.save)); }
  function playSong() {
    const h = app.save.heart; if (!h) return;
    const info = paneInfo('p18', h); const sch = schedule(info.notes, info.notes.map(() => 1), 84);
    for (const e of sch) app.sound.note(e.note, { dur: e.dur * 1.4, at: e.at, gain: 0.9 });
    (h.chords || []).forEach((c, k) => app.sound.chord(c, { dur: 2.2, at: k * 2 * 0.714, soft: true }));
    void CHORDS;
  }
  function go(n) {
    if (n >= LINES.length) { showFinal(); return; }
    i = n; app.commit({ page: i }); show();
  }
  function show() {
    app.say(LINES[i], text);
    if (i === 0) { playSong(); drawRose(null); }
    if (i === 1) { drawRose('heart'); app.sound.fanfare('ending'); family.forEach((f) => { f.dataset.state = 'glad'; app.after(1400, () => { f.dataset.state = 'hands'; }); }); }
    if (i === 5) family[0].dataset.state = 'glad';
    if (i === 8) { girl.dataset.state = 'back'; }
    if (i === LINES.length - 1) { app.after(4200, () => showFinal()); }
  }
  function showFinal() {
    if (finalShown) return; finalShown = true; next.style.display = 'none'; finals.forEach((b) => { b.style.display = ''; });
    s.onLayout?.();
  }
  s.onLayout = () => {
    const u = app.frame.u; const m = app.frame.mode; const W = app.W; const H = app.H;
    const size = Math.min(W * (m === 'land' ? 0.46 : 0.88), (m === 'land' ? H * 0.72 : H * 0.5) * 620 / 656);
    const rx = m === 'land' ? W * 0.42 : W / 2; const rtop = (m === 'land' ? 14 * u : 20 * u) + 36 * size / 620;
    Object.assign(roseEl.style, { left: `${rx - size / 2}px`, top: `${rtop - 36 * size / 620}px`, width: `${size}px`, height: `${size * 656 / 620}px` });
    const spec = s.painted.light; s.roseWin = spec.windows.length; spec.windows.push({ rect: { x: rx - size / 2, y: rtop, w: size, h: size }, bloom: ['rgba(255,214,150,.42)', 'rgba(255,150,120,.16)'], panes: [] });
    spec.floor = { x: rx - size * 0.8, y: H * 0.5, w: size * 1.6, h: H * 0.6 }; spec.tint = '#FFD9A0'; s.light.set(spec); drawRose(null);
    // the side door at the right, standing open on the morning, with the four in it
    const dw = (m === 'phone' ? 150 : m === 'land' ? 250 : 270) * u; const dh = (m === 'land' ? 300 : m === 'phone' ? 180 : 250) * u; const dx = m === 'land' ? W - dw - 24 * u : W - dw - 14 * u; const dy = m === 'land' ? H * 0.42 : H * (m === 'port' ? 0.5 : 0.44);
    Object.assign(door.style, { left: `${dx}px`, top: `${dy}px`, width: `${dw}px`, height: `${dh}px` });
    const fh = 140 * u * (m === 'phone' ? 0.8 : 1); const fw = fh * 0.55;
    family.forEach((el, k) => { const x = dx + (dw - 4 * fw) / 2 + k * fw; const y = dy + dh - fh - 6 * u; Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${fw}px`, height: `${fh}px`, zIndex: String(k < 2 ? 4 : 3) }); });
    const gh = (m === 'land' ? 230 : m === 'port' ? 250 : 170) * u; const gw = gh * 0.62; const gx = W * 0.14; const thS = (m === 'phone' ? 124 : 100) * u; const gy = m === 'land' ? H - gh - 110 * u : H - gh - (finalShown ? 3 * 84 * u + 2 * 18 * u + thS + 30 * u : 96 * u + thS + 28 * u);
    Object.assign(girl.style, { left: `${gx}px`, top: `${gy}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; Object.assign(pip.style, { left: `${gx + gw * 0.95}px`, top: `${gy + gh - ps * 1.2}px`, width: `${ps}px`, height: `${ps * 0.96}px` });
    const nw = 220 * u; const nh = 96 * u;
    Object.assign(next.style, { left: `${W - 24 * u - nw}px`, top: `${H - 24 * u - nh}px`, width: `${nw}px`, height: `${nh}px`, minWidth: '0' });
    const bh = 84 * u; const bw = 220 * u; const gap = 18 * u;
    if (m === 'land') finals.forEach((b, k) => Object.assign(b.style, { left: `${W - 24 * u - 3 * bw - 2 * gap + k * (bw + gap)}px`, top: `${H - 24 * u - bh}px`, width: `${bw}px`, height: `${bh}px`, minWidth: '0' }));
    else { const bw2 = Math.min(W - 48 * u, 320 * u); finals.forEach((b, k) => Object.assign(b.style, { left: `${W - 24 * u - bw2}px`, top: `${H - 24 * u - bh - (2 - k) * (bh + gap)}px`, width: `${bw2}px`, height: `${bh}px`, minWidth: '0' })); }
    const th = (m === 'land' ? 90 : m === 'phone' ? 124 : 100) * u; const sx = 24 * u + (m === 'land' ? 0 : 0);
    if (finalShown && m !== 'land') Object.assign(text.style, { left: `${24 * u}px`, top: `${H - 24 * u - 3 * bh - 2 * gap - th - 14 * u}px`, width: `${W - 48 * u}px`, height: `${th}px` });
    else if (m === 'land') Object.assign(text.style, { left: `${sx + 100 * u}px`, top: `${H - 24 * u - th}px`, width: `${W - sx - 100 * u - (finalShown ? 3 * bw + 2 * gap + 40 * u : nw + 40 * u)}px`, height: `${th}px` });
    else Object.assign(text.style, { left: `${24 * u}px`, top: `${H - 24 * u - nh - th - 14 * u}px`, width: `${W - 48 * u}px`, height: `${th}px` });
  };
  s.hookState = () => ({ screen: app.overlay || 'ending', page: i, final: finalShown });
  s.rectOf = (t) => { const e = typeof t === 'string' ? ({ next, stay: finals[0], free: finals[1], again: finals[2], home: s.buttons.home }[t]) : null; if (!e || e.style.display === 'none') return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
  s.nextAction = () => { const r = s.rectOf(finalShown ? 'stay' : 'next'); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why: 'on' } : null; };
  s.solution = () => null;
  const ps = s.start; s.start = () => { ps(); girl.dataset.state = 'back'; show(); };
  return s;
}
