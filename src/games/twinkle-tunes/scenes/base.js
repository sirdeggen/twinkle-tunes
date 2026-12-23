// What every screen shares: a painted place, the light canvas, the corner buttons, Home, the Sound popover.
import { bindPress } from '../../../press.js';
import { tile, setPressed } from '../view/hud.js';
import { createLight } from '../view/light.js';
import { paintPlace } from './places/index.js';
import { VOICE_IDS } from '../logic/save.js';
import { chapterOf } from '../data/chapters.js';

export const INSTRUMENTS = { glass: 'Glass', bell: 'Bell', harp: 'Harp', organ: 'Organ', choir: 'Choir' };

/** Press a button on pointer down (never twice for one tap). */
export function press(el, fn, opts = { repeat: true }) { bindPress(el, fn, opts); return el; }

export function baseScene(app, { place = 'porch', name = 'scene', variant = null, home = true, sound = true, windowBtn = true, title = null, progress = 0, painter = null, homeSize = 84 } = {}) {
  const el = document.createElement('div');
  el.className = `screen sc-${name}`;
  const bg = document.createElement('div'); bg.className = 'bgsvg';
  const content = document.createElement('div'); content.className = 'content';
  const hud = document.createElement('div'); hud.className = 'hud';
  el.append(bg, content, hud);
  const light = createLight(el);
  el.insertBefore(light.canvas, content);
  const s = { el, bg, content, hud, light, name, place, variant, progress, painted: null, popover: null, pre: [], post: [] };
  s.variant = variant;
  app.variant = variant;

  s.buttons = {};
  if (home) {
    const b = tile({ id: 'home', label: 'Home', icon: 'home', size: 84 }); hud.appendChild(b); s.buttons.home = b;
    press(b, () => app.onHome?.(), { repeat: false });
  }
  if (sound) {
    const b = tile({ id: 'sound', label: 'Sound', icon: 'sound', size: 72, toggle: true }); hud.appendChild(b); s.buttons.sound = b;
    press(b, () => s.togglePopover(), { repeat: false });
  }
  if (windowBtn) {
    const b = tile({ id: 'window', label: 'Window', icon: 'window', size: 72 }); hud.appendChild(b); s.buttons.window = b;
    press(b, () => app.go('window', { from: app.screen }), { repeat: false });
  }
  if (title) { s.titleEl = document.createElement('div'); s.titleEl.className = 'carve'; s.titleEl.textContent = title; hud.appendChild(s.titleEl); }

  s.togglePopover = () => {
    if (s.popover) { s.closePopover(); return; }
    const pop = document.createElement('div'); pop.className = 'popover';
    const prefs = app.save.prefs;
    const mk = (id, label, icon, on, fn) => { const b = tile({ id, label, icon, size: 84, outside: true, toggle: true }); setPressed(b, on); press(b, () => fn(b), { repeat: false }); return b; };
    const voice = mk('voice', 'Voice', 'hear', prefs.speech, (b) => { prefs.speech = !prefs.speech; app.stage.dataset.speech = prefs.speech ? 'on' : 'off'; setPressed(b, prefs.speech); if (!prefs.speech) app.hush(); app.commit(); });
    const amb = mk('ambience', 'Ambience', 'sound', prefs.ambience, (b) => { prefs.ambience = !prefs.ambience; setPressed(b, prefs.ambience); app.sound.setAmbience(prefs.ambience); app.commit(); });
    const insts = VOICE_IDS.map((id) => { const b = mk(`inst-${id}`, INSTRUMENTS[id], id === 'bell' ? 'bell' : id === 'harp' ? 'harp' : id === 'organ' ? 'pipes' : id === 'choir' ? 'singer' : 'shard', prefs.voice === id, () => { prefs.voice = id; app.sound.setVoice(id); app.sound.note(2); app.commit(); insts.forEach((x) => setPressed(x, x.dataset.id === `inst-${id}`)); }); return b; });
    pop.append(voice, amb, ...insts);
    pop.style.setProperty('--n', String(pop.children.length));
    app.overlayEl.appendChild(pop); s.popover = pop;
    setPressed(s.buttons.sound, true);
    s.placePopover();
    const away = (e) => { if (!pop.contains(e.target) && !s.buttons.sound.contains(e.target)) s.closePopover(); };
    setTimeout(() => window.addEventListener('pointerdown', away, true), 0);
    s._away = away;
  };
  s.placePopover = () => {
    if (!s.popover) return;
    const r = s.buttons.sound.getBoundingClientRect(); const u = app.frame.u;
    const cell = 96 * u + 14;
    const cols = Math.min(4, app.frame.mode === 'phone' ? 3 : 4);
    s.popover.style.width = `${cols * cell + 24}px`;
    s.popover.style.left = `${Math.max(8, Math.min(app.W - (cols * cell + 24) - 8, r.right - (cols * cell + 24)))}px`;
    s.popover.style.top = `${r.bottom + 12}px`;
    for (const b of s.popover.children) { b.style.position = 'relative'; b.style.width = `${84 * u}px`; b.style.height = `${106 * u}px`; b.style.margin = '0 7px 8px'; b.style.display = 'inline-block'; }
  };
  s.closePopover = () => { if (!s.popover) return; s.popover.remove(); s.popover = null; window.removeEventListener('pointerdown', s._away, true); setPressed(s.buttons.sound, false); };

  /** Paint the place for the current frame and place the corner buttons. */
  s.paint = () => {
    const out = painter ? painter(app, { progress: s.progress, variant: s.variant }) : paintPlace(place, app, { progress: s.progress, variant: s.variant });
    bg.innerHTML = out.svg;
    s.painted = out;
    s.light.resize(app.W, app.H);
    s.light.set(out.light);
    return out;
  };
  s.layoutHud = () => {
    const v = s.variant;
    if (s.buttons.home) app.at(s.buttons.home, app.rect('home', v));
    if (s.buttons.sound) app.at(s.buttons.sound, app.rect('sound', v));
    if (s.buttons.window) app.at(s.buttons.window, app.rect('window', v));
    if (s.titleEl) { const r = app.rect('title', v); if (r) { app.at(s.titleEl, r); s.titleEl.style.display = ''; } else s.titleEl.style.display = 'none'; }
    s.placePopover();
  };
  s.layout = () => { if (s.popover && s._pw !== undefined && (s._pw !== app.W || s._ph !== app.H)) s.closePopover(); s._pw = app.W; s._ph = app.H; s.paint(); s.layoutHud(); s.onLayout?.(); };
  s.ambientName = ({ porch: 'porch', tower: 'tower', garden: 'garden', loft: 'loft', crypt: 'crypt', nave: 'nave' })[place] || 'nave';
  if (name === 'title') s.ambientName = 'title'; if (name === 'story') s.ambientName = 'story';
  s.start = () => { s.light.start(); };
  s.leave = () => { s.closePopover(); s.light.destroy(); s.onLeave?.(); };
  return s;
}

export const chapterTitle = (n) => chapterOf(n).title;
