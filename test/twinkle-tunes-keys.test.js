import assert from 'node:assert/strict';
import test from 'node:test';
import { SLOP } from '../src/kit/touch.js';
import { pickNote } from '../src/games/twinkle-tunes/keys.js';

const keys = [
  { left: 0, top: 400, right: 80, bottom: 520 },
  { left: 90, top: 400, right: 170, bottom: 520 },
  { left: 180, top: 400, right: 260, bottom: 520 },
];

test('a near miss still plays the wooden key', () => {
  assert.equal(pickNote(keys, 40, 460), 0);
  assert.equal(pickNote(keys, 83, 460), 0);
  assert.equal(pickNote(keys, 40, 520 + 10), 0);
  assert.equal(pickNote(keys, 40, 520 + SLOP + 8), -1);
  assert.equal(pickNote(keys, -40, 460), -1);
});

test('two keys close together pick the nearer center', () => {
  assert.equal(pickNote(keys, 88, 460), 1);
  assert.equal(pickNote(keys, 82, 460), 0);
});
