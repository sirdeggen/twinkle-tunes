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

const LINES = ['end.1', 'end.2', 'end.3', 'end.mia', 'end.luke', 'end.4', 'end.daddy', 'end.5', 'end.6', 'end.7'];

export function enter(app, { page = null } = {}) {
  const s = baseScene(app, { place: 'nave', name: 'ending', variant: 'Wake', windowBtn: false, sound: true, progress: 1, painter: (a, o) => nave.paint(a, { ...o, rose: false }) });
  app.sound.setRoom(6);
  if (!app.save.heart && app.save.done.p18) { const a = app.save.done.p18; app.commit({ heart: { notes: [...a.notes], lens: [], chords: [...(a.chords || [])], order: [] } }); }
  app.commit({ scene: 'ending', chapter: 7 });
  let i = Math.max(0, Math.min(LINES.length - 1, page ?? app.save.page ?? 0));
  const text = document.createElement('div'); text.className = 'story-text'; text.setAttribute('aria-live', 'polite'); s.hud.appendChild(text);
  const roseEl = document.createElement('div'); roseEl.className = 'rose-big'; s.content.appendChild(roseEl);
  const dawnEl = document.createElement('div'); dawnEl.className = 'dawn'; s.content.appendChild(dawnEl);
  const door = document.createElement('div'); door.className = 'sidedoor'; s.content.appendChild(door);
  const family = ['mommy', 'daddy', 'mia', 'luke'].map((id, k) => { const el = personEl(id, k % 2 ? 'stand' : 'hands'); s.content.appendChild(el); return el; });
  const girl = girlEl('back'); const pip = pipEl('idle'); s.content.append(girl, pip);
  const next = primary({ id: 'next', label: 'Next', icon: 'nextDark' }); s.hud.appendChild(next);
  const finals = [primary({ id: 'stay', label: 'Stay and look', icon: 'stay' }), primary({ id: 'free', label: 'Free play', icon: 'free' }), primary({ id: 'again', label: 'Begin again', icon: 'again' })];
  finals.forEach((b) => { b.classList.add('plain', 'rest-btn'); b.style.display = 'none'; s.hud.appendChild(b); });
  press(next, () => go(i + 1));
  press(finals[0], () => app.go('window', { from: 'title' })); press(finals[1], () => app.go('free', { from: 'title' }));
  press(finals[2], () => { app.overlayHandle = openConfirm(app, { onYes: () => { app.replaceSave(newStory(app.save)); app.commit({ started: true, chapter: 1, scene: 'story', page: 0 }); app.go('story', { page: 0 }); }, onKeep: () => {} }); });
  let finalShown = false;
  function drawRose(flare = null) {
    const size = roseEl.clientWidth || 400; roseEl.innerHTML = roseSvg(app.save, { size, frame: true, flare });
    // the light climbs through the window over the first pages: more panes throw colour on the floor and the people
    const all = roseLightPanes(app.save); const n = Math.max(1, Math.ceil(all.length * Math.min(1, (i + 1) / 5)));
    s.light.setPanes(s.roseWin ?? 0, all.slice(0, n));
  }
  function dawn() {
    const k = Math.min(1, i / 8);
    s.el.style.setProperty('--dawn', k.toFixed(2)); s.el.dataset.page = String(i);
    door.classList.toggle('open', i >= 3); family.forEach((f) => f.classList.toggle('in', i >= 3));
  }
  function playSong() {
    const h = app.save.heart; if (!h) return;
    const info = paneInfo('p18', h); const sch = schedule(info.notes, info.notes.map(() => 1), 84);
    for (const e of sch) app.sound.note(e.note, { dur: e.dur * 1.4, at: e.at, gain: 0.9 });
    (h.chords || []).forEach((c, k) => app.sound.chord(c, { dur: 2.2, at: k * 2 * 0.714, soft: true }));
  }
  function go(n) {
    if (n >= LINES.length) { showFinal(); return; }
    i = n; app.commit({ page: i }); show();
  }
  function show() {
    app.say(LINES[i], text); dawn(); drawRose(i === 1 ? 'heart' : null);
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
    // the bottom band belongs to the words and the buttons; the picture stands on the floor line above it
    const bh = 84 * u; const gap = 14 * u; const th = (m === 'phone' ? 156 : m === 'land' ? 96 : 100) * u; const nw = 220 * u; const nh = 96 * u;
    const rowBtns = m !== 'phone'; const btnBlock = rowBtns ? bh : 2 * bh + 10 * u;
    const floorLine = H - 24 * u - btnBlock - gap - th - 18 * u;
    // buttons
    const bw3 = Math.min(250 * u, (W - 48 * u - 2 * gap) / 3);
    if (rowBtns) finals.forEach((b, k) => Object.assign(b.style, { left: `${(W - 3 * bw3 - 2 * gap) / 2 + k * (bw3 + gap)}px`, top: `${H - 24 * u - bh}px`, width: `${bw3}px`, height: `${bh}px`, minWidth: '0' }));
    else { const hw = (W - 48 * u - 10 * u) / 2; Object.assign(finals[0].style, { left: `${24 * u}px`, top: `${H - 24 * u - 2 * bh - 10 * u}px`, width: `${hw}px`, height: `${bh}px`, minWidth: '0' }); Object.assign(finals[1].style, { left: `${24 * u + hw + 10 * u}px`, top: `${H - 24 * u - 2 * bh - 10 * u}px`, width: `${hw}px`, height: `${bh}px`, minWidth: '0' }); Object.assign(finals[2].style, { left: `${24 * u}px`, top: `${H - 24 * u - bh}px`, width: `${W - 48 * u}px`, height: `${bh}px`, minWidth: '0' }); }
    Object.assign(next.style, { left: `${W - 24 * u - nw}px`, top: `${H - 24 * u - nh}px`, width: `${nw}px`, height: `${nh}px`, minWidth: '0' });
    // the words: one band above the buttons, never over the picture
    const ty = finalShown ? H - 24 * u - btnBlock - gap - th : H - 24 * u - nh - th - gap + (m === 'land' ? nh - th : 0);
    const tw = !finalShown && m === 'land' ? W - 48 * u - nw - gap : W - 48 * u;
    Object.assign(text.style, { left: `${24 * u}px`, top: `${m === 'land' && !finalShown ? H - 24 * u - th : ty}px`, width: `${tw}px`, height: `${th}px` });
    // the window set in its arch, with the light climbing through it
    const top0 = (m === 'land' ? 14 : 92) * u; const artH = floorLine - top0;
    const size = Math.min(W * (m === 'land' ? 0.5 : m === 'port' ? 0.74 : 0.8), artH * (m === 'land' ? 0.98 : m === 'port' ? 0.74 : 0.74) * 620 / 656);
    const rx = m === 'land' ? W * 0.4 : W / 2; const rtop = top0 + 36 * size / 620;
    Object.assign(roseEl.style, { left: `${rx - size / 2}px`, top: `${rtop - 36 * size / 620}px`, width: `${size}px`, height: `${size * 656 / 620}px` });
    const spec = s.painted.light; s.roseWin = spec.windows.length; spec.windows.push({ rect: { x: rx - size / 2, y: rtop, w: size, h: size }, bloom: ['rgba(255,214,150,.5)', 'rgba(255,150,120,.2)'], panes: [] });
    spec.floor = { x: rx - size * 0.9, y: floorLine - size * 0.5, w: size * 1.8, h: Math.max(size * 0.9, H - floorLine + size * 0.3) }; spec.tint = '#FFD9A0'; s.light.set(spec); drawRose(null);
    // the side door on the morning, and the family: parents taller than the children, each in their own pose
    const dw = (m === 'land' ? 250 : m === 'phone' ? 150 : 250) * u; const dh = (m === 'land' ? 330 : m === 'phone' ? 190 : 290) * u;
    const dx = W - dw - (m === 'land' ? 30 : 12) * u; const dy = floorLine - dh;
    Object.assign(door.style, { left: `${dx}px`, top: `${dy}px`, width: `${dw}px`, height: `${dh}px` });
    const kid = Math.min(dh * 0.5, 160 * u); const par = kid * 1.36; const hs = [par, par, kid, kid]; const xs = [0.08, 0.34, 0.6, 0.78];
    family.forEach((el, k) => { const fh = hs[k]; const fw = fh * 0.55; const x = dx + dw * xs[k] - fw * 0.3; const y = floorLine - fh + (k >= 2 ? 10 * u : 0); Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${fw}px`, height: `${fh}px`, zIndex: String(k >= 2 ? 5 : 3) }); });
    const gh = Math.min(floorLine - 10 * u - (m === 'land' ? 0 : size * 0.75), (m === 'land' ? 300 : m === 'port' ? 300 : 190) * u); const gw = gh * 0.62; const gx = m === 'land' ? W * 0.06 : W * (m === 'phone' ? 0.04 : 0.1); const gy = floorLine - gh + 8 * u;
    Object.assign(girl.style, { left: `${gx}px`, top: `${gy}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; Object.assign(pip.style, { left: `${gx + gw * 0.95}px`, top: `${gy + gh - ps * 1.2}px`, width: `${ps}px`, height: `${ps * 0.96}px` });
  };
  s.hookState = () => ({ screen: app.overlay || 'ending', page: i, final: finalShown });
  s.rectOf = (t) => { const e = typeof t === 'string' ? ({ next, stay: finals[0], free: finals[1], again: finals[2], home: s.buttons.home }[t]) : null; if (!e || e.style.display === 'none') return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
  s.nextAction = () => { const r = s.rectOf(finalShown ? 'stay' : 'next'); return r ? { type: 'tap', at: { x: r.cx, y: r.cy }, why: 'on' } : null; };
  s.solution = () => null;
  const ps = s.start; s.start = () => { ps(); girl.dataset.state = 'back'; show(); };
  return s;
}
