import assert from 'node:assert/strict';
import test from 'node:test';
import { CHIPS } from '../src/games/twinkle-tunes/view/chips.js';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';

test('every rule of a puzzle is shown by exactly one chip', () => {
  for (const p of PUZZLES.filter((q) => (q.rules || []).length)) {
    const defs = CHIPS[p.id]; assert.ok(defs, `${p.id} has chips`);
    const seen = defs.flatMap((c) => c.rules).sort((a, b) => a - b);
    assert.deepEqual(seen, p.rules.map((_, i) => i), `${p.id}: the chips cover each rule once`);
  }
});

test('no puzzle shows more than seven chips, and a long list reads as two columns with the longest chip across both', () => {
  for (const [id, defs] of Object.entries(CHIPS)) {
    assert.ok(defs.length <= 7, `${id} has ${defs.length} chips`);
    for (const c of defs) assert.ok(c.text.length <= 40, `${id}: "${c.text}" is too long for a chip`);
    if (defs.length >= 6) {
      const wide = defs.filter((c) => c.wide);
      assert.equal(wide.length, 1, `${id}: one wide chip`);
      assert.equal(defs.indexOf(wide[0]), defs.length - 1, `${id}: the wide chip is last`);
      const half = defs.filter((c) => !c.wide).length;
      assert.equal(half % 2, 0, `${id}: the other chips fill two even columns`);
      for (const c of defs.filter((x) => !x.wide)) assert.ok(c.text.length <= 32, `${id}: "${c.text}" must fit half the board`);
    }
  }
});
