// Wooden instruments in a small room. Every note is started through withMix,
// so a sleeping AudioContext cannot swallow it. The room is a set of early
// reflections and a damped comb tail, not one delayed copy of the dry note.

import { withMix } from '../../sound.js';

export const VOICE_IDS = ['bell', 'box', 'piano', 'xylo', 'kitty'];

// Once the last notes have faded, Twinkle's mix comes off the shared speaker.
const UNPLUG_MS = 400;

// Struck notes only. A finger holding the piano is not stolen by this cap.
const MAX_RINGING = 8;

function unplug(nodes) {
  for (const node of nodes) {
    try {
      node.disconnect();
    } catch {
      // Already unplugged.
    }
  }
}

function buildRoom(ctx, master) {
  const bus = [];
  const add = (node) => {
    bus.push(node);
    return node;
  };

  const dry = add(ctx.createGain());
  dry.gain.value = 1;

  const comp = add(ctx.createDynamicsCompressor());
  comp.threshold.value = -22;
  comp.knee.value = 14;
  comp.ratio.value = 2.2;
  comp.attack.value = 0.012;
  comp.release.value = 0.28;

  const makeup = add(ctx.createGain());
  makeup.gain.value = 1.02;

  dry.connect(comp);
  comp.connect(makeup);
  makeup.connect(master);

  // A short predelay, then walls. The dry note stays in front.
  const send = add(ctx.createGain());
  send.gain.value = 0.9;
  dry.connect(send);

  const pre = add(ctx.createDelay(0.15));
  pre.delayTime.value = 0.011;
  send.connect(pre);

  const air = add(ctx.createBiquadFilter());
  air.type = 'lowpass';
  air.frequency.value = 2200;
  air.Q.value = 0.45;

  const wet = add(ctx.createGain());
  wet.gain.value = 0.4;
  air.connect(wet);
  wet.connect(comp);

  const early = [
    [0.017, 0.24],
    [0.026, 0.16],
    [0.034, 0.11],
    [0.047, 0.07],
  ];
  for (const [seconds, amount] of early) {
    const delay = add(ctx.createDelay(0.15));
    delay.delayTime.value = seconds;
    const gain = add(ctx.createGain());
    gain.gain.value = amount;
    pre.connect(delay);
    delay.connect(gain);
    gain.connect(air);
  }

  // Four combs at different lengths, each damped, so the tail is a room.
  const combs = [
    [0.037, 0.66],
    [0.043, 0.63],
    [0.053, 0.6],
    [0.067, 0.57],
  ];
  for (const [seconds, feedback] of combs) {
    const delay = add(ctx.createDelay(0.2));
    delay.delayTime.value = seconds;
    const damp = add(ctx.createBiquadFilter());
    damp.type = 'lowpass';
    damp.frequency.value = 1600;
    const back = add(ctx.createGain());
    back.gain.value = feedback;
    const tap = add(ctx.createGain());
    tap.gain.value = 0.2;
    pre.connect(delay);
    delay.connect(damp);
    damp.connect(back);
    back.connect(delay);
    delay.connect(tap);
    tap.connect(air);
  }

  return { dry, bus };
}

// Every sound goes through the shared audio (one AudioContext for the hub).
export function createVoices(audio) {
  let ctx = null;
  let graph = null;
  let kind = 'bell';
  let closed = false;
  let generation = 0;
  let noiseBuffer = null;
  const playing = new Map();
  const ringing = [];
  const scheduled = new Set();
  const fingers = new Set();
  const pending = new Map();

  function ensure(next, master) {
    if (graph && ctx === next) return graph;
    unplug(graph?.bus || []);
    ctx = next;
    noiseBuffer = null;
    graph = buildRoom(next, master);
    return graph;
  }

  function noise() {
    if (noiseBuffer) return noiseBuffer;
    const rate = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.floor(rate * 0.04));
    noiseBuffer = ctx.createBuffer(1, length, rate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const envelope = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * envelope * envelope;
    }
    return noiseBuffer;
  }

  function track(voice) {
    ringing.push(voice);
    while (ringing.length > MAX_RINGING) ringing.shift().stop();
    return voice;
  }

  function makeVoice(group, sources, time, held, endAt) {
    let ended = false;
    const voice = {
      held,
      endAt,
      stop() {
        if (ended) return;
        ended = true;
        scheduled.delete(voice);
        const now = ctx?.currentTime ?? 0;
        if (now < time - 0.005) {
          try {
            group.disconnect();
          } catch {
            // Already unplugged.
          }
          return;
        }
        try {
          group.gain.cancelScheduledValues(now);
          group.gain.setValueAtTime(Math.max(0.0001, group.gain.value), now);
          group.gain.setTargetAtTime(0.0001, now, 0.045);
        } catch {
          // A closing context can reject scheduled changes.
        }
        for (const source of sources) {
          try {
            source.stop(now + 0.28);
          } catch {
            // Already stopped.
          }
        }
      },
    };
    return voice;
  }

  function env(target, time, peak, attack, decay) {
    const amp = ctx.createGain();
    const top = Math.max(0.0001, peak);
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(top, time + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + attack + decay);
    amp.connect(target);
    return amp;
  }

  function sine(target, freq, time, { peak, attack, decay, ratio = 1, glide = 0 }) {
    const amp = env(target, time, peak, attack, decay);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startFreq = Math.max(40, freq * ratio * (glide ? 1 + glide : 1));
    osc.frequency.setValueAtTime(startFreq, time);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * ratio), time + 0.07);
    osc.connect(amp);
    const stopAt = time + attack + decay + 0.04;
    osc.start(time);
    osc.stop(stopAt);
    return { osc, stopAt };
  }

  function tick(target, time, { freq = 1400, q = 0.6, peak = 0.035 }) {
    const source = ctx.createBufferSource();
    source.buffer = noise();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, time);
    filter.Q.setValueAtTime(q, time);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(Math.max(0.0001, peak), time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.028);
    source.connect(filter);
    filter.connect(amp);
    amp.connect(target);
    source.start(time);
    source.stop(time + 0.04);
    return source;
  }

  // Handbell: a soft FM chime plus a quiet hum. No bright high partial.
  function bell(freq, { time, gain }) {
    const group = ctx.createGain();
    group.gain.setValueAtTime(gain, time);
    group.connect(graph.dry);
    const sources = [];
    const body = sine(group, freq, time, { peak: 0.11, attack: 0.012, decay: 1.25 });
    sources.push(body.osc);
    const carrierAmp = env(group, time, 0.07, 0.008, 0.9);
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);
    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, time);
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(Math.max(40, freq * 0.85), time);
    depth.gain.exponentialRampToValueAtTime(1, time + 0.4);
    mod.connect(depth);
    depth.connect(carrier.frequency);
    carrier.connect(carrierAmp);
    carrier.start(time);
    carrier.stop(time + 1.05);
    mod.start(time);
    mod.stop(time + 0.48);
    sources.push(carrier, mod);
    sources.push(tick(group, time, { freq: 1800, q: 0.5, peak: 0.03 * gain }));
    return makeVoice(group, sources, time, false, time + 1.35);
  }

  // Music-box tine: a long fundamental, a fast bright edge, a tiny pluck.
  function box(freq, { time, gain }) {
    const group = ctx.createGain();
    group.gain.setValueAtTime(gain, time);
    group.connect(graph.dry);
    const sources = [];
    const fundamental = sine(group, freq, time, { peak: 0.13, attack: 0.004, decay: 0.95, glide: 0.012 });
    const edge = sine(group, freq, time, { peak: 0.035, attack: 0.002, decay: 0.16, ratio: 2.76 });
    sources.push(fundamental.osc, edge.osc);
    sources.push(tick(group, time, { freq: 2200, q: 0.8, peak: 0.028 * gain }));
    return makeVoice(group, sources, time, false, time + 1.05);
  }

  // Xylophone bar: the musical twelfth is the bar's first overtone, then it dies.
  function xylo(freq, { time, gain }) {
    const group = ctx.createGain();
    group.gain.setValueAtTime(gain, time);
    group.connect(graph.dry);
    const sources = [];
    const bar = sine(group, freq, time, { peak: 0.15, attack: 0.003, decay: 0.62, glide: 0.008 });
    const twelfth = sine(group, freq, time, { peak: 0.05, attack: 0.002, decay: 0.16, ratio: 3 });
    sources.push(bar.osc, twelfth.osc);
    sources.push(tick(group, time, { freq: Math.min(2400, freq * 4), q: 0.9, peak: 0.04 * gain }));
    return makeVoice(group, sources, time, false, time + 0.72);
  }

  // Soft piano. Held while the finger is down; a short note when `dur` is set.
  function piano(freq, { time, gain, dur = 0 }) {
    const group = ctx.createGain();
    group.connect(graph.dry);
    group.gain.setValueAtTime(0.0001, time);
    group.gain.exponentialRampToValueAtTime(0.16 * gain, time + 0.018);
    group.gain.setTargetAtTime(0.07 * gain, time + 0.04, 0.35);
    const end = dur > 0 ? time + Math.max(0.22, dur) : 0;
    if (end) group.gain.setTargetAtTime(0.0001, end, 0.08);
    else group.gain.setTargetAtTime(0.0001, time + 0.85, 1.15);
    const stopAt = end ? end + 0.55 : time + 7.5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.4;
    filter.frequency.setValueAtTime(700, time);
    filter.frequency.exponentialRampToValueAtTime(2600, time + 0.025);
    filter.frequency.exponentialRampToValueAtTime(1200, time + 0.45);
    filter.connect(group);

    const sources = [];
    for (const ratio of [1, 1.003]) {
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.55, time);
      amp.connect(filter);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, time);
      osc.connect(amp);
      osc.start(time);
      osc.stop(stopAt);
      sources.push(osc);
    }
    const partial = sine(filter, freq, time, { peak: 0.22, attack: 0.006, decay: 0.45, ratio: 2 });
    sources.push(partial.osc);
    sources.push(tick(group, time, { freq: 900, q: 0.5, peak: 0.03 * gain }));
    return makeVoice(group, sources, time, !end, stopAt);
  }

  // A wooden kitten: two quiet sines, never a saw.
  function kitty(freq, { time, gain }) {
    const group = ctx.createGain();
    group.connect(graph.dry);
    group.gain.setValueAtTime(0.0001, time);
    group.gain.exponentialRampToValueAtTime(0.07 * gain, time + 0.04);
    group.gain.setValueAtTime(0.07 * gain, time + 0.16);
    group.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(650, time);
    filter.frequency.exponentialRampToValueAtTime(1500, time + 0.1);
    filter.frequency.exponentialRampToValueAtTime(800, time + 0.36);
    filter.connect(group);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const top = Math.max(180, freq * 1.5);
    osc.frequency.setValueAtTime(top * 0.86, time);
    osc.frequency.exponentialRampToValueAtTime(top, time + 0.09);
    osc.frequency.exponentialRampToValueAtTime(top * 0.92, time + 0.36);
    osc.connect(filter);
    osc.start(time);
    osc.stop(time + 0.46);
    const formant = ctx.createOscillator();
    formant.type = 'sine';
    formant.frequency.setValueAtTime(top * 2.05, time);
    const formantAmp = ctx.createGain();
    formantAmp.gain.setValueAtTime(0.28, time);
    formant.connect(formantAmp);
    formantAmp.connect(filter);
    formant.start(time);
    formant.stop(time + 0.46);
    return makeVoice(group, [osc, formant], time, false, time + 0.46);
  }

  function sound(freq, options, as = kind) {
    if (as === 'piano') return piano(freq, options);
    if (as === 'kitty') return kitty(freq, options);
    if (as === 'xylo') return xylo(freq, options);
    if (as === 'box') return box(freq, options);
    return bell(freq, options);
  }

  function start(id, freq, time) {
    const previous = playing.get(id);
    if (previous?.held) previous.stop();
    playing.delete(id);
    const voice = sound(freq, { time, gain: 1 });
    if (!voice.held) track(voice);
    playing.set(id, voice);
  }

  return {
    get voice() {
      return kind;
    },
    setVoice(next) {
      if (VOICE_IDS.includes(next)) kind = next;
    },
    play(id, freq) {
      if (closed || !(freq > 0)) return;
      try {
        audio.unlockFromGesture?.();
      } catch {
        // The mix still queues the note.
      }
      fingers.add(id);
      const token = {};
      pending.set(id, token);
      withMix(audio, (current, dest, time) => {
        if (closed || pending.get(id) !== token) return;
        pending.delete(id);
        ensure(current, dest);
        const when = (time || current.currentTime || 0) + 0.005;
        if (!fingers.has(id)) {
          const as = kind === 'piano' ? 'piano' : kind;
          const voice = sound(freq, { time: when, gain: 0.9, dur: kind === 'piano' ? 0.35 : 0 }, as);
          if (!voice.held) track(voice);
          return;
        }
        start(id, freq, when);
      });
    },
    // Calls back once sound can really play, so pictures and notes line up.
    whenReady(callback) {
      if (closed || typeof callback !== 'function') return () => {};
      if (typeof audio.whenRunning === 'function') {
        return audio.whenRunning(() => {
          if (!closed) callback(true);
        });
      }
      const current = audio.context?.() || null;
      callback(Boolean(current && current.state === 'running'));
      return () => {};
    },
    // A note that is not tied to a finger: demos, echoes, chords, nudges.
    // `soft` keeps chords on a plain voice when the kitty is on.
    note(freq, { at = 0, dur = 0.45, gain = 1, soft = false } = {}) {
      if (closed || !(freq > 0)) return;
      const gen = generation;
      withMix(audio, (current, dest, time) => {
        if (closed || gen !== generation) return;
        ensure(current, dest);
        for (const old of scheduled) {
          if (old.endAt < (current.currentTime || 0)) scheduled.delete(old);
        }
        const as = soft && kind === 'kitty' ? 'box' : kind;
        const when = (time || current.currentTime || 0) + 0.02 + Math.max(0, at);
        const voice = sound(freq, { time: when, gain, dur }, as);
        scheduled.add(voice);
        while (scheduled.size > 16) {
          const old = scheduled.values().next().value;
          scheduled.delete(old);
          old.stop();
        }
      });
    },
    stopScheduled() {
      generation += 1;
      for (const voice of [...scheduled]) voice.stop();
      scheduled.clear();
    },
    release(id) {
      fingers.delete(id);
      const voice = playing.get(id);
      if (!voice) return;
      playing.delete(id);
      if (voice.held) voice.stop();
    },
    releaseAll() {
      fingers.clear();
      pending.clear();
      for (const voice of playing.values()) {
        if (voice.held) voice.stop();
      }
      playing.clear();
    },
    dispose() {
      if (closed) return;
      closed = true;
      generation += 1;
      this.releaseAll();
      this.stopScheduled();
      for (const voice of ringing) voice.stop();
      ringing.length = 0;
      const old = graph?.bus || [];
      graph = null;
      if (old.length) setTimeout(() => unplug(old), UNPLUG_MS);
    },
  };
}
