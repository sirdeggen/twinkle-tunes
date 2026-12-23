// Ambient beds built from noise and sines, tuned to C and G so they never clash with the singers.
// One bed at a time, crossfaded; ducked while a line or a note plays; off with the Ambience toggle.
import { withMix } from '../../../sound.js';

const TUNING = { C2: 65.41, G2: 98, C3: 130.81, E3: 164.81, G3: 196, C5: 523.25 };

export function createAmbient(audio) {
  let ctx = null; let master = null; let noiseBuf = null; let want = null; let level = 1; let on = true; let current = null; let closed = false;
  const dest = { node: null };

  function ready(next, out) {
    if (ctx === next && master) return;
    ctx = next; noiseBuf = null; master = ctx.createGain(); master.gain.value = 1; master.connect(out); dest.node = out; current = null;
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    const rate = ctx.sampleRate || 44100; const len = rate * 2; noiseBuf = ctx.createBuffer(1, len, rate); const d = noiseBuf.getChannelData(0);
    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
    return noiseBuf;
  }
  const loop = (filterType, freq, q, gain, nodes) => {
    const s = ctx.createBufferSource(); s.buffer = noise(); s.loop = true; const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = gain;
    s.connect(f); f.connect(g); s.start(); nodes.push(s); return { f, g, s };
  };
  const sine = (freq, gain, nodes, dst) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq; const g = ctx.createGain(); g.gain.value = gain; o.connect(g); o.start(); nodes.push(o); return { o, g }; void dst; };
  const lfo = (rate, depth, target, nodes) => { const o = ctx.createOscillator(); o.frequency.value = rate; const g = ctx.createGain(); g.gain.value = depth; o.connect(g); g.connect(target); o.start(); nodes.push(o); };
  const blip = (freq, peak, dur, bed) => { if (!ctx || bed.dead) return; const t = ctx.currentTime + 0.01; const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(freq, t); const g = ctx.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(bed.out); o.start(t); o.stop(t + dur + 0.05); };

  const BEDS = {
    title(bed, n) { const w = loop('bandpass', 500, 0.5, 0.05, n); w.g.connect(bed.out); lfo(0.07, 0.03, w.g.gain, n); bed.timers.push(setInterval(() => blip(TUNING.C5, 0.03, 3, bed), 20000)); },
    porch(bed, n) { const r = loop('lowpass', 3200, 0.4, 0.09 * level, n); r.g.connect(bed.out); bed.timers.push(setInterval(() => blip(2200 + Math.random() * 800, 0.012, 0.04, bed), 380)); },
    tower(bed, n) { const w = loop('bandpass', 400, 0.7, 0.09, n); w.g.connect(bed.out); lfo(0.08, 0.05, w.g.gain, n); for (const [f, g] of [[TUNING.C3, 0.012], [TUNING.G3, 0.008]]) sine(f, g, n).g.connect(bed.out); },
    garden(bed, n) { const h = loop('lowpass', 800, 0.4, 0.02, n); h.g.connect(bed.out); const drip = () => { blip(600 + Math.random() * 300, 0.03, 0.09, bed); bed.timers.push(setTimeout(drip, 1200 + Math.random() * 1300)); }; bed.timers.push(setTimeout(drip, 900)); },
    loft(bed, n) { sine(100, 0.008, n).g.connect(bed.out); for (const [f, g] of [[TUNING.C2, 0.02], [TUNING.G2, 0.014]]) sine(f, g, n).g.connect(bed.out); },
    crypt(bed, n) { for (const [f, g] of [[TUNING.C2, 0.024], [TUNING.G2, 0.016]]) sine(f, g, n).g.connect(bed.out); const c = loop('bandpass', 260, 0.8, 0.03, n); c.g.connect(bed.out); lfo(0.05, 150, c.f.frequency, n); const drip = () => { blip(500 + Math.random() * 200, 0.02, 0.2, bed); bed.timers.push(setTimeout(drip, 2000 + Math.random() * 2500)); }; bed.timers.push(setTimeout(drip, 1500)); bed.timers.push(setInterval(() => { if (Math.random() < 0.5) blip(3000 + Math.random() * 1500, 0.004, 0.015, bed); }, 700)); },
    nave(bed, n) { for (const [f, g] of [[TUNING.C3, 0.018], [TUNING.E3, 0.014], [TUNING.G3, 0.014]]) { const s = sine(f, g, n); s.g.connect(bed.out); lfo(0.05, g * 0.6, s.g.gain, n); } },
  };
  BEDS.free = BEDS.nave; BEDS.ending = BEDS.nave; BEDS.story = BEDS.title; BEDS.wake = BEDS.porch;

  function build(name) {
    if (!ctx || !on || closed) return;
    stopBed(current);
    const bed = { name, nodes: [], timers: [], out: ctx.createGain(), dead: false };
    bed.out.gain.value = 0.0001; bed.out.connect(master);
    try { (BEDS[name] || BEDS.nave)(bed, bed.nodes); } catch { /* an ambience must never break the game */ }
    bed.out.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
    current = bed;
  }
  function stopBed(bed) {
    if (!bed) return; bed.dead = true; for (const t of bed.timers) { clearInterval(t); clearTimeout(t); }
    try { bed.out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5); } catch { /* */ }
    setTimeout(() => { for (const n of bed.nodes) { try { n.stop(); } catch { /* */ } } try { bed.out.disconnect(); } catch { /* */ } }, 2200);
  }
  function apply() {
    if (closed) return;
    withMix(audio, (c, out) => { ready(c, out); if (want && on && (!current || current.name !== want)) build(want); if (!on) { stopBed(current); current = null; } });
  }
  return {
    set(name, lv = 1) { want = name; level = lv; apply(); },
    enable(v) { on = !!v; if (!on) { withMix(audio, () => { stopBed(current); current = null; }); } else apply(); },
    duck() {
      if (!ctx || !master) return;
      try { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.4, t, 0.07); master.gain.setTargetAtTime(1, t + 0.9, 0.3); } catch { /* */ }
    },
    dispose() { closed = true; stopBed(current); current = null; },
  };
}
