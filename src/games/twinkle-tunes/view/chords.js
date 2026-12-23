// The chord tray: three glasses, Home, Away and Almost. Touching one sounds it and places it.
import { chordFace, CHORD_GLASS } from './row.js';
import { GLASS } from './glass.js';

export function createTray(app, choices, hooks) {
  const el = document.createElement('div'); el.className = 'chord-tray';
  const glasses = new Map();
  for (const name of choices) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chord-glass'; b.dataset.chord = name;
    const [a, c, d] = GLASS[CHORD_GLASS[name]];
    b.style.setProperty('--a', a); b.style.setProperty('--b', c); b.style.setProperty('--c', d);
    const face = chordFace(name); b.appendChild(face);
    b.setAttribute('aria-label', `${face.querySelector('.cf-word').textContent} chord`);
    let o = null;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); o = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; hooks.onPress?.(name); });
    b.addEventListener('pointermove', (e) => { if (!o || e.pointerId !== o.id) return; if (!o.moved && Math.hypot(e.clientX - o.x, e.clientY - o.y) < 10) return; o.moved = true; });
    const end = (e) => { if (!o || e.pointerId !== o.id) return; const c2 = o; o = null; b.releasePointerCapture?.(e.pointerId); if (c2.moved) hooks.onDrop?.(name, e.clientX, e.clientY); else hooks.onTap?.(name); };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    el.appendChild(b); glasses.set(name, b);
  }
  function layout(r) {
    Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    const n = choices.length; const gap = 10 * app.frame.u; const w = Math.min((r.w - gap * (n - 1)) / n, 190 * app.frame.u);
    const x0 = (r.w - (w * n + gap * (n - 1))) / 2;
    choices.forEach((name, i) => { const b = glasses.get(name); Object.assign(b.style, { left: `${x0 + i * (w + gap)}px`, top: '0px', width: `${w}px`, height: `${r.h}px` }); });
  }
  return {
    el, layout,
    rect: (name) => { const q = glasses.get(name)?.getBoundingClientRect(); return q ? { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 } : null; },
    halo: (name, on) => glasses.get(name)?.classList.toggle('halo', on),
    glow: (name) => { const b = glasses.get(name); if (!b) return; b.classList.remove('sing'); void b.offsetWidth; b.classList.add('sing'); },
  };
}
