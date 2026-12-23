// Free play: the great nave at night with her own rose window behind. Three tabs: Play (hold a friend to sing),
// Loom (compose a tune on the staff and keep it as a pane) and Carols (echo the old tunes, phrase by phrase).
import { baseScene, press } from './base.js';
import * as naveP from './places/nave.js';
import { tile, setPressed } from '../view/hud.js';
import { creatureEl, sing } from '../view/creature.js';
import { createStaff } from '../view/staff.js';
import { roseSvg, roseLightPanes, paneInfo } from '../view/rose.js';
import { CREATURES, creatureOf } from '../data/creatures.js';
import { CAROLS, SHELVES, flattenSong, advanceTune, phraseAt, phraseOwner } from '../data/carols.js';
import { schedule } from '../logic/music.js';
import { MAX_SONGS, VOICE_IDS } from '../logic/save.js';
import { INSTRUMENTS } from './base.js';

export function enter(app, { from = 'title', back = null } = {}) {
  const s = baseScene(app, { place: 'nave', painter: (a, o) => naveP.paint(a, { ...o, rose: false }), name: 'free', title: 'Free play', windowBtn: true, progress: 1 });
  s.painted = null;
  app.sound.setRoom(6);
  const ask = document.createElement('div'); ask.className = 'ask static'; ask.innerHTML = '<span class="ask-text" aria-live="polite"></span>';
  const askText = ask.querySelector('.ask-text'); s.hud.appendChild(ask);
  const mode = { tab: 'play', mode: 'short', sel: null, notes: [...(app.save.draft?.notes || [])], lens: [...(app.save.draft?.lens || [])], undoBuf: null, replacing: false, carol: null };
  const tabs = {};
  for (const [id, label, icon] of [['play', 'Play', 'play'], ['loom', 'Loom', 'loom'], ['carols', 'Carols', 'carols']]) { const b = tile({ id, label, icon, size: 84, outside: true, toggle: true }); s.hud.appendChild(b); tabs[id] = b; press(b, () => setTab(id)); }
  // back to where she came from: Home is always there; Back is a small tile
  const backBtn = tile({ id: 'back', label: 'Back', icon: 'back', size: 72, outside: true }); s.hud.appendChild(backBtn);
  press(backBtn, () => { if (from === 'rest') app.go('rest', { chapter: Math.min(6, app.save.chapter) }); else if (from === 'window') app.go('window', { from: back || 'title' }); else if (from === 'puzzle') app.resume(); else app.go('title'); });
  const roseEl = document.createElement('div'); roseEl.className = 'rose-big free'; s.content.insertBefore(roseEl, s.content.firstChild);
  // the choir: eight friends, each a big touch target
  const choirEl = document.createElement('div'); choirEl.className = 'free-choir'; s.content.appendChild(choirEl);
  const crs = CREATURES.map((c) => {
    const wrap = document.createElement('div'); wrap.className = 'perch free'; wrap.style.setProperty('--glow', c.hex);
    const niche = document.createElement('i'); niche.className = 'niche'; const plinth = document.createElement('i'); plinth.className = 'plinth';
    const pips = document.createElement('span'); pips.className = 'pips'; pips.innerHTML = Array.from({ length: c.pips }, () => '<b></b>').join('');
    const el = creatureEl(c.degree, { size: 100 }); el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', `${c.name}, sings ${c.solfege}`);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = c.solfege;
    wrap.append(niche, el, plinth, pips, tag); choirEl.appendChild(wrap);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); down(c.degree, el, e.pointerId); });
    const up = (e) => { try { el.releasePointerCapture?.(e.pointerId); } catch { /* */ } lift(c.degree, el, e.pointerId); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(c.degree, el, 'k'); setTimeout(() => lift(c.degree, el, 'k'), 300); } });
    return { wrap, el, c, tag };
  });
  const held = new Map();
  /** The unlit panes of a friend's glass glow while it sings (and a moment after), so the window answers every note. */
  const glowing = new Map();
  const setGlass = (glass, on) => roseEl.querySelectorAll(`.dream[data-glass="${glass}"]`).forEach((e) => e.classList.toggle('on', on));
  function lightGlass(deg) { const g = creatureOf(deg).glass; glowing.set(g, (glowing.get(g) || 0) + 1); setGlass(g, true); }
  function releaseGlass(deg, ms = 650) { const g = creatureOf(deg).glass; app.after(ms, () => { const n = Math.max(0, (glowing.get(g) || 1) - 1); glowing.set(g, n); if (!n) setGlass(g, false); }); }
  function down(deg, el, pid) {
    held.set(pid, deg);
    sing(el, 5000); el.dataset.state = 'sing';
    const c = creatureOf(deg); const q = roseEl.getBoundingClientRect();
    s.light.flash(c.hex, q.left + q.width / 2, q.top + q.height * 0.4); lightGlass(deg);
    if (mode.tab === 'play') { app.sound.hold(`p${pid}`, deg); }
    else if (mode.tab === 'loom') { app.sound.note(deg, { dur: 0.6 }); loomAdd(deg); }
    else { app.sound.note(deg, { dur: 0.6 }); carolTap(deg); }
  }
  function lift(deg, el, pid) {
    held.delete(pid); el.dataset.state = 'idle'; releaseGlass(deg);
    if (mode.tab === 'play') app.sound.release(`p${pid}`);
  }
  // instruments: five round glass buttons
  const insts = VOICE_IDS.map((id) => { const b = tile({ id: `inst-${id}`, label: INSTRUMENTS[id], icon: id === 'bell' ? 'bell' : id === 'harp' ? 'harp' : id === 'organ' ? 'pipes' : id === 'choir' ? 'singer' : 'shard', size: 72, outside: true, toggle: true }); setPressed(b, app.save.prefs.voice === id); press(b, () => { app.save.prefs.voice = id; app.sound.setVoice(id); app.commit(); insts.forEach((x) => setPressed(x, x.dataset.id === `inst-${id}`)); app.sound.note(2, { dur: 0.5 }); }); s.hud.appendChild(b); return b; });
  // the loom
  const loom = document.createElement('div'); loom.className = 'loom'; s.content.appendChild(loom);
  const loomStaves = [0, 1].map(() => createStaff(app, null, loom, {}, { columns: 8, compact: true }));
  const loomBtns = {};
  for (const [k, label, icon] of [['short', 'Short', 'short'], ['long', 'Long', 'long'], ['undo', 'Undo', 'undo'], ['clear', 'Clear', 'clear'], ['sing', 'Sing it', 'sing'], ['keep', 'Keep it', 'keep']]) { const b = tile({ id: k, label, icon, size: 84, outside: true, toggle: k === 'short' || k === 'long' }); s.hud.appendChild(b); loomBtns[k] = b; }
  press(loomBtns.short, () => { mode.mode = 'short'; loomRefresh(); }); press(loomBtns.long, () => { mode.mode = 'long'; loomRefresh(); });
  press(loomBtns.undo, () => { if (mode.undoBuf && !mode.notes.length) { mode.notes = mode.undoBuf.notes; mode.lens = mode.undoBuf.lens; mode.undoBuf = null; } else { mode.notes = mode.notes.slice(0, -1); mode.lens = mode.lens.slice(0, -1); } loomRefresh(); saveDraft(); });
  press(loomBtns.clear, () => { if (mode.notes.length) { mode.undoBuf = { notes: mode.notes, lens: mode.lens }; mode.notes = []; mode.lens = []; loomRefresh(); saveDraft(); } });
  press(loomBtns.sing, () => { const sch = schedule(mode.notes, mode.lens, 96); for (const e of sch) { app.sound.note(e.note, { dur: e.dur, at: e.at }); app.after(e.at * 1000, () => { lightGlass(e.note); releaseGlass(e.note, e.dur * 1000); sing(crs[e.note].el, e.dur * 1000); loomStaves[Math.floor(e.i / 8)]?.pulse(e.i % 8); }); } });
  press(loomBtns.keep, () => keep());
  function loomAdd(deg) {
    if (mode.notes.length >= 16) return;
    const len = mode.mode === 'long' ? 2 : 1;
    mode.notes = [...mode.notes, deg]; mode.lens = [...mode.lens, len]; mode.undoBuf = null; loomRefresh(); saveDraft();
  }
  const saveDraft = () => app.commit({ draft: { notes: [...mode.notes], lens: [...mode.lens] } });
  function loomRefresh() {
    loomStaves.forEach((st, k) => st.render({ work: { notes: mode.notes.slice(k * 8, k * 8 + 8), lens: mode.lens.slice(k * 8, k * 8 + 8) }, sel: null, solved: false, letters: true }));
    setPressed(loomBtns.short, mode.mode === 'short'); setPressed(loomBtns.long, mode.mode === 'long');
    loomBtns.keep.style.opacity = mode.notes.length >= 3 ? '1' : '0.45';
  }
  function keep() {
    if (mode.notes.length < 3) { app.say('free.few', askText); loomBtns.keep.classList.remove('shake'); void loomBtns.keep.offsetWidth; loomBtns.keep.classList.add('shake'); return; }
    const song = { id: 's', notes: [...mode.notes], lens: [...mode.lens] };
    if (app.save.songs.length >= MAX_SONGS) { replaceDialog(song); return; }
    commitSong(song, null);
  }
  function commitSong(song, at) {
    const songs = [...app.save.songs];
    if (at == null) songs.push(song); else songs[at] = song;
    app.commit({ songs: songs.map((x, i) => ({ ...x, id: `s${i}` })), draft: { notes: [], lens: [] } });
    app.say('free.save', askText); mode.notes = []; mode.lens = []; loomRefresh(); drawRose(); app.sound.pane?.('song'); roseEl.style.opacity = '0.96'; app.after(1800, () => { if (mode.tab === 'loom') roseEl.style.opacity = '0.3'; });
    s.light.flash('#FFD27A', roseEl.getBoundingClientRect().left + roseEl.clientWidth / 2, roseEl.getBoundingClientRect().top + roseEl.clientHeight * 0.4);
  }
  function replaceDialog(song) {
    app.say('free.full', askText);
    const el = document.createElement('div'); el.className = 'modal replace';
    const grid = document.createElement('div'); grid.className = 'replace-grid';
    app.save.songs.forEach((sg, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'replace-cell'; b.setAttribute('aria-label', `Replace song ${i + 1}`);
      const info = paneInfo('p09', { notes: sg.notes, lens: sg.lens }); const col = creatureOf(sg.notes[sg.notes.length - 1]).hex;
      const pts = info.notes.map((d, k) => `${(8 + (k / Math.max(1, info.notes.length - 1)) * 64).toFixed(1)},${(64 - d * 7).toFixed(1)}`).join(' ');
      b.innerHTML = `<svg viewBox="0 0 80 72" width="100%" height="100%"><rect x="2" y="2" width="76" height="68" rx="10" fill="${col}" stroke="#07060C" stroke-width="4"/><polyline points="${pts}" fill="none" stroke="#FFF6D8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      press(b, () => { el.remove(); commitSong(song, i); }, { repeat: false }); grid.appendChild(b);
    });
    const cancel = tile({ id: 'cancel', label: 'Back', icon: 'back', size: 84, outside: true }); press(cancel, () => el.remove(), { repeat: false });
    el.append(grid, cancel); app.overlayEl.appendChild(el); app.overlay = 'replace'; app.overlayRelayout = () => layReplace();
    const layReplace = () => { const u = app.frame.u; const sz = Math.min(app.W - 60, 4 * 120 * u + 40); Object.assign(grid.style, { width: `${sz}px`, left: `${(app.W - sz) / 2}px`, top: `${Math.max(60, (app.H - sz) / 2 - 30)}px` }); Object.assign(cancel.style, { left: `${(app.W - 84 * u) / 2}px`, top: `${Math.min(app.H - 130 * u, (app.H - sz) / 2 + sz + 10)}px`, width: `${84 * u}px`, height: `${106 * u}px` }); };
    layReplace();
    const obs = new MutationObserver(() => { if (!el.isConnected) { app.overlay = null; app.overlayRelayout = null; obs.disconnect(); } }); obs.observe(app.overlayEl, { childList: true });
  }
  // carols
  const carolsEl = document.createElement('div'); carolsEl.className = 'carols'; s.content.appendChild(carolsEl);
  const carolPanel = document.createElement('div'); carolPanel.className = 'carol-panel'; carolPanel.style.display = 'none'; s.content.appendChild(carolPanel);
  const duet = tile({ id: 'duet', label: 'Take turns', icon: 'again', size: 84, outside: true, toggle: true }); s.hud.appendChild(duet); setPressed(duet, app.save.prefs.duet);
  press(duet, () => { app.save.prefs.duet = !app.save.prefs.duet; setPressed(duet, app.save.prefs.duet); app.commit(); renderPanel(); });
  const lampBtn = tile({ id: 'lamp', label: 'Listen', icon: 'lamp', size: 84, outside: true }); s.hud.appendChild(lampBtn); press(lampBtn, () => carolDemo());
  const shelves = SHELVES.map((sh) => {
    const row = document.createElement('div'); row.className = 'shelf'; row.innerHTML = `<span class="shelf-name">${sh.name}</span>`;
    sh.songs.forEach((id) => { const c = CAROLS.find((x) => x.id === id); const m = document.createElement('button'); m.type = 'button'; m.className = 'medal'; m.dataset.id = id; m.setAttribute('aria-label', c.label);
      m.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="url(#g-${['ruby', 'amber', 'topaz', 'emerald', 'cobalt', 'violet', 'rose', 'moon'][c.phrases[0].notes[0] % 8]})" stroke="#07060C" stroke-width="6"/><ellipse cx="38" cy="32" rx="20" ry="11" fill="url(#hot)"/><path d="M30 62 q10 -24 20 -8 t20 -12" fill="none" stroke="#FFF6D8" stroke-width="3" stroke-linecap="round"/></svg><span class="medal-name">${c.label}</span>`;
      press(m, () => startCarol(id), { repeat: false }); row.appendChild(m); });
    carolsEl.appendChild(row); return row;
  });
  function lightMedals() { carolsEl.querySelectorAll('.medal').forEach((m) => m.classList.toggle('lit', app.save.carols.includes(m.dataset.id))); }
  function startCarol(id) {
    const c = CAROLS.find((x) => x.id === id); const flat = flattenSong(c);
    mode.carol = { id, c, flat, phrase: 0, step: 0, turn: 0 };
    carolsEl.style.display = 'none'; carolPanel.style.display = 'block'; renderPanel(); carolDemo();
  }
  function renderPanel() {
    const k = mode.carol; if (!k) return;
    const pr = k.flat.phraseStarts; const start = pr[k.phrase]; const end = pr[k.phrase + 1] ?? k.flat.notes.length;
    const notes = k.flat.notes.slice(start, end); const owner = phraseOwner(k.phrase, app.save.prefs.duet);
    carolPanel.innerHTML = `<h3>${k.c.label}</h3><div class="carol-dots" role="img" aria-label="The notes of this phrase">${notes.map((d, i) => `<i class="${start + i < k.step ? 'done' : start + i === k.step ? 'next' : ''}" style="left:${(i + 0.5) / notes.length * 100}%;bottom:${(d / 7) * 78}%;background:${creatureOf(d).hex}"></i>`).join('')}</div>${owner ? `<div class="turn ${owner}">${owner === 'amber' ? 'Amber lamp' : 'Cobalt lamp'}</div>` : ''}`;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'carol-close'; x.textContent = 'All carols'; press(x, () => { mode.carol = null; carolPanel.style.display = 'none'; carolsEl.style.display = 'block'; }, { repeat: false }); carolPanel.appendChild(x);
  }
  function carolDemo() {
    const k = mode.carol; if (!k) return;
    const pr = k.flat.phraseStarts; const start = pr[k.phrase]; const end = pr[k.phrase + 1] ?? k.flat.notes.length;
    const notes = k.flat.notes.slice(start, end); const lens = k.flat.beats.slice(start, end);
    const sch = schedule(notes, lens.map((b) => Math.max(0.5, b)), k.c.bpm);
    for (const e of sch) { app.sound.note(e.note, { dur: e.dur, at: e.at }); app.after(e.at * 1000, () => { lightGlass(e.note); releaseGlass(e.note, e.dur * 1000); sing(crs[e.note].el, e.dur * 1000); }); }
    app.say('free.echo', askText);
  }
  function carolTap(deg) {
    const k = mode.carol; if (!k) return;
    const r = advanceTune(k.flat.notes, k.step, deg);
    if (!r.advanced) return;
    k.step = r.step;
    const ph = phraseAt(k.flat, Math.min(k.step, k.flat.notes.length - 1));
    if (r.done) { if (!app.save.carols.includes(k.id)) app.commit({ carols: [...app.save.carols, k.id] }); lightMedals(); renderPanel(); app.after(1200, () => { mode.carol = null; carolPanel.style.display = 'none'; carolsEl.style.display = 'block'; }); return; }
    if (ph.index !== k.phrase) { k.phrase = ph.index; renderPanel(); app.after(500, () => carolDemo()); } else renderPanel();
  }
  function setTab(t) {
    mode.tab = t; for (const [id, b] of Object.entries(tabs)) setPressed(b, id === t);
    loom.style.display = t === 'loom' ? 'block' : 'none'; carolsEl.style.display = t === 'carols' && !mode.carol ? 'block' : 'none'; carolPanel.style.display = t === 'carols' && mode.carol ? 'block' : 'none'; roseEl.style.opacity = t === 'play' ? '0.96' : '0.3';
    for (const b of Object.values(loomBtns)) b.style.display = t === 'loom' ? '' : 'none';
    duet.style.display = t === 'carols' ? '' : 'none'; lampBtn.style.display = t === 'carols' ? '' : 'none';
    insts.forEach((b) => { b.style.display = t === 'play' ? '' : 'none'; });
    app.say(t === 'loom' ? 'free.loom' : t === 'carols' ? 'free.carols' : 'free.1', askText); s.onLayout?.(); if (t === 'loom') loomRefresh(); if (t === 'carols') lightMedals();
  }
  function drawRose() { const size = roseEl.clientWidth || 400; roseEl.innerHTML = roseSvg(app.save, { size, frame: true, dream: true }); s.light.setPanes(s.roseWin ?? 0, roseLightPanes(app.save)); }

  s.onLayout = () => {
    const u = app.frame.u; const m = app.frame.mode; const W = app.W; const H = app.H;
    app.at(ask, app.askRect());
    const phone = m === 'phone'; const choirH = (phone ? 208 : 150) * u; const cy = H - choirH - 8 * u;
    // rose behind everything, centred in the upper part
    const avail = cy - (m === 'land' ? 150 * u : 190 * u) - (m === 'land' ? 0 : 130 * u);
    const size = Math.min(W * (m === 'land' ? 0.5 : 0.82), avail * 620 / 656, Math.min(W, H) * 0.7);
    const rx = m === 'land' ? W * 0.58 : W / 2; const rtop = (m === 'land' ? 150 * u : 190 * u) + 36 * size / 620;
    Object.assign(roseEl.style, { left: `${rx - size / 2}px`, top: `${rtop - 36 * size / 620}px`, width: `${size}px`, height: `${size * 656 / 620}px` });
    const spec = s.painted.light; s.roseWin = spec.windows.length; spec.windows.push({ rect: { x: rx - size / 2, y: rtop, w: size, h: size }, bloom: ['rgba(255,200,140,.28)', 'rgba(140,80,220,.12)'], panes: [] });
    spec.floor = { x: rx - size * 0.7, y: H * 0.62, w: size * 1.4, h: H * 0.5 }; s.light.set(spec); drawRose();
    // the choir
    const cx0 = m === 'land' ? 150 * u : 8 * u; const cw = W - cx0 - 8 * u;
    Object.assign(choirEl.style, { left: `${cx0}px`, top: `${cy}px`, width: `${cw}px`, height: `${choirH}px` });
    const rows = phone ? 2 : 1; const perRow = 8 / rows; const per = cw / perRow; const rowH = choirH / rows; const sz = Math.max(phone ? 64 : 0, Math.min(per * 0.98, 112 * u, rowH - 34 * u));
    crs.forEach((q, i) => { const row = Math.floor(i / perRow); const col = i % perRow; Object.assign(q.wrap.style, { left: `${col * per}px`, top: `${row * rowH}px`, width: `${per}px`, height: `${rowH}px` }); Object.assign(q.el.style, { width: `${sz}px`, height: `${sz}px`, left: `${(per - sz) / 2}px`, top: `${rowH - sz - 22 * u}px` }); q.el.style.setProperty('--sz', `${sz}px`); });
    // tabs in a column at the left (land) or a row above the choir (port)
    const tw = (m === 'phone' ? Math.min(84 * u, (W - 48 * u - 72 * u - 30 * u) / 3) : 84 * u); const th = 106 * u;
    const tabNames = ['play', 'loom', 'carols'];
    if (m === 'land') { tabNames.forEach((t, i) => Object.assign(tabs[t].style, { left: `${24 * u}px`, top: `${130 * u + i * (th + 10 * u)}px`, width: `${tw}px`, height: `${th}px` })); Object.assign(backBtn.style, { left: `${24 * u + 6 * u}px`, top: `${130 * u + 3 * (th + 10 * u)}px`, width: `${72 * u}px`, height: `${92 * u}px` }); }
    else { tabNames.forEach((t, i) => Object.assign(tabs[t].style, { left: `${24 * u + i * (tw + 14 * u)}px`, top: `${cy - th - 8 * u}px`, width: `${tw}px`, height: `${th}px` })); Object.assign(backBtn.style, { left: `${W - 24 * u - 72 * u}px`, top: `${cy - th - 8 * u}px`, width: `${72 * u}px`, height: `${92 * u}px` }); }
    // instruments, a row to the right of the tabs
    insts.forEach((b, i) => { const sz = Math.min(72 * u, (W - 24 * u - 4 * 8 * u) / 5); Object.assign(b.style, { left: `${(m === 'land' ? 130 * u : 24 * u) + i * (sz + 8 * u)}px`, top: `${m === 'land' ? cy - 100 * u : cy - th - 8 * u - 96 * u}px`, width: `${sz}px`, height: `${sz * 1.22}px` }); });
    // the loom and the carols fill the middle
    const mid = m === 'land' ? { x: 140 * u, y: 150 * u, w: W - 160 * u, h: cy - 160 * u } : { x: 12 * u, y: 190 * u, w: W - 24 * u, h: cy - th - 210 * u };
    for (const e of [loom, carolsEl, carolPanel]) Object.assign(e.style, { left: `${mid.x}px`, top: `${mid.y}px`, width: `${mid.w}px`, height: `${mid.h}px` });
    const sh = (mid.h - 106 * u - 10 * u) / 2;
    loomStaves.forEach((st, k) => { st.el.style.top = `${k * (sh + 4 * u)}px`; st.layout(mid.w, sh); });
    loomRefresh();
    const bx = mid.x + mid.w - 6 * 84 * u - 5 * 10 * u; const by = mid.y + mid.h - 106 * u;
    ['short', 'long', 'undo', 'clear', 'sing', 'keep'].forEach((k, i) => Object.assign(loomBtns[k].style, { left: `${bx + i * (84 * u + 10 * u)}px`, top: `${by}px`, width: `${84 * u}px`, height: `${106 * u}px` }));
    Object.assign(duet.style, { left: `${mid.x + mid.w - 2 * 84 * u - 20 * u}px`, top: `${mid.y + mid.h - 106 * u}px`, width: `${84 * u}px`, height: `${106 * u}px` });
    Object.assign(lampBtn.style, { left: `${mid.x + mid.w - 84 * u}px`, top: `${mid.y + mid.h - 106 * u}px`, width: `${84 * u}px`, height: `${106 * u}px` });
    shelves.forEach((row, i) => { const rh = (mid.h - 120 * u) / shelves.length; Object.assign(row.style, { top: `${i * rh}px`, height: `${rh - 6}px` }); });
  };
  s.hookState = () => ({ screen: app.overlay || 'free', tab: mode.tab, notes: mode.notes.length });
  s.rectOf = (t) => { const e = typeof t === 'string' ? ({ ...tabs, ...loomBtns, back: backBtn, home: s.buttons.home, window: s.buttons.window }[t]) : null; if (t?.creature !== undefined) { const q = crs[t.creature].el.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; } if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 } : null; };
  s.nextAction = () => null; s.solution = () => null;
  const ps = s.start; s.start = () => { ps(); setTab('play'); lightMedals(); };
  const pl = s.leave; s.leave = () => { app.sound.voices?.releaseAll?.(); pl(); };
  return s;
}
