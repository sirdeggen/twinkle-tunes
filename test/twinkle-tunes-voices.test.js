import assert from 'node:assert/strict';
import test from 'node:test';
import { createVoices } from '../src/games/twinkle-tunes/audio/voices.js';
import { VOICE_IDS } from '../src/games/twinkle-tunes/logic/save.js';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Just enough of an AudioContext to see what stays plugged into what.
function fakeAudio() {
  const nodes = [];
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime() {},
    setTargetAtTime() {},
    cancelScheduledValues() {},
  });
  const node = (kind, extra = {}) => {
    const made = {
      kind,
      outs: new Set(),
      connect(target) {
        this.outs.add(target);
        return target;
      },
      disconnect() {
        this.outs.clear();
      },
      ...extra,
    };
    nodes.push(made);
    return made;
  };
  const ctx = {
    state: 'running',
    currentTime: 0,
    sampleRate: 8000,
    createGain: () => node('gain', { gain: param() }),
    createDynamicsCompressor: () =>
      node('compressor', { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    createDelay: () => node('delay', { delayTime: param() }),
    createBiquadFilter: () => node('filter', { type: '', frequency: param(), Q: param() }),
    createOscillator: () => node('oscillator', { type: '', frequency: param(), start() {}, stop() {} }),
    createBufferSource: () => node('source', { buffer: null, start() {}, stop() {} }),
    createBuffer: (channels, length) => ({ getChannelData: () => new Float32Array(length) }),
    resume: () => Promise.resolve(),
  };
  const master = node('master', { context: ctx });
  const audio = { context: () => ctx, unlockFromGesture: () => ctx, output: () => master };
  return { audio, master, nodes };
}

test('leaving Twinkle takes its mix off the shared speaker once the notes fade', async () => {
  const { audio, master, nodes } = fakeAudio();
  const intoMaster = () => nodes.filter((node) => node.outs.has(master));
  for (let visit = 0; visit < 3; visit += 1) {
    const voices = createVoices(audio);
    voices.hold(1, 2);
    voices.note(4, { dur: 0.3 });
    voices.release(1);
    assert.equal(intoMaster().length, 1, 'one mix per visit while it plays');
    voices.dispose();
    await wait(450);
    assert.equal(intoMaster().length, 0, `visit ${visit + 1} left its mix plugged in`);
  }
});

test('the room is a stone nave of early reflections and damped combs', () => {
  const { audio, nodes } = fakeAudio();
  const voices = createVoices(audio);
  voices.note(0, { dur: 0.3 });
  const delays = nodes.filter((node) => node.kind === 'delay');
  assert.ok(delays.length >= 9, `expected a room of delays, got ${delays.length}`);
  const times = delays.map((node) => node.delayTime.value).sort((a, b) => a - b);
  assert.ok(times[times.length - 1] - times[0] > 0.04, 'reflections are spread out in time');
  voices.dispose();
});

test('a note waits for the mixer instead of starting on a sleeping context', () => {
  const queued = [];
  const audio = { context() { throw new Error('asleep'); }, output() { throw new Error('asleep'); }, play(fn) { queued.push(fn); return Promise.resolve({ played: false }); } };
  const voices = createVoices(audio);
  voices.note(2, { dur: 0.4 });
  voices.hold(2, 1);
  assert.equal(queued.length, 2);
  const live = fakeAudio();
  for (const fn of queued) fn(live.audio.context(), live.audio.output(), 1);
  assert.ok(live.nodes.some((node) => node.kind === 'oscillator'));
  voices.dispose();
});

test('all five instruments make a sound, and unknown ids fall back to glass', () => {
  assert.deepEqual(VOICE_IDS, ['glass', 'bell', 'harp', 'organ', 'choir']);
  for (const id of [...VOICE_IDS, 'piano']) {
    const { audio, nodes } = fakeAudio();
    const voices = createVoices(audio);
    voices.setVoice(id); voices.note(3, { dur: 0.4 });
    assert.ok(nodes.some((n) => n.kind === 'oscillator'), id);
    assert.equal(voices.voice, id === 'piano' ? 'glass' : id);
    voices.dispose();
  }
});

test('the glass voice has the stretched partials of a rubbed glass', () => {
  const { audio, nodes } = fakeAudio();
  const voices = createVoices(audio);
  voices.note(0, { dur: 0.4 });
  const freqs = nodes.filter((n) => n.kind === 'oscillator').map((n) => n.frequency.value);
  assert.ok(freqs.length >= 4);
  voices.dispose();
});
