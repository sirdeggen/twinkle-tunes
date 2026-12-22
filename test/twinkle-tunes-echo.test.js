import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ECHOES_PER_ROUND,
  ECHO_LEVELS,
  ECHO_TIERS,
  afterEcho,
  echoLength,
  echoLevel,
  echoStep,
  makePattern,
  makeRng,
} from '../src/games/twinkle-tunes/echo.js';

test('there are twenty-four echo levels growing from two notes to six', () => {
  assert.equal(ECHO_TIERS.length, 6);
  assert.equal(ECHOES_PER_ROUND, 4);
  assert.equal(ECHO_LEVELS, 24);
  assert.equal(echoLength(0, 0), 2);
  assert.equal(Math.max(...ECHO_TIERS.at(-1).lens), 6);
  let previousMax = 0;
  for (const tier of ECHO_TIERS) {
    assert.equal(tier.lens.length, ECHOES_PER_ROUND);
    assert.ok(Math.max(...tier.lens) >= previousMax, 'patterns never get shorter tier to tier');
    previousMax = Math.max(...tier.lens);
    assert.ok(tier.gap >= 0.45 && tier.gap <= 0.7, 'gentle pacing');
    for (const note of tier.pool) assert.ok(note >= 0 && note <= 7);
  }
  assert.deepEqual(ECHO_TIERS.at(-1).pool, [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('seeded patterns come out the same every time', () => {
  const a = makeRng(42);
  const b = makeRng(42);
  for (let tier = 0; tier < ECHO_TIERS.length; tier += 1) {
    for (let count = 0; count < ECHOES_PER_ROUND; count += 1) {
      assert.deepEqual(makePattern(tier, count, a), makePattern(tier, count, b));
    }
  }
  const values = Array.from({ length: 50 }, makeRng(7));
  assert.ok(values.every((value) => value >= 0 && value < 1));
  assert.notDeepEqual(values.slice(0, 5), Array.from({ length: 5 }, makeRng(8)));
});

function assertGentle(pattern, tier, count) {
  const { pool } = ECHO_TIERS[tier];
  assert.equal(pattern.length, echoLength(tier, count));
  assert.ok(pattern.every((note) => pool.includes(note)));
  assert.ok(pattern.some((note) => note !== pattern[0]), 'never one note alone');
  for (let i = 1; i < pattern.length; i += 1) {
    const jump = Math.abs(pool.indexOf(pattern[i]) - pool.indexOf(pattern[i - 1]));
    assert.ok(jump <= 2, 'moves to a nearby friend');
    if (i > 1) {
      const twoRepeats = pattern[i] === pattern[i - 1] && pattern[i - 1] === pattern[i - 2];
      assert.equal(twoRepeats, false, 'at most one repeat in a row');
    }
  }
}

test('patterns follow the gentle melody rules', () => {
  const rand = makeRng(2024);
  for (let round = 0; round < 60; round += 1) {
    for (let tier = 0; tier < ECHO_TIERS.length; tier += 1) {
      for (let count = 0; count < ECHOES_PER_ROUND; count += 1) {
        assertGentle(makePattern(tier, count, rand), tier, count);
      }
    }
  }
});

test('a new pattern is never the same as the one before', () => {
  const rand = makeRng(3);
  let previous = null;
  for (let i = 0; i < 200; i += 1) {
    const pattern = makePattern(0, 0, rand, previous);
    if (previous) assert.notDeepEqual(pattern, previous);
    previous = pattern;
  }
});

test('a stuck random source still gives gentle patterns that change each time', () => {
  for (const value of [0, 0.5, 0.999999]) {
    const rand = () => value;
    for (let tier = 0; tier < ECHO_TIERS.length; tier += 1) {
      for (let count = 0; count < ECHOES_PER_ROUND; count += 1) {
        let previous = null;
        for (let i = 0; i < 6; i += 1) {
          const pattern = makePattern(tier, count, rand, previous);
          assertGentle(pattern, tier, count);
          if (previous) assert.notDeepEqual(pattern, previous);
          previous = pattern;
        }
      }
    }
  }
});

test('an off note is never a miss, it just shows the friend again', () => {
  const pattern = [0, 2, 4];
  const off = echoStep(pattern, 0, 4);
  assert.deepEqual(off, { pos: 0, done: false, advanced: false, hint: 0 });
  const first = echoStep(pattern, 0, 0);
  assert.deepEqual(first, { pos: 1, done: false, advanced: true, hint: 2 });
  const second = echoStep(pattern, 1, 2);
  assert.equal(second.pos, 2);
  const last = echoStep(pattern, 2, 4);
  assert.deepEqual(last, { pos: 3, done: true, advanced: true, hint: -1 });
  assert.equal(echoStep(pattern, 3, 4).advanced, false);
  assert.equal(echoStep(pattern, -1, 0).advanced, false);
});

test('four echoes make a round and the top tier keeps going', () => {
  let state = { tier: 0, count: 0 };
  const rounds = [];
  for (let i = 0; i < ECHO_LEVELS + 8; i += 1) {
    const next = afterEcho(state);
    if (next.roundDone) rounds.push(state.tier);
    state = { tier: next.tier, count: next.count };
  }
  assert.deepEqual(rounds, [0, 1, 2, 3, 4, 5, 5, 5]);
  assert.equal(state.tier, ECHO_TIERS.length - 1);
  assert.deepEqual(afterEcho({ tier: 99, count: -4 }), { tier: 5, count: 1, roundDone: false });
});

test('echo levels count from one to twenty-four', () => {
  assert.equal(echoLevel(0, 0), 1);
  assert.equal(echoLevel(1, 0), 5);
  assert.equal(echoLevel(5, 3), 24);
  assert.equal(echoLevel(9, 9), 24);
});
