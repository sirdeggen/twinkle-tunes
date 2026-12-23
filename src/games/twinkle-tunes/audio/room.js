// The stone room every note passes through: a gentle compressor, early reflections and four damped combs.
// A lowpass inside a feedback loop must have no resonance. The default Q (1 dB) lifts some notes by 1.25,
// so the loop gain passes 1 and the sound grows into a scream. At this Q the filter never lifts anything.
export const LOOP_Q = -3.02;
export const MAX_FEEDBACK = 0.85;
export function buildRoom(ctx, master) {
  const bus = [];
  const add = (n) => { bus.push(n); return n; };
  const dry = add(ctx.createGain()); dry.gain.value = 1;
  const comp = add(ctx.createDynamicsCompressor());
  comp.threshold.value = -22; comp.knee.value = 14; comp.ratio.value = 2.2; comp.attack.value = 0.012; comp.release.value = 0.28;
  const makeup = add(ctx.createGain()); makeup.gain.value = 1.02;
  dry.connect(comp); comp.connect(makeup); makeup.connect(master);
  const send = add(ctx.createGain()); send.gain.value = 0.9; dry.connect(send);
  const pre = add(ctx.createDelay(0.15)); pre.delayTime.value = 0.014; send.connect(pre);
  const air = add(ctx.createBiquadFilter()); air.type = 'lowpass'; air.frequency.value = 2400; air.Q.value = 0.45;
  const wet = add(ctx.createGain()); wet.gain.value = 0.46; air.connect(wet); wet.connect(comp);
  for (const [t, g] of [[0.019, 0.29], [0.031, 0.2], [0.043, 0.14], [0.061, 0.09]]) {
    const d = add(ctx.createDelay(0.15)); d.delayTime.value = t; const gg = add(ctx.createGain()); gg.gain.value = g;
    pre.connect(d); d.connect(gg); gg.connect(air);
  }
  const backs = [];
  for (const t of [0.041, 0.047, 0.059, 0.073]) {
    const d = add(ctx.createDelay(0.2)); d.delayTime.value = t;
    const damp = add(ctx.createBiquadFilter()); damp.type = 'lowpass'; damp.frequency.value = 1800; damp.Q.value = LOOP_Q;
    const back = add(ctx.createGain()); back.gain.value = 0.74; backs.push(back);
    const tap = add(ctx.createGain()); tap.gain.value = 0.2;
    pre.connect(d); d.connect(damp); damp.connect(back); back.connect(d); d.connect(tap); tap.connect(air);
  }
  return {
    dry, bus,
    set({ feedback = 0.74, wet: w = 0.46 } = {}) {
      const now = ctx.currentTime || 0;
      try { for (const b of backs) b.gain.setTargetAtTime(Math.min(MAX_FEEDBACK, feedback), now, 0.3); wet.gain.setTargetAtTime(w, now, 0.3); } catch { /* closing context */ }
    },
  };
}
