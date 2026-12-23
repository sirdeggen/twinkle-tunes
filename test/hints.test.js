import assert from 'node:assert/strict';
import test from 'node:test';
import { IDLE_FIRST_MS, IDLE_SECOND_MS, createIdle, createLadder, nextRung, resetLadder } from '../src/games/twinkle-tunes/logic/hints.js';

test('the ladder rises 1, 2, 3 and stays, and starts again after she places something', () => {
  const l = createLadder();
  assert.deepEqual([nextRung(l), nextRung(l), nextRung(l), nextRung(l)], [1, 2, 3, 3]);
  resetLadder(l); assert.equal(nextRung(l), 1);
});

test('Pip wiggles at 25 s and then 60 s later, never a third time, never with a finger down', () => {
  const idle = createIdle(0);
  assert.equal(idle.due(IDLE_FIRST_MS - 1), false);
  idle.finger(true); assert.equal(idle.due(IDLE_FIRST_MS + 5), false);
  idle.finger(false); assert.equal(idle.due(IDLE_FIRST_MS + 10), true);
  assert.equal(idle.due(IDLE_FIRST_MS + 10 + IDLE_SECOND_MS - 1), false);
  assert.equal(idle.due(IDLE_FIRST_MS + 10 + IDLE_SECOND_MS), true);
  assert.equal(idle.due(1e9), false);
  assert.equal(idle.count(), 2);
});

test('input pushes the wiggle back', () => {
  const idle = createIdle(0); idle.touch(20000);
  assert.equal(idle.due(30000), false); assert.equal(idle.due(45001), true);
});
