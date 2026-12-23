import assert from 'node:assert/strict';
import test from 'node:test';
import { LINES, isOnLine, needsLedger, rowY, staffPos } from '../src/games/twinkle-tunes/logic/staff.js';

test('every friend sits where the design says', () => {
  for (let d = 0; d <= 7; d += 1) { assert.equal(staffPos(d), d); assert.equal(isOnLine(d), d % 2 === 0); assert.equal(needsLedger(d), d === 0); }
  assert.deepEqual(LINES, [2, 4, 6, 8, 10]);
  assert.ok(rowY(7, 200, 18) < rowY(0, 200, 18));
  assert.equal(rowY(2, 200, 18) - rowY(4, 200, 18), 36);
});
