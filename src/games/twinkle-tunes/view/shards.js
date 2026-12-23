// The Seam board (Chapter 5): the shattered song's pieces on a shelf, and a strip of dark seams to put them in order.
import { LEAD, rng } from './glass.js';

/** Pieces of one pane look alike when they are the same music: a phrase that comes back comes back in the same glass. */
// none of these is one of the eight friends' colours: a colour in this game is a note, and a shard is a whole phrase
const SHARD_GLASS = ['teal', 'pink', 'sky', 'gold', 'forest', 'cream'];
export const shardGlasses = (shards) => { const seen = []; return shards.map((ph) => { const key = ph.join(','); let i = seen.indexOf(key); if (i < 0) { seen.push(key); i = seen.length - 1; } return SHARD_GLASS[i % SHARD_GLASS.length]; }); };

/** A broken piece of glass: its own jagged outline (never the same twice), glass texture, a bevel, and the phrase as pearls on a thread. */
function shardSvg(notes, glass, seed, w = 96, h = 110) {
  const r = rng(40 + seed * 7); const j = (m) => (r() - 0.5) * m;
  const pts = [[10 + j(8), 14 + j(8)], [w * 0.46 + j(8), 3 + j(5)], [w - 20 + j(8), 6 + j(6)], [w - 5 + j(5), h * 0.5 + j(14)], [w - 26 + j(8), h - 4 + j(4)], [w * 0.4 + j(10), h - 10 + j(6)], [5 + j(4), h - 14 + j(8)]];
  const ring = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const inset = pts.map(([x, y]) => `${(w / 2 + (x - w / 2) * 0.84).toFixed(1)},${(h / 2 + (y - h / 2) * 0.84).toFixed(1)}`).join(' ');
  const lo = Math.min(...notes); const hi = Math.max(...notes); const span = Math.max(1, hi - lo);
  const X = (i) => 16 + (i / Math.max(1, notes.length - 1)) * (w - 32); const Y = (d) => h - 28 - ((d - lo) / span) * (h - 70);
  const dots = notes.map((d, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(d).toFixed(1)}" r="4.4" fill="#FFF6D8" stroke="${LEAD}" stroke-width="1.4"/>`).join('');
  const line = notes.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(d).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" aria-hidden="true" overflow="visible">
  <polygon points="${ring}" fill="url(#g-${glass})" filter="url(#grain)" stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="${inset}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".28"/>
  <path d="M${pts[0][0] + 5} ${pts[0][1] + 9} L${pts[1][0]} ${pts[1][1] + 8} L${pts[2][0] - 6} ${pts[2][1] + 12}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  <polygon points="${pts[0][0] + 4},${pts[0][1] + 4} ${pts[1][0]},${pts[1][1] + 3} ${(pts[1][0] + w / 2) / 2},${h * 0.36} ${pts[0][0] + 10},${h * 0.4}" fill="url(#hot)" opacity=".55"/>
  <path d="${line}" fill="none" stroke="#07060C" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/><path d="${line}" fill="none" stroke="#FFF6D8" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>${dots}</svg>`;
}

export function createShards(app, p, host, hooks) {
  const root = document.createElement('div'); root.className = 'shards'; host.appendChild(root);
  const n = p.shards.length;
  const seams = []; const shardEls = []; const glasses = shardGlasses(p.shards);
  const ledges = [0, 1].map(() => { const l = document.createElement('i'); l.className = 'shelf-ledge'; root.appendChild(l); return l; });
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'seam-slot'; s.dataset.i = String(i); s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', `Seam ${i + 1}`);
    s.innerHTML = `<span class="pips">${Array.from({ length: i + 1 }, () => '<b></b>').join('')}</span>`;
    root.appendChild(s); seams.push(s);
  }
  for (let k = 0; k < n; k++) {
    const e = document.createElement('div'); e.className = 'shard'; e.dataset.k = String(k); e.setAttribute('role', 'button'); e.tabIndex = 0;
    e.setAttribute('aria-label', `Shard ${k + 1}`);
    e.innerHTML = shardSvg(p.shards[k], glasses[k], k);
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
    // a tall board keeps the pieces on two shelf rows, so each is big enough to read its shape
    const shelfRows = rows === 2 || fh >= 330 ? 2 : 1; const sper = Math.ceil(n / shelfRows); G.per = sper; G.shelfRows = shelfRows;
    const gap = 6 * u; const seamS0 = Math.max(Math.min((fw - gap * (per - 1)) / per, 76 * u), 56);
    let sw = Math.min(fw / sper - gap, (shelfRows === 2 && !phone ? 124 : 88) * u); let sh = sw * 1.14;
    const room = (fh - seamS0 * rows - gap * (rows - 1) - 34 * u - gap * shelfRows) / shelfRows; if (sh > room && room > 40) { sh = room; sw = sh / 1.14; }
    G.w = sw; G.h = sh;
    const seamS = Math.max(Math.min((fw - gap * (per - 1)) / per, 76 * u), 56);
    G.seam = []; G.seamS = seamS;
    const seamRows = rows; const seamH = seamS * seamRows + gap * (seamRows - 1);
    const y0 = Math.max(4, (fh - seamH - sh * shelfRows - 24 * u - gap * shelfRows) / 2);
    seams.forEach((s, i) => { const r = Math.floor(i / per); const c = i % per; const inRow = Math.min(per, n - r * per); const x0 = (fw - inRow * seamS - (inRow - 1) * gap) / 2; const q = { x: x0 + c * (seamS + gap), y: y0 + r * (seamS + gap), w: seamS, h: seamS }; G.seam[i] = q; Object.assign(s.style, { left: `${q.x}px`, top: `${q.y}px`, width: `${q.w}px`, height: `${q.h}px` }); });
    render(state, true);
  }
  function render(st, instant = false) {
    state = { ...state, ...st };
    const order = state.work.order || []; const u = app.frame.u; const phone = app.frame.mode === 'phone';
    const per = G.per || n; const gap = 6 * u;
    const shelf = [...Array(n).keys()].filter((k) => !order.includes(k));
    // shelf order is the starting shuffle
    const start = p.start.filter((k) => shelf.includes(k));
    const shelfY = G.seam[0] ? G.seam[n - 1].y + G.seamS + 22 * u : 0;
    G.pos = [];
    const w = G.w; const h = G.h;
    ledges.forEach((l, r) => { const on = r < (G.shelfRows || 1); l.style.display = on ? '' : 'none'; Object.assign(l.style, { left: `${6 * u}px`, top: `${shelfY + r * (h + gap) + h - 8 * u}px`, width: `${G.fw - 12 * u}px`, height: `${20 * u}px` }); });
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
