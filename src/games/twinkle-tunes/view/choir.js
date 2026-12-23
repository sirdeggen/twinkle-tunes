// The Choir: the singers a puzzle uses, on glass perches along the bottom. Touching one sings it (at once);
// a tap places it at the cursor, a drag carries a jewel to a slot.
import { creatureEl, sing, hop } from './creature.js';
import { jewelEl } from './jewel.js';
import { creatureOf } from '../data/creatures.js';

export function createChoir(app, tray, hooks, { awake = null } = {}) {
  const el = document.createElement('div'); el.className = 'choir';
  const perches = new Map();
  for (const deg of tray) {
    const c = creatureOf(deg);
    const perch = document.createElement('div'); perch.className = 'perch'; perch.dataset.deg = String(deg);
    perch.style.setProperty('--glow', c.hex);
    const niche = document.createElement('i'); niche.className = 'niche';
    const plinth = document.createElement('i'); plinth.className = 'plinth';
    const pips = document.createElement('span'); pips.className = 'pips'; pips.innerHTML = Array.from({ length: c.pips }, () => '<b></b>').join('');
    const cr = creatureEl(deg, { size: 92, dull: awake ? !awake.has(deg) : false });
    cr.setAttribute('role', 'button'); cr.tabIndex = 0; cr.setAttribute('aria-label', `${c.name}, sings ${c.solfege}`);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = c.solfege;
    perch.append(niche, cr, plinth, pips, tag);
    el.appendChild(perch); perches.set(deg, { perch, cr, tag, c });
    // input
    let o = null;
    cr.addEventListener('pointerdown', (e) => {
      e.preventDefault(); cr.setPointerCapture?.(e.pointerId);
      o = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, ghost: null, deg };
      hooks.onPress?.(deg, cr);
    });
    cr.addEventListener('pointermove', (e) => {
      if (!o || e.pointerId !== o.id) return;
      if (!o.moved && Math.hypot(e.clientX - o.x, e.clientY - o.y) < 10) return;
      o.moved = true;
      if (!o.ghost) { o.ghost = jewelEl(deg, 84 * app.frame.u); o.ghost.classList.add('ghost-drag'); app.overlayEl.appendChild(o.ghost); }
      const s = 84 * app.frame.u; o.ghost.style.left = `${e.clientX - s / 2}px`; o.ghost.style.top = `${e.clientY - s / 2 - 22 * app.frame.u}px`;
      hooks.onDragMove?.(deg, e.clientX, e.clientY);
    });
    const end = (e) => {
      if (!o || e.pointerId !== o.id) return;
      const cur = o; o = null; cr.releasePointerCapture?.(e.pointerId);
      if (cur.ghost) cur.ghost.remove();
      if (cur.moved) hooks.onDrop?.(deg, e.clientX, e.clientY, cr); else hooks.onTap?.(deg, cr);
    };
    cr.addEventListener('pointerup', end); cr.addEventListener('pointercancel', end);
    cr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hooks.onPress?.(deg, cr); hooks.onTap?.(deg, cr); } });
  }

  let reserved = null;
  function layout(r, { single = false, reserve = 0 } = {}) {
    const u = app.frame.u; const phone = app.frame.mode === 'phone';
    Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    const n = tray.length;
    const rows = (phone && (n + reserve) > 4 && !single) || (reserve && !single) ? 2 : 1;
    const perRow = Math.ceil((n + reserve) / rows);
    const cw = Math.min(r.w / perRow, 118 * u);
    const rowH = r.h / rows;
    const size = Math.min(cw * 0.95, 96 * u, rowH - 34 * u);
    const sz = Math.max(size, phone ? 56 : 60);
    reserved = null;
    tray.forEach((deg, i) => {
      const k = rows === 2 && reserve && i >= perRow ? i + reserve : i;
      const row = Math.floor(k / perRow); const col = k % perRow;
      const inRow = Math.min(perRow, n + reserve - row * perRow);
      const x0 = (r.w - inRow * cw) / 2;
      if (reserve && rows === 2 && !reserved && i === perRow) reserved = { x: r.x + x0, y: r.y + rowH, w: cw, h: rowH };
      const { perch, cr } = perches.get(deg);
      Object.assign(perch.style, { left: `${x0 + col * cw}px`, top: `${row * rowH}px`, width: `${cw}px`, height: `${rowH}px` });
      perch.style.setProperty('--sz', `${sz}px`);
      Object.assign(cr.style, { width: `${sz}px`, height: `${sz}px`, left: `${(cw - sz) / 2}px`, top: `${rowH - sz - 26 * u}px` });
    });
  }

  return {
    el, layout, reservedRect: () => reserved,
    creature: (deg) => perches.get(deg)?.cr,
    rect: (deg) => { const e = perches.get(deg)?.cr; if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; },
    sing: (deg, ms) => sing(perches.get(deg)?.cr, ms),
    hop: (deg) => hop(perches.get(deg)?.cr),
    halo: (deg, on) => perches.get(deg)?.cr.classList.toggle('halo', on),
    tag: (deg, show, text) => { const t = perches.get(deg)?.tag; if (!t) return; if (text) t.textContent = text; t.classList.toggle('show', show); },
    wake: (deg) => { const q = perches.get(deg); if (!q) return; q.cr.dataset.state = 'idle'; q.cr.innerHTML = creatureEl(deg, { size: 92 }).innerHTML; hop(q.cr); },
    letters: (on) => { for (const [deg, q] of perches) q.tag.textContent = on ? `${q.c.solfege} \u00b7 ${q.c.letter}` : q.c.solfege; },
  };
}
