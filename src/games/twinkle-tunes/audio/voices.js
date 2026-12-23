// The five instruments, rebuilt as glass, bell, harp, organ and choir. Every note starts through withMix,
// so a sleeping AudioContext cannot swallow it. Notes may be held (a finger is down) or timed.
import { withMix } from '../../../sound.js';
import { buildRoom } from './room.js';
import { degreeFreq } from '../logic/music.js';
import { VOICE_IDS } from '../logic/save.js';

const UNPLUG_MS = 400;
const MAX_RINGING = 10;

function unplug(nodes) { for (const n of nodes) { try { n.disconnect(); } catch { /* already unplugged */ } } }

export function createVoices(audio) {
  let ctx = null; let graph = null; let kind = 'glass'; let closed = false; let gen = 0; let noiseBuf = null;
  let roomSettings = { feedback: 0.74, wet: 0.46 };
  const ringing = []; const playing = new Map(); const scheduled = new Set(); const fingers = new Set();

  function ensure(next, master) {
    if (graph && ctx === next) return graph;
    unplug(graph?.bus || []);
    ctx = next; noiseBuf = null; graph = buildRoom(next, master); graph.set(roomSettings);
    return graph;
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    const rate = ctx.sampleRate || 44100; const len = Math.max(1, Math.floor(rate * 0.04));
    noiseBuf = ctx.createBuffer(1, len, rate); const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) { const e = 1 - i / len; d[i] = (Math.random() * 2 - 1) * e * e; }
    return noiseBuf;
  }
  /** A 14 ms breath of noise: each friend's own little character, while the pitch stays pure. */
  function breath(target, time, freq, peak = 0.02) {
    const src = ctx.createBufferSource(); src.buffer = noise();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, time); f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(Math.max(0.0001, peak), time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);
    src.connect(f); f.connect(g); g.connect(target); src.start(time); src.stop(time + 0.05);
    return src;
  }
  function track(v) { ringing.push(v); while (ringing.length > MAX_RINGING) ringing.shift().stop(); return v; }
  function makeVoice(group, sources, time, held, endAt) {
    let ended = false;
    const v = {
      held, endAt,
      stop() {
        if (ended) return; ended = true; scheduled.delete(v);
        const now = ctx?.currentTime ?? 0;
        if (now < time - 0.005) { try { group.disconnect(); } catch { /* */ } return; }
        try { group.gain.cancelScheduledValues(now); group.gain.setValueAtTime(Math.max(0.0001, group.gain.value), now); group.gain.setTargetAtTime(0.0001, now, 0.06); } catch { /* */ }
        for (const s of sources) { try { s.stop(now + 0.4); } catch { /* */ } }
      },
    };
    return v;
  }
  const osc = (type, f, time, stopAt, dest, gain = 1) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, time);
    const g = ctx.createGain(); g.gain.value = gain; o.connect(g); g.connect(dest); o.start(time); o.stop(stopAt); return o;
  };

  // Each voice: (freq, { time, gain, dur }) -> voice. dur 0 = held until stop().
  function glassV(freq, { time, gain, dur }) {
    const group = ctx.createGain(); group.connect(graph.dry);
    const end = dur > 0 ? time + Math.max(0.3, dur) : 0; const stopAt = end ? end + 1.6 : time + 12;
    group.gain.setValueAtTime(0.0001, time); group.gain.exponentialRampToValueAtTime(0.14 * gain, time + 0.018);
    if (end) { group.gain.setTargetAtTime(0.06 * gain, time + 0.05, 0.5); group.gain.setTargetAtTime(0.0001, end, 0.45); } else group.gain.setTargetAtTime(0.05 * gain, time + 0.06, 1.2);
    const srcs = [];
    const vib = ctx.createOscillator(); vib.frequency.value = 5.2; const vd = ctx.createGain(); vd.gain.setValueAtTime(0, time); vd.gain.setValueAtTime(0, time + 0.2); vd.gain.linearRampToValueAtTime(freq * 0.0035, time + 0.6); vib.connect(vd); vib.start(time); vib.stop(stopAt); srcs.push(vib);
    [[1, 1], [2.32, 0.28], [4.25, 0.1], [6.63, 0.04]].forEach(([r, g]) => { const o = osc('sine', freq * r, time, stopAt, group, g); vd.connect(o.frequency); srcs.push(o); });
    return makeVoice(group, srcs, time, !end, stopAt);
  }
  function bellV(freq, { time, gain, dur }) {
    const group = ctx.createGain(); group.connect(graph.dry);
    group.gain.setValueAtTime(0.0001, time); group.gain.exponentialRampToValueAtTime(0.12 * gain, time + 0.01); group.gain.exponentialRampToValueAtTime(0.0001, time + 2.2);
    const srcs = [1, 2.0, 2.4, 3.0, 4.1].map((r, i) => osc('sine', freq * r, time, time + 2.3, group, [1, 0.42, 0.25, 0.14, 0.07][i]));
    srcs.push(breath(group, time, 1800, 0.03 * gain));
    void dur; return makeVoice(group, srcs, time, false, time + 2.3);
  }
  function harpV(freq, { time, gain }) {
    const group = ctx.createGain(); group.connect(graph.dry);
    group.gain.setValueAtTime(0.0001, time); group.gain.exponentialRampToValueAtTime(0.2 * gain, time + 0.004); group.gain.exponentialRampToValueAtTime(0.0001, time + 1.3);
    const srcs = [osc('triangle', freq, time, time + 1.4, group, 1), osc('sine', freq * 2, time, time + 1.0, group, 0.25), breath(group, time, 2600, 0.05 * gain)];
    return makeVoice(group, srcs, time, false, time + 1.4);
  }
  function organV(freq, { time, gain, dur }) {
    const group = ctx.createGain(); group.connect(graph.dry);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(group);
    const end = dur > 0 ? time + Math.max(0.3, dur) : 0; const stopAt = end ? end + 0.6 : time + 12;
    group.gain.setValueAtTime(0.0001, time); group.gain.linearRampToValueAtTime(0.09 * gain, time + 0.06);
    if (end) group.gain.setTargetAtTime(0.0001, end, 0.1);
    const srcs = [[1, 1], [2, 0.5], [3, 0.25], [4, 0.12]].map(([r, g]) => osc('sine', freq * r, time, stopAt, lp, g));
    return makeVoice(group, srcs, time, !end, stopAt);
  }
  function choirV(freq, { time, gain, dur }) {
    const group = ctx.createGain(); group.connect(graph.dry);
    const end = dur > 0 ? time + Math.max(0.35, dur) : 0; const stopAt = end ? end + 0.8 : time + 12;
    group.gain.setValueAtTime(0.0001, time); group.gain.linearRampToValueAtTime(0.1 * gain, time + 0.12);
    if (end) group.gain.setTargetAtTime(0.0001, end, 0.16);
    const srcs = [];
    for (const det of [0, 1.004]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * (det || 1), time);
      for (const [ff, q, g] of [[300, 5, 0.9], [870, 6, 0.5]]) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = ff; f.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; o.connect(f); f.connect(gg); gg.connect(group); }
      o.start(time); o.stop(stopAt); srcs.push(o);
    }
    return makeVoice(group, srcs, time, !end, stopAt);
  }
  const make = (freq, opt, as = kind) => ({ glass: glassV, bell: bellV, harp: harpV, organ: organV, choir: choirV }[as] || glassV)(freq, opt);

  return {
    get voice() { return kind; },
    setVoice(next) { if (VOICE_IDS.includes(next)) kind = next; },
    setRoom(s) { roomSettings = { ...roomSettings, ...s }; graph?.set(roomSettings); },
    /** A note not tied to a finger. `deg` is a degree 0..7 (or pass `freq`). */
    note(deg, { at = 0, dur = 0.6, gain = 1, soft = false, freq = null } = {}) {
      if (closed) return; const f = freq || degreeFreq(deg); if (!(f > 0)) return;
      const g0 = gen;
      withMix(audio, (current, dest, time) => {
        if (closed || g0 !== gen) return;
        try {
          ensure(current, dest);
          for (const old of scheduled) if (old.endAt < (current.currentTime || 0)) scheduled.delete(old);
          const when = (time || current.currentTime || 0) + 0.02 + Math.max(0, at);
          const v = make(f, { time: when, gain, dur }, soft && kind === 'choir' ? 'glass' : kind);
          breath(graph.dry, when, 900 + 160 * (deg ?? 0), 0.02 * gain);
          scheduled.add(v);
          while (scheduled.size > 18) { const o = scheduled.values().next().value; scheduled.delete(o); o.stop(); }
        } catch { /* a sound must not break the tap that asked for it */ }
      });
    },
    /** A note held while a finger is down (free play). */
    hold(id, deg) {
      if (closed) return; const f = degreeFreq(deg); fingers.add(id);
      withMix(audio, (current, dest, time) => {
        if (closed) return;
        try {
          ensure(current, dest);
          const when = (time || current.currentTime || 0) + 0.005;
          if (!fingers.has(id)) { track(make(f, { time: when, gain: 0.9, dur: 0.7 })); return; }
          const prev = playing.get(id); if (prev?.held) prev.stop();
          const v = make(f, { time: when, gain: 0.9, dur: 0 }); breath(graph.dry, when, 900 + 160 * deg, 0.02);
          if (!v.held) track(v); playing.set(id, v);
        } catch { /* */ }
      });
    },
    release(id) { fingers.delete(id); const v = playing.get(id); if (!v) return; playing.delete(id); if (v.held) v.stop(); },
    releaseAll() { fingers.clear(); for (const v of playing.values()) if (v.held) v.stop(); playing.clear(); },
    /** A tiny lead "tink" or glass tick: the interface's own sounds, very quiet. */
    tink(freq, ms = 40, peak = 0.05) {
      if (closed) return;
      withMix(audio, (current, dest, time) => {
        try {
          ensure(current, dest); const t = (time || current.currentTime || 0) + 0.003;
          const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq; const g = ctx.createGain();
          g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000); o.connect(g); g.connect(graph.dry); o.start(t); o.stop(t + ms / 1000 + 0.02);
        } catch { /* */ }
      });
    },
    /** Raw access for pads and shimmers: fn(ctx, dest(dry), when). */
    raw(fn) { if (closed) return; withMix(audio, (current, dest, time) => { try { ensure(current, dest); fn(current, graph.dry, (time || current.currentTime || 0) + 0.02); } catch { /* */ } }); },
    stopScheduled() { gen += 1; for (const v of [...scheduled]) v.stop(); scheduled.clear(); },
    dispose() {
      if (closed) return; closed = true; gen += 1; this.releaseAll(); this.stopScheduled();
      for (const v of ringing) v.stop(); ringing.length = 0;
      const old = graph?.bus || []; graph = null; if (old.length) setTimeout(() => unplug(old), UNPLUG_MS);
    },
  };
}
