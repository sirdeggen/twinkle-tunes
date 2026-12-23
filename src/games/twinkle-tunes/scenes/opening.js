// The start of a chapter: a line of narration and, in Chapters 2 to 5, two friends call at once,
// one loud, one soft. She chooses whom to hear first. Both lead to the same puzzles.
import { baseScene, press } from './base.js';
import { primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { creatureEl, sing } from '../view/creature.js';
import { chapterOf } from '../data/chapters.js';
import { creatureById } from '../data/creatures.js';
import { chapterOpening, firstPuzzle, INTRO } from '../logic/flow.js';
import { archPath } from './places/shared.js';
import { LEAD } from '../view/glass.js';

/** The recess a calling friend stands in: a pointed arch of stone lit from within, bright and hard for the loud friend, a candle's worth for the soft one. */
function nicheSvg(hex, who) {
  const loud = who === 'loud'; const d = archPath(8, 92, 8, 58, 104); const id = `fn-${who}`;
  return `<svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true" overflow="visible"><defs><radialGradient id="${id}" cx="50%" cy="62%" r="66%"><stop offset="0" stop-color="${hex}" stop-opacity="${loud ? 0.9 : 0.42}"/><stop offset=".55" stop-color="${hex}" stop-opacity="${loud ? 0.3 : 0.12}"/><stop offset="1" stop-color="#0A0918" stop-opacity=".92"/></radialGradient></defs><path d="${d}" fill="#0E0C22"/><path d="${d}" fill="url(#${id})" stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#B8B4E0" stroke-width="1.6" opacity="${loud ? 0.5 : 0.25}" transform="translate(1.4 1.4) scale(.97)" style="transform-origin:50px 60px"/><rect x="1" y="104" width="98" height="13" rx="2" fill="#5A5890" stroke="${LEAD}" stroke-width="4"/><path d="M5 108 H95" stroke="#C9C6EE" stroke-width="1.6" opacity=".55"/></svg>`;
}

export function enter(app, { chapter = null } = {}) {
  const n = chapter || Math.min(6, app.save.chapter);
  const ch = chapterOf(n); const open = chapterOpening(n);
  const s = baseScene(app, { place: ch.place, name: 'opening', variant: 'Wake', title: ch.title, progress: 0 });
  app.commit({ scene: 'choice', chapter: n, puzzle: null });
  app.sound.setRoom(n);
  const ask = document.createElement('div'); ask.className = 'ask static'; ask.innerHTML = '<span class="ask-text" aria-live="polite"></span>';
  const askText = ask.querySelector('.ask-text'); s.hud.appendChild(ask);
  const girl = girlEl('listening'); const pip = pipEl('idle'); s.content.append(girl, pip);
  const next = primary({ id: 'next', label: 'Next', icon: 'nextDark' }); next.style.display = open.choice ? 'none' : ''; s.hud.appendChild(next);
  let friends = null; let chosen = null;
  if (open.choice) {
    const mk = (id, who) => {
      const c = creatureById(id);
      const w = document.createElement('div'); w.className = `friend ${who}`; w.setAttribute('role', 'button'); w.tabIndex = 0; w.setAttribute('aria-label', `${c.name}, calls ${who === 'loud' ? 'loudly' : 'softly'}`);
      const niche = document.createElement('div'); niche.className = 'f-niche'; niche.innerHTML = nicheSvg(c.hex, who); w.appendChild(niche);
      const el = creatureEl(c.degree, { size: 150 }); w.appendChild(el);
      const tag = document.createElement('span'); tag.className = 'friend-tag'; tag.textContent = c.name; w.appendChild(tag);
      s.content.appendChild(w); press(w, () => pick(id), { repeat: false });
      return { id, c, w, el, who, niche };
    };
    friends = { loud: mk(ch.pair.loud, 'loud'), soft: mk(ch.pair.soft, 'soft') };
  }
  const ribbons = document.createElement('div'); ribbons.className = 'ribbons'; s.content.appendChild(ribbons);

  const heard = new Set();
  function pick(id) {
    if (chosen) return;
    const f = id === ch.pair.loud ? friends.loud : friends.soft;
    sing(f.el, 900); app.sound.note(f.c.degree, { dur: 1.2, vel: f.who === 'loud' ? 1 : 0.5 });
    // the first tap on a friend only lets her hear that friend; the second goes with it, so she has listened before she chooses
    if (!heard.has(id)) { heard.add(id); if (heard.size === 1) { const o = id === ch.pair.loud ? friends.soft : friends.loud; app.after(1100, () => { if (app.screen === 'opening' && !chosen) { app.sound.note(o.c.degree, { dur: 1.2, vel: o.who === 'loud' ? 1 : 0.4 }); sing(o.el, 900); } }); } return; }
    chosen = id;
    app.commit({ choices: { ...app.save.choices, [`c${n}`]: id }, scene: 'puzzle', puzzle: firstPuzzle(n), work: { notes: [], lens: [], chords: [], order: [], hints: 0 } });
    app.after(900, () => app.go('puzzle', { id: firstPuzzle(n), intro: INTRO[firstPuzzle(n)] || null }));
  }
  function goOn() {
    app.commit({ scene: 'puzzle', puzzle: firstPuzzle(n) });
    app.go('puzzle', { id: firstPuzzle(n), intro: INTRO[firstPuzzle(n)] || null });
  }
  press(next, goOn);
  s.onLayout = () => {
    const u = app.frame.u; const mode = app.frame.mode; const W = app.W; const H = app.H;
    app.at(ask, app.askRect());
    const ar = mode === 'land' ? app.ref(392, 470, 240, 270) : mode === 'port' ? app.ref(264, 640, 240, 290) : app.ref(120, 560, 150, 250);
    const gh = ar.h; const gw = gh * 0.62;
    Object.assign(girl.style, { left: `${ar.x + (ar.w - gw) / 2}px`, top: `${ar.y}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; const k = gh / 200; Object.assign(pip.style, { left: `${ar.x + (ar.w - gw) / 2 + 14 * k - ps * 0.5}px`, top: `${ar.y + 126 * k - ps * 0.9}px`, width: `${ps}px`, height: `${ps * 0.96}px`, zIndex: 3 });
    const nw = 220 * u; const nh = 96 * u; Object.assign(next.style, { left: `${W - 24 * u - nw}px`, top: `${H - 24 * u - nh}px`, width: `${nw}px`, height: `${nh}px`, minWidth: '0' });
    if (friends) {
      const fs = (mode === 'phone' ? 110 : mode === 'port' ? 170 : 190) * u;
      const pos = mode === 'land' ? { loud: [W * 0.2, H * 0.46], soft: [W * 0.8, H * 0.46] } : mode === 'port' ? { loud: [W * 0.26, H * 0.36], soft: [W * 0.74, H * 0.54] } : { loud: [W * 0.26, H * 0.36], soft: [W * 0.72, H * 0.52] };
      for (const f of [friends.loud, friends.soft]) {
        const [cx, cy] = pos[f.who];
        Object.assign(f.w.style, { left: `${cx - fs / 2}px`, top: `${cy - fs * 0.62}px`, width: `${fs}px`, height: `${fs * 1.44}px` });
        Object.assign(f.el.style, { width: `${fs}px`, height: `${fs}px`, left: '0px', top: `${fs * 0.3}px` }); f.el.style.setProperty('--sz', `${fs}px`);
        Object.assign(f.niche.style, { left: `${-fs * 0.3}px`, top: `${-fs * 0.34}px`, width: `${fs * 1.6}px`, height: `${fs * 1.92}px` });
      }
      // the sound ribbons: thick and bright from the loud friend, thin and dim from the soft one
      const kk = ar.h / 200; const gx0 = ar.x + (ar.w - ar.h * 0.62) / 2; const ax = gx0 + 100 * kk; const ay = ar.y + 44 * kk; // the sound reaches her ear, not her face
      const a = [pos.loud[0], pos.loud[1]]; const b = [pos.soft[0], pos.soft[1]];
      ribbons.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${a[0] + fs * 0.4} ${a[1] + fs * 0.2} C${(a[0] + ax) / 2 + 80} ${a[1] - 60} ${ax - 100} ${ay - 90} ${ax - 10} ${ay}" stroke="${friends.loud.c.hex}" stroke-width="${14 * u}" fill="none" stroke-linecap="round" opacity=".55" filter="url(#blur6)"/><path d="M${a[0] + fs * 0.4} ${a[1] + fs * 0.2} C${(a[0] + ax) / 2 + 80} ${a[1] - 60} ${ax - 100} ${ay - 90} ${ax - 10} ${ay}" stroke="${friends.loud.c.hex}" stroke-width="${6 * u}" fill="none" stroke-linecap="round"/><path d="M${b[0] - fs * 0.4} ${b[1] + fs * 0.2} C${(b[0] + ax) / 2 - 60} ${b[1] + 40} ${ax + 100} ${ay - 40} ${ax + 10} ${ay}" stroke="${friends.soft.c.hex}" stroke-width="${2 * u}" fill="none" stroke-linecap="round" opacity=".6" stroke-dasharray="${6 * u} ${8 * u}"/></svg>`;
    }
  };
  s.hookState = () => ({ screen: 'choice', chapter: n, choice: !!friends, chosen });
  s.rectOf = (t) => {
    const r = (e) => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
    if (t === 'next') return next.style.display === 'none' ? null : r(next);
    if (typeof t === 'string') return s.buttons[t] ? r(s.buttons[t]) : null;
    if (t.choice && friends) { const f = t.choice === friends.loud.id ? friends.loud : t.choice === friends.soft.id ? friends.soft : null; return f ? r(f.w) : null; }
    return null;
  };
  s.nextAction = () => {
    if (friends) { const q = s.rectOf({ choice: friends.soft.id }); return q ? { type: 'tap', at: { x: q.cx, y: q.cy }, why: 'go to the soft friend' } : null; }
    const q = s.rectOf('next'); return q ? { type: 'tap', at: { x: q.cx, y: q.cy }, why: 'next' } : null;
  };
  s.solution = () => null;
  const ps = s.start;
  s.start = () => {
    ps();
    if (open.choice) {
      app.say(open.lines[0], askText);
      app.after(1800, () => { if (app.screen === 'opening') app.say(open.choiceLines[0], askText); if (friends) { app.sound.note(friends.loud.c.degree, { dur: 1.2, vel: 1 }); sing(friends.loud.el, 900); } });
      app.after(3400, () => { if (app.screen === 'opening') { app.say(open.choiceLines[1], askText); app.sound.note(friends.soft.c.degree, { dur: 1.4, vel: 0.35 }); sing(friends.soft.el, 900); } });
    } else {
      app.say(open.lines[0], askText);
      if (open.lines[1]) app.after(3200, () => { if (app.screen === 'opening') app.say(open.lines[1], askText); });
    }
  };
  return s;
}
