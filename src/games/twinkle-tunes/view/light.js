// Light that glows: bloom around lit windows, coloured spill on the floor, slow rays and drifting motes.
// One canvas drawn at a quarter of the resolution and scaled up (soft in both engines). It redraws only
// while the page is visible and motion is allowed; the spill is cached until a pane lights.
import { rng } from './glass.js';

const SCALE = 0.25;

export function createLight(host) {
  const canvas = document.createElement('canvas');
  canvas.className = 'light';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const spill = document.createElement('canvas');
  spill.width = 96; spill.height = 72;
  let spec = null; let W = 0; let H = 0; let raf = 0; let last = 0; let t0 = 0;
  let motes = []; let spillDirty = true; let flashes = [];
  const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(w, h) {
    W = w; H = h;
    canvas.width = Math.max(8, Math.round(w * SCALE)); canvas.height = Math.max(8, Math.round(h * SCALE));
    spillDirty = true;
    draw(0);
  }

  function buildMotes() {
    const r = rng(41);
    const n = spec?.motes?.n ?? 36;
    motes = Array.from({ length: W < 560 ? Math.round(n / 2) : n }, () => ({ x: r() * W, y: r() * H, r: 0.8 + r() * 1.4, a: 0.15 + r() * 0.35, ph: r() * 6.28, vx: (r() - 0.5) * 8, vy: (r() - 0.5) * 6 }));
  }

  function set(next) { spec = next; buildMotes(); spillDirty = true; draw(0); }

  /** Replace the lit panes of window i (normalised polygons in the window's own box). */
  function setPanes(i, panes) { if (spec?.windows?.[i]) { spec.windows[i].panes = panes; spillDirty = true; if (!raf) draw(0); } }

  function paintSpill() {
    const o = spill.getContext('2d');
    o.clearRect(0, 0, 96, 72);
    o.globalCompositeOperation = 'lighter';
    for (const win of spec?.windows || []) {
      for (const p of win.panes || []) {
        o.fillStyle = p.color; o.globalAlpha = p.alpha ?? 0.3; o.beginPath();
        p.poly.forEach(([u, v], k) => {
          const fx = (0.22 + u * 0.56 + (v - 0.3) * 0.25) * 96;
          const fy = (0.62 + v * 0.3) * 72;
          k ? o.lineTo(fx, fy) : o.moveTo(fx, fy);
        });
        o.closePath(); o.fill();
      }
    }
    spillDirty = false;
  }

  function draw(now) {
    if (!spec || !W) return;
    if (!now) now = performance.now();
    const t = Math.max(0, (now - t0) / 1000);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    const still0 = still();
    // bloom
    for (const win of spec.windows || []) {
      const r = win.rect; if (!r) continue;
      const cx = r.x + r.w / 2; const cy = r.y + r.h / 2; const rad = Math.max(r.w, r.h) * 1.4;
      const g = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      const [c1, c2] = win.bloom || ['rgba(255,170,90,.26)', 'rgba(120,60,200,.10)'];
      g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      for (const p of win.panes || []) {
        const pc = p.poly.reduce((a, [u, v]) => [a[0] + u / p.poly.length, a[1] + v / p.poly.length], [0, 0]);
        const px = r.x + pc[0] * r.w; const py = r.y + (1 - pc[1]) * r.h; const pr = Math.max(r.w, r.h) * 0.22;
        const h = ctx.createRadialGradient(px, py, 0, px, py, pr);
        h.addColorStop(0, p.color); h.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.14; ctx.fillStyle = h; ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      }
    }
    ctx.globalAlpha = 1;
    // spill on the floor
    const fl = spec.floor;
    if (fl && (spec.windows || []).some((w) => w.panes?.length)) {
      if (spillDirty) paintSpill();
      const sway = still0 ? 0 : Math.sin(t / 14 * 6.28) * 6;
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 1; ctx.drawImage(spill, fl.x + sway, fl.y, fl.w, fl.h);
      ctx.globalAlpha = 0.6; ctx.drawImage(spill, fl.x + sway - 6, fl.y + 6, fl.w, fl.h);
      ctx.globalAlpha = 1;
    }
    // rays
    for (const ray of spec.rays || []) {
      const sw = still0 ? 0 : Math.sin(t / 14 * 6.28 + (ray.ph || 0)) * 1.5 * Math.PI / 180;
      ctx.save(); ctx.translate(ray.x0, ray.y0); ctx.rotate(sw + (ray.tilt || 0));
      const len = ray.len; const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, ray.color || 'rgba(255,217,160,.09)'); g.addColorStop(1, 'rgba(255,217,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ray.w0, 0); ctx.lineTo(ray.w0 + ray.w1, len); ctx.lineTo(-ray.w1 * 0.2, len); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // flashes: a pulse of coloured light when a friend sings
    flashes = flashes.filter((f) => now - f.t < 900);
    for (const f of flashes) {
      const k = Math.min(1, Math.max(0, (now - f.t) / 900)); const rad = 40 + 120 * k;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
      g.addColorStop(0, f.color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.28 * (1 - k); ctx.fillStyle = g; ctx.fillRect(f.x - rad, f.y - rad, rad * 2, rad * 2);
    }
    ctx.globalAlpha = 1;
    // motes
    const tint = spec.tint || '#FFE2B0';
    ctx.fillStyle = tint;
    for (const m of motes) {
      const x = ((m.x + (still0 ? 0 : t * m.vx) + Math.sin(t * 0.4 + m.ph) * 6) % W + W) % W;
      const y = ((m.y + (still0 ? 0 : t * m.vy) + Math.cos(t * 0.3 + m.ph) * 4) % H + H) % H;
      ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t * 0.8 + m.ph));
      ctx.beginPath(); ctx.arc(x, y, m.r * 2.2, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function frame(now) {
    raf = 0;
    if (document.hidden || still()) return;
    if (now - last > 33) { last = now; draw(now); }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !still() && !document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  const vis = () => { if (document.hidden) stop(); else start(); };
  document.addEventListener('visibilitychange', vis);

  return {
    canvas, resize, set, setPanes, start, stop,
    flash(color, x, y) { flashes.push({ color, x, y, t: performance.now() }); if (still()) draw(performance.now()); },
    destroy() { stop(); document.removeEventListener('visibilitychange', vis); canvas.remove(); },
  };
}
