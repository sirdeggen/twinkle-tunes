// The Window: the rose window she has built, big, with its floor of colour. Tap a pane to hear the tune she made.
import { baseScene, press } from './base.js';
import * as naveP from './places/nave.js';
import { tile } from '../view/hud.js';
import { pipEl } from '../view/pip.js';
import { roseSvg, roseLightPanes, paneInfo } from '../view/rose.js';
import { PUZZLES } from '../data/puzzles.js';
import { paneSchedule } from '../logic/music.js';
import { CHORDS } from '../data/puzzles.js';

export function enter(app, { from = 'title' } = {}) {
  const s = baseScene(app, { place: 'nave', painter: (a, o) => naveP.paint(a, { ...o, rose: false }), name: 'window', variant: 'Wake', title: 'The Window', windowBtn: false, progress: 1 });
  const ask = document.createElement('div'); ask.className = 'ask static'; ask.innerHTML = '<span class="ask-text" aria-live="polite"></span>';
  const askText = ask.querySelector('.ask-text'); s.hud.appendChild(ask);
  const roseEl = document.createElement('div'); roseEl.className = 'rose-big window'; s.content.appendChild(roseEl);
  const pip = pipEl('idle'); s.content.appendChild(pip);
  const free = tile({ id: 'free', label: 'Free play', icon: 'free', size: 84, outside: true });
  const again = tile({ id: 'again', label: 'Play again', icon: 'again', size: 84, outside: true }); again.style.display = 'none';
  const back = tile({ id: 'back', label: 'Back', icon: 'back', size: 84, outside: true });
  s.hud.append(free, again, back);
  let sel = null; let flare = null;
  press(free, () => app.go('free', { from: 'window' }));
  press(back, () => leave());
  press(again, () => { if (!sel) return; app.commit({ replay: { puzzle: sel, work: { notes: [], lens: [], chords: [], order: [], hints: 0 } } }); app.go('puzzle', { id: sel, replay: true, fresh: true }); });
  function leave() {
    if (from === 'rest') app.go('rest', { chapter: Math.min(6, app.save.chapter) });
    else if (from === 'free') app.go('free', { from: 'title' });
    else if (from === 'title') app.go('title');
    else app.resume();
  }
  function drawRose() {
    const size = roseEl.clientWidth || 500;
    roseEl.innerHTML = roseSvg(app.save, { size, frame: true, flare });
    const svg = roseEl.querySelector('svg');
    svg.addEventListener('pointerdown', (e) => { const t = e.target.closest?.('[data-pane]'); if (t) tapPane(t.dataset.pane); });
    s.light.setPanes(s.roseWin, roseLightPanes(app.save));
  }
  function tapPane(id) {
    let ans = null; let pid = id;
    if (id.startsWith('song')) { ans = app.save.songs[Number(id.slice(4))]; pid = 'p09'; } else if (id === 'heart') { ans = app.save.heart; pid = 'p18'; } else ans = app.save.done[id];
    if (!ans) { roseEl.classList.remove('shimmer'); void roseEl.offsetWidth; roseEl.classList.add('shimmer'); sel = null; again.style.display = 'none'; return; }
    const info = paneInfo(pid, ans);
    flare = id; drawRose(); app.after(1400, () => { flare = null; drawRose(); });
    if (info.kind === 'chord' || info.kind === 'harmonise' || info.kind === 'great') {
      if (info.kind === 'chord') info.notes.forEach((d) => app.sound.note(d, { dur: 1.4, vel: 0.6 }));
      else (ans.chords || []).forEach((c, k) => app.sound.chord(c, { dur: 1.2, at: k * 1.2, soft: true }));
      if (info.kind === 'great') paneSchedule(info).forEach((e) => app.sound.note(e.note, { dur: e.dur, at: e.at }));
    } else paneSchedule(info).forEach((e) => app.sound.note(e.note, { dur: e.dur, at: e.at }));
    sel = id.startsWith('song') || id === 'heart' ? null : id;
    again.style.display = sel ? '' : 'none';
    void CHORDS; void PUZZLES;
  }
  s.onLayout = () => {
    const u = app.frame.u; const mode = app.frame.mode; const W = app.W; const H = app.H;
    const bhT = 106 * u; const askH = (mode === 'land' ? 76 : mode === 'phone' ? 104 : 78) * u;
    let size; let rtop;
    if (mode === 'land') { const top = app.rect('ask').y + askH + 10 * u; size = Math.min(Math.min(W, H) * 0.74, (H - bhT - 24 * u - 12 * u - top) * 620 / 656); rtop = top + 36 * size / 620; app.at(ask, app.ref(124, 66, 696, 76)); }
    else { const top = 30 * u; const avail = H - bhT - 24 * u - 12 * u - top - askH - 12 * u; size = Math.min(W * 0.84, avail * 620 / 656); rtop = top + 36 * size / 620 + 6; app.at(ask, { x: 24 * u, y: rtop + size * 1.02 + 8 * u, w: W - 48 * u, h: askH }); }
    const cy = rtop + size / 2;
    Object.assign(roseEl.style, { left: `${W / 2 - size / 2}px`, top: `${rtop - 36 * size / 620}px`, width: `${size}px`, height: `${size * 656 / 620}px` });
    const spec = s.painted.light; s.roseWin = spec.windows.length;
    spec.windows.push({ rect: { x: W / 2 - size / 2, y: cy - size / 2, w: size, h: size }, bloom: ['rgba(255,200,140,.32)', 'rgba(140,80,220,.14)'], panes: [] });
    spec.floor = { x: W / 2 - size * 0.7, y: H * 0.6, w: size * 1.4, h: H * 0.5 }; s.light.set(spec);
    drawRose();
    const bw = 84 * u; const bh = 106 * u; const gap = 24 * u;
    const row = [free, again, back]; const rowW = 3 * bw + 2 * gap;
    if (mode === 'land') row.forEach((b, i) => Object.assign(b.style, { left: `${W / 2 - rowW / 2 + i * (bw + gap)}px`, top: `${H - 24 * u - bh}px`, width: `${bw}px`, height: `${bh}px` }));
    else row.forEach((b, i) => Object.assign(b.style, { left: `${W / 2 - rowW / 2 + i * (bw + gap)}px`, top: `${H - 24 * u - bh}px`, width: `${bw}px`, height: `${bh}px` }));
    const ps = 90 * u; Object.assign(pip.style, { left: `${W - 24 * u - ps - 10 * u}px`, top: `${H - 24 * u - bh - ps}px`, width: `${ps}px`, height: `${ps * 0.96}px` });
  };
  s.hookState = () => ({ screen: 'window', from });
  s.rectOf = (t) => { const e = { free, again, back, home: s.buttons.home }[t]; if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 } : null; };
  s.nextAction = () => { const r = s.rectOf('back'); return { type: 'tap', at: { x: r.cx, y: r.cy }, why: 'back' }; };
  s.solution = () => null;
  const ps = s.start; s.start = () => { ps(); app.say('window.1', askText); };
  return s;
}
