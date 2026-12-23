// Chapter 1's first scene: eight dull glass lumps on the porch floor. Tapping one wakes the singer under it.
import { baseScene, press } from './base.js';
import { primary } from '../view/hud.js';
import { girlEl } from '../view/girl.js';
import { pipEl } from '../view/pip.js';
import { creatureEl, sing } from '../view/creature.js';
import { creatureOf, CREATURES } from '../data/creatures.js';
import { rng, poly } from '../view/glass.js';
import { SHARD_SHAPES } from './places/shared.js';

/** A heap of broken glass over a sleeping singer: dull cut pieces with one cold glint each. It slides away when the singer wakes. */
function heapSvg(seed) {
  const r = rng(90 + seed * 13); let out = '';
  const at = [[28, 58, 0.95], [58, 64, 1.1], [42, 44, 0.8], [74, 52, 0.85], [16, 70, 0.7], [66, 76, 0.7]];
  at.forEach(([x, y, k], i) => {
    const pts = SHARD_SHAPES[(i + seed) % 4].map(([px, py]) => `${(x + px * k * 1.1).toFixed(1)},${(y + py * k * 1.1).toFixed(1)}`).join(' ');
    out += poly(pts, i % 3 === 1 ? 'dull' : 'cobalt', 2.6, `opacity="${(0.55 + r() * 0.2).toFixed(2)}"`);
    out += `<path d="M${x + 4 * k} ${y + 3 * k} l${7 * k} ${-3 * k}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  });
  return `<svg class="heap-svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" overflow="visible">${out}</svg>`;
}

const NAME_LINES = ['c1.badger', 'c1.hedgehog', 'c1.hare', 'c1.fox', 'c1.owl', 'c1.robin', 'c1.wren', 'c1.bat'];

export function enter(app) {
  const s = baseScene(app, { place: 'porch', name: 'wake', variant: 'Wake', title: 'The Porch', progress: 0 });
  app.commit({ scene: 'wake', chapter: 1 });
  const awake = new Set(app.save.awake);
  const ask = document.createElement('div'); ask.className = 'ask static'; ask.innerHTML = '<span class="ask-text" aria-live="polite"></span>';
  const askText = ask.querySelector('.ask-text'); s.hud.appendChild(ask);
  const lumps = CREATURES.map((c) => {
    const wrap = document.createElement('div'); wrap.className = 'lump'; wrap.dataset.i = String(c.degree);
    const el = creatureEl(c.degree, { size: 100, dull: !awake.has(c.degree) });
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', awake.has(c.degree) ? `${c.name}, sings ${c.solfege}` : 'Glass lump, tap to wake');
    wrap.appendChild(el);
    if (awake.has(c.degree)) wrap.classList.add('woke'); // already awake (a reload): no heap, and her name shows
    const heap = document.createElement('div'); heap.className = 'heap'; heap.innerHTML = heapSvg(c.degree); wrap.appendChild(heap);
    const spark = document.createElement('i'); spark.className = 'lump-spark'; spark.style.setProperty('--d', `${(c.degree * 0.83) % 3.4}s`); wrap.appendChild(spark);
    const tag = document.createElement('span'); tag.className = 'lump-tag'; tag.textContent = c.name; wrap.appendChild(tag);
    s.content.appendChild(wrap);
    press(wrap, () => wake(c.degree), { repeat: true });
    return { wrap, el, c, tag, heap, spark };
  });
  const go = primary({ id: 'go', label: 'Go', icon: 'nextDark' }); go.style.display = 'none'; s.hud.appendChild(go);
  if (awake.size >= 3) go.style.display = ''; // a reload in the wake scene must not lose the way on
  press(go, () => { app.commit({ scene: 'puzzle', puzzle: 'p01', chapter: 1 }); app.go('puzzle', { id: 'p01' }); });
  const girl = girlEl('listening'); const pip = pipEl('idle'); s.content.append(girl, pip);
  const queue = [];
  function wake(deg) {
    const l = lumps[deg];
    if (!awake.has(deg)) {
      awake.add(deg); app.commit({ awake: [...awake].sort() });
      l.el.dataset.state = 'idle'; l.el.innerHTML = creatureEl(deg, { size: 100 }).innerHTML; l.wrap.classList.add('woke');
      l.el.setAttribute('aria-label', `${l.c.name}, sings ${l.c.solfege}`);
      app.say(NAME_LINES[deg], askText); if (deg === 7) app.after(3200, () => { if (app.screen === 'wake') app.say('c1.octave', askText); });
      queue.push(deg);
      if (awake.size >= 3 && go.style.display === 'none') { go.style.display = ''; go.classList.add('pulse'); app.after(5200, () => { if (app.screen === 'wake') app.say('c1.go', askText); }); }
      pip.dataset.state = 'glad'; app.after(900, () => { pip.dataset.state = 'idle'; });
    }
    app.sound.note(deg, { dur: 1 }); sing(l.el, 800); s.light.flash(l.c.hex, l.wrap.getBoundingClientRect().left + 50, l.wrap.getBoundingClientRect().top + 40);
    l.wrap.classList.remove('hopw'); void l.wrap.offsetWidth; l.wrap.classList.add('hopw');
  }
  s.onLayout = () => {
    const u = app.frame.u; const mode = app.frame.mode; const W = app.W; const H = app.H;
    app.at(ask, app.askRect());
    const field = mode === 'land' ? app.ref(270, 376, 740, 268) : mode === 'port' ? app.ref(280, 470, 464, 420) : app.ref(12, 392, 366, 300);
    const cols = 4; const cw = field.w / cols; const rh = field.h / 2; const size = Math.min(cw * 1.04, rh * 0.9, 160 * u);
    lumps.forEach((l, i) => {
      const r = Math.floor(i / cols); const c = i % cols;
      const w = cw; const h = rh;
      Object.assign(l.wrap.style, { left: `${field.x + c * cw}px`, top: `${field.y + r * rh}px`, width: `${w}px`, height: `${h}px` });
      Object.assign(l.el.style, { width: `${size}px`, height: `${size}px`, left: `${(w - size) / 2}px`, top: `${(h - size) / 2 - 8 * u}px` });
      l.el.style.setProperty('--sz', `${size}px`);
      Object.assign(l.heap.style, { left: `${(w - size) / 2}px`, top: `${(h - size) / 2 - 8 * u + size * 0.3}px`, width: `${size}px`, height: `${size * 0.8}px` });
      Object.assign(l.spark.style, { left: `${(w + size * 0.5) / 2}px`, top: `${(h - size) / 2 - 8 * u + size * 0.12}px` });
    });
    const ar = app.rect('audrey'); const gh = ar.h; const gw = gh * 0.62;
    Object.assign(girl.style, { left: `${ar.x + 24 * u}px`, top: `${ar.y}px`, width: `${gw}px`, height: `${gh}px` });
    const ps = gh * 0.26; const k = gh / 200; Object.assign(pip.style, { left: `${ar.x + 24 * u + 14 * k - ps * 0.5}px`, top: `${ar.y + 126 * k - ps * 0.9}px`, width: `${ps}px`, height: `${ps * 0.96}px`, zIndex: 3 });
    const gw2 = 220 * u; const gh2 = 96 * u;
    Object.assign(go.style, { left: `${W - 24 * u - gw2}px`, top: `${H - 24 * u - gh2}px`, width: `${gw2}px`, height: `${gh2}px`, minWidth: '0' });
  };
  s.hookState = () => ({ screen: 'wake', awake: [...awake].sort(), go: go.style.display !== 'none' });
  s.rectOf = (t) => {
    const r = (e) => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; };
    if (t === 'go') return go.style.display === 'none' ? null : r(go);
    if (typeof t === 'string') return s.buttons[t] ? r(s.buttons[t]) : null;
    if (t.lump !== undefined) return r(lumps[t.lump].el);
    return null;
  };
  s.nextAction = () => {
    if (go.style.display !== 'none') { const q = s.rectOf('go'); return { type: 'tap', at: { x: q.cx, y: q.cy }, why: 'go' }; }
    const need = [0, 2, 4].find((d) => !awake.has(d)); if (need === undefined) return null;
    const q = s.rectOf({ lump: need }); return { type: 'tap', at: { x: q.cx, y: q.cy }, why: `wake ${creatureOf(need).name}` };
  };
  s.solution = () => null;
  const ps = s.start;
  // a quiet nudge: one sleeping lump glows and hops, once at about eight seconds and once at forty
  const nudge = () => { if (app.screen !== 'wake' || awake.size >= 3) return; const l = lumps.find((x) => !awake.has(x.c.degree)); if (!l) return; s.light.flash(l.c.hex, l.wrap.getBoundingClientRect().left + 50, l.wrap.getBoundingClientRect().top + 40); l.wrap.classList.remove('hopw'); void l.wrap.offsetWidth; l.wrap.classList.add('hopw'); };
  s.start = () => { ps(); app.after(3500, nudge); app.after(40000, nudge); app.say('c1.1', askText); app.after(2500, () => { if (app.screen === 'wake' && awake.size === 0) app.say('c1.3', askText); }); };
  return s;
}
