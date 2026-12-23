// The Seam board (Chapter 5): the shattered song's pieces on a shelf, and a strip of dark seams to put them in order.
import { creatureOf } from '../data/creatures.js';
import { GLASS, LEAD } from './glass.js';

function shardSvg(notes, first, w = 96, h = 110) {
  const g = creatureOf(first).glass; const [a, b, c] = GLASS[g];
  const lo = Math.min(...notes); const hi = Math.max(...notes); const span = Math.max(1, hi - lo);
  const dots = notes.map((d, i) => `<circle cx="${14 + (i / Math.max(1, notes.length - 1)) * (w - 28)}" cy="${h - 22 - ((d - lo) / span) * (h - 62)}" r="3.6" fill="#FFF6D8" stroke="${LEAD}" stroke-width="1"/>`).join('');
  const line = notes.map((d, i) => `${i ? 'L' : 'M'}${14 + (i / Math.max(1, notes.length - 1)) * (w - 28)} ${h - 22 - ((d - lo) / span) * (h - 62)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" aria-hidden="true" overflow="visible"><defs><linearGradient id="sh${first}${notes.length}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
  <polygon points="10,14 ${w - 20},4 ${w - 6},${h - 18} ${w - 28},${h - 4} 6,${h - 12}" fill="url(#sh${first}${notes.length})" stroke="${LEAD}" stroke-width="4.5" stroke-linejoin="round"/>
  <polygon points="16,18 ${w - 24},10 ${w - 14},34 22,40" fill="url(#hot)" opacity=".7"/>
  <path d="${line}" fill="none" stroke="#FFF6D8" stroke-width="1.4" opacity=".6"/>${dots}</svg>`;
}

export function createShards(app, p, host, hooks) {
  const root = document.createElement('div'); root.className = 'shards'; host.appendChild(root);
  const n = p.shards.length;
  const seams = []; const shardEls = [];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'seam-slot'; s.dataset.i = String(i); s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', `Seam ${i + 1}`);
    s.innerHTML = `<span class="pips">${Array.from({ length: i + 1 }, () => '<b></b>').join('')}</span>`;
    root.appendChild(s); seams.push(s);
  }
  for (let k = 0; k < n; k++) {
    const e = document.createElement('div'); e.className = 'shard'; e.dataset.k = String(k); e.setAttribute('role', 'button'); e.tabIndex = 0;
    e.setAttribute('aria-label', `Shard ${k + 1}`);
    e.innerHTML = shardSvg(p.shards[k], p.shards[k][0]);
    root.appendChild(e); shardEls.push(e);
    let o = null;
    e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); e.setPointerCapture?.(ev.pointerId); o = { x: ev.clientX, y: ev.clientY, moved: false, id: ev.pointerId }; hooks.onPress?.(k); });
    e.addEventListener('pointermove', (ev) => { if (!o || ev.pointerId !== o.id) return; const dx = ev.clientX - o.x; const dy = ev.clientY - o.y; if (!o.moved && Math.hypot(dx, dy) < 10) return; o.moved = true; e.style.transition = 'none'; e.style.zIndex = '40'; e.style.scale = '1.06'; e.style.translate = `${G.pos[k].x + dx}px ${G.pos[k].y + dy - 10}px`; });
    const end = (ev) => { if (!o || ev.pointerId !== o.id) return; const c = o; o = null; e.releasePointerCapture?.(ev.pointerId); e.style.zIndex = ''; if (c.moved) hooks.onDrop?.(k, ev.clientX, ev.clientY); else hooks.onTap?.(k); render(state); };
    e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hooks.onPress?.(k); hooks.onTap?.(k); } });
  }
  const G = { fw: 0, fh: 0, pos: [], seam: [], w: 0, h: 0 };
  let state = { work: { order: [] }, solved: false };

  function layout(fw, fh) {
    const u = app.frame.u; const phone = app.frame.mode === 'phone';
    G.fw = fw; G.fh = fh; root.style.width = `${fw}px`; root.style.height = `${fh}px`;
    const rows = phone && n > 4 ? 2 : 1; const per = Math.ceil(n / rows);
    const gap = 6 * u; const sw = Math.min(fw / per - gap, 88 * u); const sh = sw * 1.14; G.w = sw; G.h = sh;
    const seamS = Math.max(Math.min((fw - gap * (per - 1)) / per, 76 * u), 56);
    G.seam = []; G.seamS = seamS;
    const seamRows = rows; const seamH = seamS * seamRows + gap * (seamRows - 1);
    const y0 = Math.max(4, (fh - seamH - sh * rows - 24 * u - gap * rows) / 2);
    seams.forEach((s, i) => { const r = Math.floor(i / per); const c = i % per; const inRow = Math.min(per, n - r * per); const x0 = (fw - inRow * seamS - (inRow - 1) * gap) / 2; const q = { x: x0 + c * (seamS + gap), y: y0 + r * (seamS + gap), w: seamS, h: seamS }; G.seam[i] = q; Object.assign(s.style, { left: `${q.x}px`, top: `${q.y}px`, width: `${q.w}px`, height: `${q.h}px` }); });
    render(state, true);
  }
  function render(st, instant = false) {
    state = { ...state, ...st };
    const order = state.work.order || []; const u = app.frame.u; const phone = app.frame.mode === 'phone';
    const rows = phone && n > 4 ? 2 : 1; const per = Math.ceil(n / rows); const gap = 6 * u;
    const shelf = [...Array(n).keys()].filter((k) => !order.includes(k));
    // shelf order is the starting shuffle
    const start = p.start.filter((k) => shelf.includes(k));
    const shelfY = G.seam[0] ? G.seam[n - 1].y + G.seamS + 22 * u : 0;
    G.pos = [];
    const w = G.w; const h = G.h;
    order.forEach((k, slot) => { const q = G.seam[slot]; const sc = Math.min(q.w / w, q.h / h) * 0.96; G.pos[k] = { x: q.x + (q.w - w) / 2, y: q.y + (q.h - h) / 2, s: sc, placed: true }; });
    start.forEach((k, i) => { const r = Math.floor(i / per); const c = i % per; const inRow = Math.min(per, start.length - r * per); const rowW = inRow * (w + gap) - gap; const x = (G.fw - rowW) / 2 + c * (w + gap); G.pos[k] = { x, y: shelfY + r * (h + gap), s: 1, placed: false }; });
    shardEls.forEach((e, k) => {
      const q = G.pos[k]; if (!q) return;
      Object.assign(e.style, { left: '0px', top: '0px', width: `${w}px`, height: `${h}px` });
      e.style.transition = instant ? 'none' : 'translate .26s cubic-bezier(.3,.8,.3,1), scale .26s';
      e.style.translate = `${q.x}px ${q.y}px`; e.style.scale = String(q.s);
      e.classList.toggle('placed', q.placed);
    });
    seams.forEach((s, i) => { s.classList.toggle('filled', i < order.length); s.classList.toggle('cursor', i === order.length && !state.solved); s.classList.toggle('solved', !!state.solved && i < order.length - 0); });
  }
  const seamIndexAt = (x, y) => { const r = root.getBoundingClientRect(); let best = -1; let bd = Infinity; G.seam.forEach((q, i) => { const dx = Math.max(0, Math.abs(x - (r.left + q.x + q.w / 2)) - q.w / 2); const dy = Math.max(0, Math.abs(y - (r.top + q.y + q.h / 2)) - q.h / 2); const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = i; } }); return bd <= 70 ? best : -1; };
  return {
    el: root, kind: 'shards', layout, render, seamIndexAt,
    slotCount: () => n,
    slotRect: (i) => { const e = seams[i]; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; },
    shardRect: (k) => { const q = shardEls[k].getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; },
    nearestSlot: seamIndexAt,
    pulse: (k) => { const e = shardEls[k]; if (!e) return; e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); },
    halo: (k, on) => shardEls[k]?.classList.toggle('halo', on),
  };
}
