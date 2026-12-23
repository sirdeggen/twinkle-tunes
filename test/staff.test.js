import assert from 'node:assert/strict';
import test from 'node:test';
import { LINES, isOnLine, needsLedger, parchment, rowY, staffPos } from '../src/games/twinkle-tunes/logic/staff.js';

test('every friend sits where the design says', () => {
  for (let d = 0; d <= 7; d += 1) { assert.equal(staffPos(d), d); assert.equal(isOnLine(d), d % 2 === 0); assert.equal(needsLedger(d), d === 0); }
  assert.deepEqual(LINES, [2, 4, 6, 8, 10]);
  assert.ok(rowY(7, 200, 18) < rowY(0, 200, 18));
  assert.equal(rowY(2, 200, 18) - rowY(4, 200, 18), 36);
});

test('the parchment covers every head, including Do under the bottom line, and the top ones', () => {
  for (const u of [0.5, 0.75, 1]) for (const step of [12 * u, 16 * u, 18 * u, 24 * u]) {
    const baseY = 400; const fh = baseY + 40 * u; const p = parchment({ baseY, step, u, fh });
    const headHalf = 0.72 * 40 * u / 2;
    assert.ok(p.bottom >= rowY(0, baseY, step) + headHalf, `Do is whole (u ${u}, step ${step.toFixed(1)})`);
    assert.ok(p.top <= rowY(7, baseY, step) - headHalf, 'high Do is whole');
    assert.ok(p.bottom <= fh && p.height > 0);
  }
});
