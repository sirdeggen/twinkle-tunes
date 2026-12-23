import assert from 'node:assert/strict';
import test from 'node:test';
import { INTRO, afterPuzzle, afterRest, chapterOpening, pauseDue } from '../src/games/twinkle-tunes/logic/flow.js';
import { LINES } from '../src/games/twinkle-tunes/data/lines.js';

test('puzzles lead on in order, a chapter ends in rest, the last in the ending', () => {
  assert.deepEqual(afterPuzzle('p01'), { scene: 'puzzle', id: 'p02' });
  assert.deepEqual(afterPuzzle('p03'), { scene: 'rest' });
  assert.deepEqual(afterPuzzle('p17'), { scene: 'puzzle', id: 'p18' });
  assert.deepEqual(afterPuzzle('p18'), { scene: 'ending' });
});

test('after rest comes the next chapter, never by itself, and the ending after the sixth', () => {
  assert.deepEqual(afterRest(1), { scene: 'opening', chapter: 2 });
  assert.deepEqual(afterRest(6), { scene: 'ending' });
  assert.equal(chapterOpening(1).choice, false); assert.equal(chapterOpening(3).choice, true);
});

test('every intro and opening line exists', () => {
  for (const ids of Object.values(INTRO)) for (const id of ids) assert.ok(LINES[id], id);
  for (let n = 1; n <= 6; n += 1) { const o = chapterOpening(n); for (const id of [...o.lines, ...(o.choiceLines || [])]) assert.ok(LINES[id], id); }
});

test('the soft pause is offered once, after the third chapter of a sitting', () => {
  assert.equal(pauseDue(new Set([1, 2]), 2, false), false);
  assert.equal(pauseDue(new Set([1, 2, 3]), 3, false), true);
  assert.equal(pauseDue(new Set([1, 2, 3]), 3, true), false);
});
