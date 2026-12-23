// The resting scene at the end of a chapter: the window so far, the floor full of its colours,
// and three equal choices. Nothing starts by itself.
import { baseScene, press } from './base.js';
import { primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { creatureEl, sing } from '../view/creature.js';
import { roseSvg, roseLightPanes } from '../view/rose.js';
import { chapterOf, MEND, MEND_BPM } from '../data/chapters.js';
import { creatureById } from '../data/creatures.js';
import { schedule } from '../logic/music.js';
import { afterRest, pauseDue } from '../logic/flow.js';

export function enter(app, { chapter = null } = {}) {
  const n = chapter || Math.min(6, app.save.chapter);
  const ch = chapterOf(n);
  const s = baseScene(app, { place: ch.place, name: 'rest', variant: 'Wake', title: ch.title, windowBtn: false, progress: 1 });
  app.commit({ scene: 'rest', chapter: n, puzzle: null });
  app.sound.setRoom(n);
  app.sitting = app.sitting || new Set(); app.sitting.add(n);
  const ask = document.createElement('div'); ask.className = 'ask static'; ask.innerHTML = '<span class="ask-text" aria-live="polite"></span>';
  const askText = ask.querySelector('.ask-text'); s.hud.appendChild(ask);
  const roseEl = document.createElement('div'); roseEl.className = 'rose-big'; s.content.appendChild(roseEl);
  const girl = girlEl('sitting'); const pip = pipEl('idle'); s.content.append(girl, pip);
  const btns = [
    primary({ id: 'stay', label: 'Stay and look', icon: 'stay' }), primary({ id: 'nextChapter', label: 'Next chapter', icon: 'nextChapter' }), primary({ id: 'free', label: 'Free play', icon: 'free' }),
  ];
  btns.forEach((b) => { b.classList.add('plain', 'rest-btn'); s.hud.appendChild(b); });
  press(btns[0], () => app.go('window', { from: 'rest' })); press(btns[2], () => app.go('free', { from: 'rest' }));
  press(btns[1], () => {
    const nx = afterRest(n);
    if (nx.scene === 'ending') { app.commit({ scene: 'ending', chapter: 7, page: 0 }); app.go('ending'); return; }
    app.commit({ scene: nx.chapter === 6 ? 'story' : 'choice', chapter: nx.chapter, puzzle: null, page: 0 });
    app.go('opening', { chapter: nx.chapter });
  });
  // the friend who waited
  const pair = ch.pair; const first = app.save.choices[`c${n}`];
  const waitId = pair && first ? (first === pair.loud ? pair.soft : pair.loud) : null;
  const waited = waitId ? creatureById(waitId) : null;
  let friend = null;
  if (waited) {
    friend = creatureEl(waited.degree, { size: 110, state: app.save.mended[`c${n}`] ? 'idle' : 'thinking' });
    friend.classList.add('waiting'); friend.setAttribute('role', 'button'); friend.tabIndex = 0; friend.setAttribute('aria-label', `${waited.name}, waiting quietly. Tap to hear.`);
    s.content.appendChild(friend);
    press(friend, () => mend(), { repeat: false });
  }
  const dim = document.createElement('div'); dim.className = 'lantern-dim'; s.hud.appendChild(dim);

  function mend() {
    if (!waited) return;
    const sch = schedule(MEND[waited.id], MEND[waited.id].map((_, i, a) => (i === a.length - 1 ? 2 : 1)), MEND_BPM);
    for (const e of sch) { app.sound.note(e.note, { dur: e.dur, at: e.at }); app.after(e.at * 1000, () => sing(friend, e.dur * 1000, 'idle')); }
    friend.classList.remove('wiggle');
    if (!app.save.mended[`c${n}`]) {
      app.commit({ mended: { ...app.save.mended, [`c${n}`]: true } });
      app.after(sch[sch.length - 1].at * 1000 + 700, () => { app.say('rest.thanks', askText); girl.dataset.state = 'sitting'; pip.dataset.state = 'glad'; app.after(1000, () => { pip.dataset.state = 'idle'; }); drawRose(true); });
    } else app.say('rest.thanks', askText);
  }
  function drawRose(flare = false) {
    const size = roseEl.clientWidth || 500;
    roseEl.innerHTML = roseSvg(app.save, { size, frame: true, flare: flare ? 'none' : null });
    s.light.setPanes(s.roseWin, roseLightPanes(app.save));
  }
  s.onLayout = () => {
    const u = app.frame.u; const mode = app.frame.mode; const W = app.W; const H = app.H;
    const bh0 = 84 * u; const stackH = mode === 'land' ? bh0 + 24 * u : 3 * bh0 + 2 * 18 * u + 24 * u;
    const askH = mode === 'land' ? 76 * u : mode === 'phone' ? 104 * u : 78 * u;
    let size; let rtop; const rcx = mode === 'land' ? W * 0.56 : W / 2;
    if (mode === 'land') { const top = app.rect('ask').y + askH + 26 * u; size = Math.min(Math.min(W, H) * 0.74, (H - stackH - 12 * u - top) * 620 / 656); rtop = top + 36 * size / 620; app.at(ask, app.ref(124, 66, 696, 76)); }
    else { const top = 72 * u; const avail = H - stackH - top - askH - 20 * u; size = Math.min(W * 0.82, avail * 620 / 656); rtop = top + 36 * size / 620 + 6; app.at(ask, { x: 24 * u, y: rtop + size * 1.02 + 8 * u, w: W - 48 * u, h: askH }); }
    Object.assign(roseEl.style, { left: `${rcx - size / 2}px`, top: `${rtop - 36 * size / 620}px`, width: `${size}px`, height: `${size * 656 / 620}px` });
    // the glow of the window on the stone behind it comes from the light canvas (see below)
    const spec = s.painted.light;
    { s.roseWin = spec.windows.length; spec.windows.push({ rect: { x: rcx - size / 2, y: rtop, w: size, h: size }, bloom: ['rgba(255,200,140,.3)', 'rgba(140,80,220,.14)'], panes: [] }); spec.floor = { x: rcx - size * 0.7, y: H * 0.55, w: size * 1.4, h: H * 0.5 }; s.light.set(spec); }
    drawRose();
    const bw = 220 * u; const bh = 84 * u; const gap = 18 * u;
    if (mode === 'land') btns.forEach((b, i) => Object.assign(b.style, { left: `${W - 24 * u - 3 * bw - 2 * gap + i * (bw + gap)}px`, top: `${H - 24 * u - bh}px`, width: `${bw}px`, height: `${bh}px`, minWidth: '0' }));
    else { const bw2 = Math.min(W - 48 * u, 320 * u); btns.forEach((b, i) => Object.assign(b.style, { left: `${W - 24 * u - bw2}px`, top: `${H - 24 * u - bh - (2 - i) * (bh + gap)}px`, width: `${bw2}px`, height: `${bh}px`, minWidth: '0' })); }
    const gh = (mode === 'land' ? 230 : mode === 'port' ? 250 : 150) * u; const gw = gh * 0.62;
    const gx = mode === 'phone' ? 8 : 40 * u; const gy = H - gh - 20 * u;
    Object.assign(girl.style, { left: `${gx}px`, top: `${gy}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.3; Object.assign(pip.style, { left: `${gx + gw * 0.95}px`, top: `${gy + gh - ps * 1.0}px`, width: `${ps}px`, height: `${ps * 0.96}px` });
    if (friend) { const fs = (mode === 'phone' ? 80 : 120) * u; Object.assign(friend.style, { width: `${fs}px`, height: `${fs}px`, left: `${mode === 'land' ? gx + gw + 24 * u : gx + gw + (mode === 'phone' ? 40 : 90) * u}px`, top: `${mode === 'land' ? H - 24 * u - 84 * u - 12 * u - fs : gy + gh - fs - 6 * u}px` }); friend.style.setProperty('--sz', `${fs}px`); }
  };
  s.hookState = () => ({ screen: 'rest', chapter: n, mended: !!app.save.mended[`c${n}`], waiting: waited?.id || null });
  s.rectOf = (t) => {
    const e = { stay: btns[0], nextChapter: btns[1], free: btns[2], home: s.buttons.home, friend }[t]; if (!e) return null;
    const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 };
  };
  s.nextAction = () => { const r = s.rectOf('nextChapter'); return { type: 'tap', at: { x: r.cx, y: r.cy }, why: 'next chapter' }; };
  s.solution = () => null;
  const ps = s.start;
  s.start = () => {
    ps(); app.say(`c${n}.rest`, askText);
    if (n === 1) app.after(3600, () => { if (app.screen === 'rest') app.say('c1.scale', askText); });
    if (waited && !app.save.mended[`c${n}`]) app.after(6200, () => { if (app.screen === 'rest') { app.say('rest.mend', askText); friend.classList.add('wiggle'); } });
    if (pauseDue(app.sitting, n, app.pauseOffered)) { app.after(waited ? 12000 : 7400, () => { if (app.screen === 'rest') { app.pauseOffered = true; app.say('rest.pause', askText); dim.classList.add('on'); pip.dataset.state = 'asleep'; } }); }
    app.sound.fanfare?.('rest');
  };
  return s;
}
