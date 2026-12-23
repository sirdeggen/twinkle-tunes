// The Steps board: a little stone stair rising left to right; one creature stands on each step.
// Drag one onto another's step to swap, or tap one and tap another. A thread joins their heads.
import { creatureEl, sing, hop } from './creature.js';
import { creatureOf } from '../data/creatures.js';

export function createSteps(app, p, host, hooks) {
  const n = p.start.length;
  const field = document.createElement('div'); field.className = 'steps';
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'steps-svg'); svg.setAttribute('aria-hidden', 'true');
  field.appendChild(svg);
  host.appendChild(field);
  const els = new Map(); // degree -> element
  for (const deg of p.tray) {
    const el = creatureEl(deg, { size: 90 });
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    const c = creatureOf(deg); el.setAttribute('aria-label', `${c.name}, sings ${c.solfege}`);
    field.appendChild(el); els.set(deg, el);
  }
  const G = { fw: 0, fh: 0, sw: 0, size: 0, base: 0, top: [] };
  let notes = [...p.start]; let sel = null; let drag = null; let solvedView = false; let feedback = [];

  function geometry(fw, fh) {
    const sw = fw / n; const size = Math.min(sw * 0.92, 132, fh * 0.34);
    const dh = Math.min(30 * app.frame.u * (8 / Math.max(n, 3)) * 0.85 + 8, (fh - size - 50) / Math.max(1, n - 1));
    const base = fh - 8; const h0 = 36 * app.frame.u;
    Object.assign(G, { fw, fh, sw, size, base, dh, h0 });
  }
  const stepTop = (i) => G.base - (G.h0 + i * G.dh);
  const slotPos = (i) => ({ x: i * G.sw + (G.sw - G.size) / 2, y: stepTop(i) - G.size + 6 });

  function drawStairs() {
    let s = `<defs><linearGradient id="stp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A90C8"/><stop offset=".25" stop-color="#6A628F"/><stop offset="1" stop-color="#2A2745"/></linearGradient><linearGradient id="stpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#C8892A"/></linearGradient></defs>`;
    for (let i = 0; i < n; i++) { const q = slotPos(i); const c = creatureOf(notes[i]); s += `<radialGradient id="sg${i}" cx="${q.x + G.size / 2}" cy="${q.y + G.size * 0.55}" r="${G.size * 0.95}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.hex}" stop-opacity=".5"/><stop offset="1" stop-color="${c.hex}" stop-opacity="0"/></radialGradient><circle cx="${q.x + G.size / 2}" cy="${q.y + G.size * 0.55}" r="${G.size * 0.95}" fill="url(#sg${i})"/>`; }
    for (let i = 0; i < n; i++) {
      const x = i * G.sw + 4; const w = G.sw - 8; const y = stepTop(i); const h = G.base + 8 - y;
      const glow = feedback[i];
      s += `<g class="stp ${glow ? 'ok' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${glow ? 'url(#stpg)' : 'url(#stp)'}" stroke="#07060C" stroke-width="4"/><path d="M${x + 6} ${y + 4} H${x + w - 6}" stroke="#fff" stroke-width="2" opacity="${glow ? 0.7 : 0.25}"/><path d="M${x + 4} ${y + 16} H${x + w - 4} M${x + w * 0.5} ${y + 16} V${y + 40}" stroke="#07060C" stroke-width="1.6" opacity=".35" fill="none"/>`;
      // pips on the step: the scale degree, so height is never only colour
      for (let k = 0; k <= i; k++) s += `<circle cx="${x + w / 2 - (i * 5) + k * 10}" cy="${y + h - 12}" r="2.4" fill="#F4ECD8" opacity=".55"/>`;
      s += '</g>';
    }
    // the thread joining the heads
    const pts = notes.map((deg, i) => { const q = slotPos(i); return [q.x + G.size / 2, q.y + G.size * 0.15]; });
    const sorted = solvedView;
    const d = pts.map((q, i) => (i ? `L${q[0].toFixed(1)} ${q[1].toFixed(1)}` : `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`)).join(' ');
    s += `<path d="${d}" fill="none" stroke="${sorted ? '#FFD27A' : '#8F8AB8'}" stroke-width="${sorted ? 4 : 2.4}" stroke-linejoin="round" stroke-linecap="round" opacity="${sorted ? 0.95 : 0.55}" ${sorted ? 'filter="url(#blur2)"' : ''}/>`;
    svg.innerHTML = s;
  }

  function place(animate = true) {
    notes.forEach((deg, i) => {
      const el = els.get(deg); if (!el || el === drag?.el) return;
      const q = slotPos(i);
      el.style.width = `${G.size}px`; el.style.height = `${G.size}px`;
      el.style.setProperty('--sz', `${G.size}px`);
      el.style.transition = animate ? 'translate .3s cubic-bezier(.3,.8,.3,1)' : 'none';
      el.style.scale = '1';
      el.style.translate = `${q.x}px ${q.y}px`;
      el.style.zIndex = String(10 + i);
      el.classList.toggle('halo', sel === i);
    });
  }

  function layout(fw, fh) {
    field.style.width = `${fw}px`; field.style.height = `${fh}px`;
    svg.setAttribute('width', fw); svg.setAttribute('height', fh); svg.setAttribute('viewBox', `0 0 ${fw} ${fh}`);
    geometry(fw, fh); drawStairs(); place(false);
  }

  function render(state) {
    notes = state.work.notes.length === n ? [...state.work.notes] : [...p.start];
    sel = state.sel ?? null; solvedView = !!state.solved;
    feedback = notes.map((d, i) => p.feedback === 'slot' && d === p.solution[i]);
    drawStairs(); place(true);
  }

  // ---- input -------------------------------------------------------------------------------
  function indexAt(x) { return Math.max(0, Math.min(n - 1, Math.floor(x / G.sw))); }
  for (const [deg, el] of els) {
    let origin = null;
    el.addEventListener('pointerdown', (e) => {
      if (drag) return;
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      const i = notes.indexOf(deg);
      origin = { x: e.clientX, y: e.clientY, i, moved: false, id: e.pointerId };
      sing(el, 450); hooks.onSing?.(deg, el);
    });
    el.addEventListener('pointermove', (e) => {
      if (!origin || e.pointerId !== origin.id) return;
      const dx = e.clientX - origin.x; const dy = e.clientY - origin.y;
      if (!origin.moved && Math.hypot(dx, dy) < 9) return;
      origin.moved = true; drag = { el };
      const q = slotPos(origin.i);
      el.style.transition = 'none'; el.style.zIndex = '60';
      el.style.scale = '1.08';
      el.style.translate = `${q.x + dx}px ${q.y + dy - 12}px`;
    });
    const end = (e) => {
      if (!origin || e.pointerId !== origin.id) return;
      const o = origin; origin = null; drag = null;
      el.releasePointerCapture?.(e.pointerId);
      if (o.moved) {
        const r = field.getBoundingClientRect();
        const cx = e.clientX - r.left; const j = indexAt(cx);
        const out = e.type === 'pointercancel' || e.clientX < r.left - 20 || e.clientX > r.right + 20 || e.clientY < r.top - 20 || e.clientY > r.bottom + 20;
        if (out) { place(true); return; }
        place(false);
        if (j !== o.i) hooks.onSwap?.(o.i, j); else place(true);
        return;
      }
      if (sel === null) { hooks.onSelect?.(o.i); } else if (sel === o.i) hooks.onSelect?.(null); else hooks.onSwap?.(sel, o.i);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); const i = notes.indexOf(deg); sing(el); if (sel === null) hooks.onSelect?.(i); else if (sel === i) hooks.onSelect?.(null); else hooks.onSwap?.(sel, i); } });
  }

  return {
    el: field, layout, render, kind: 'steps',
    slotRect: (i) => { const r = field.getBoundingClientRect(); const q = slotPos(i); return { x: r.left + q.x, y: r.top + q.y, w: G.size, h: G.size }; },
    creatureRect: (deg) => els.get(deg)?.getBoundingClientRect(),
    creature: (deg) => els.get(deg),
    hop: (deg) => hop(els.get(deg)),
    halo: (deg, on) => els.get(deg)?.classList.toggle('halo', on),
    notesNow: () => [...notes],
  };
}
