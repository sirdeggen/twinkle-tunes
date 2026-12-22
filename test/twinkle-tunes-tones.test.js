import assert from 'node:assert/strict';
import test from 'node:test';
import { createVoices } from '../src/games/twinkle-tunes/tones.js';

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
    voices.play(1, 440);
    voices.note(523, { dur: 0.3 });
    voices.release(1);
    assert.equal(intoMaster().length, 1, 'one mix per visit while it plays');
    voices.dispose();
    await wait(450);
    assert.equal(intoMaster().length, 0, `visit ${visit + 1} left its mix plugged in`);
  }
  const stillWired = nodes.filter((node) => ['compressor', 'delay'].includes(node.kind) && node.outs.size);
  assert.equal(stillWired.length, 0);
});

test('the last notes keep sounding for a moment after leaving', () => {
  const { audio, master, nodes } = fakeAudio();
  const voices = createVoices(audio);
  voices.play(1, 440);
  voices.dispose();
  assert.equal(nodes.filter((node) => node.outs.has(master)).length, 1);
});

test('the echo is a room of reflections, not one short copy', () => {
  const { audio, nodes } = fakeAudio();
  const voices = createVoices(audio);
  voices.play(1, 440);
  const delays = nodes.filter((node) => node.kind === 'delay');
  assert.ok(delays.length >= 8, `expected a room of delays, got ${delays.length}`);
  const times = delays.map((node) => node.delayTime.value).sort((a, b) => a - b);
  assert.ok(times[times.length - 1] - times[0] > 0.04, 'reflections are spread out in time');
  voices.dispose();
});

test('a note waits for the mixer instead of starting on a sleeping context', () => {
  const queued = [];
  const audio = {
    context() {
      throw new Error('context() must not build a note while the mixer is asleep');
    },
    output() {
      throw new Error('output() must not build a note while the mixer is asleep');
    },
    play(fn) {
      queued.push(fn);
      return Promise.resolve({ played: false });
    },
  };
  const voices = createVoices(audio);
  voices.note(523, { dur: 0.4 });
  voices.play(2, 440);
  assert.equal(queued.length, 2);

  const live = fakeAudio();
  for (const fn of queued) fn(live.audio.context(), live.audio.output(), 1);
  assert.ok(live.nodes.some((node) => node.kind === 'oscillator'));
  assert.ok(live.nodes.filter((node) => node.kind === 'delay').length >= 8);
  voices.dispose();
});
