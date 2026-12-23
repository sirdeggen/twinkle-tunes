import assert from 'node:assert/strict';
import test from 'node:test';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';
import { check, checkRule, normalize, ruleStatus } from '../src/games/twinkle-tunes/logic/check.js';

const P = (id) => PUZZLES.find((p) => p.id === id);

test('each rule type has a passing and a failing case', () => {
  const r = (rule, notes, lens = notes.map(() => 1), p = { beats: 8 }) => checkRule(rule, notes, lens, p);
  assert.ok(r({ t: 'monotone' }, [1, 3, 5])); assert.ok(!r({ t: 'monotone' }, [1, 3, 2]));
  assert.ok(r({ t: 'starts', in: [0] }, [0, 1])); assert.ok(!r({ t: 'starts', in: [0] }, [1, 0]));
  assert.ok(r({ t: 'ends', in: [0, 7] }, [3, 7])); assert.ok(!r({ t: 'ends', in: [0, 7] }, [7, 3]));
  assert.ok(r({ t: 'at', i: 1, in: [4] }, [0, 4])); assert.ok(!r({ t: 'at', i: 1, in: [4] }, [0, 3]));
  assert.ok(r({ t: 'same', i: 0, j: 2 }, [3, 1, 3])); assert.ok(!r({ t: 'same', i: 0, j: 2 }, [3, 1, 2]));
  assert.ok(r({ t: 'noRepeat' }, [1, 2, 1])); assert.ok(!r({ t: 'noRepeat' }, [1, 1]));
  assert.ok(r({ t: 'maxLeap', k: 2 }, [1, 3, 2])); assert.ok(!r({ t: 'maxLeap', k: 2 }, [1, 4]));
  assert.ok(r({ t: 'distinctMin', min: 3 }, [1, 2, 3])); assert.ok(!r({ t: 'distinctMin', min: 3 }, [1, 2, 1]));
  assert.ok(r({ t: 'fillBeats' }, [0, 0, 0, 0], [2, 2, 2, 2])); assert.ok(!r({ t: 'fillBeats' }, [0], [1]));
  assert.ok(r({ t: 'needLong', min: 1 }, [0, 1], [1, 2])); assert.ok(!r({ t: 'needLong', min: 1 }, [0, 1], [1, 1]));
  assert.ok(r({ t: 'needShort', min: 2 }, [0, 1], [1, 1])); assert.ok(!r({ t: 'needShort', min: 2 }, [0, 1], [1, 2]));
  assert.ok(r({ t: 'before', a: 2, b: 4 }, [2, 4])); assert.ok(!r({ t: 'before', a: 2, b: 4 }, [4, 2]));
  assert.ok(r({ t: 'adjacent', a: 2, b: 4 }, [0, 2, 4])); assert.ok(!r({ t: 'adjacent', a: 2, b: 4 }, [2, 0, 4]));
  assert.ok(r({ t: 'notAt', a: 5, i: 3 }, [5, 0, 0, 0])); assert.ok(!r({ t: 'notAt', a: 5, i: 3 }, [0, 0, 0, 5]));
  assert.ok(r({ t: 'firstLowerThanLast' }, [0, 4])); assert.ok(!r({ t: 'firstLowerThanLast' }, [4, 0]));
  assert.ok(r({ t: 'stacked', gap: 2 }, [4, 0, 2])); assert.ok(!r({ t: 'stacked', gap: 2 }, [0, 1, 4]));
});

test('check of an empty, wrong-length or broken answer is false and never throws', () => {
  for (const p of PUZZLES) {
    for (const a of [undefined, null, {}, { notes: [] }, { notes: 'x' }, { notes: [9, -1, 'a'] }, { chords: ['Z'] }, { order: [99] }, 7, []]) {
      assert.equal(check(p, a), false, `${p.id} ${JSON.stringify(a)}`);
    }
  }
});

test('harmonise and great reject a chord that does not hold the strong note', () => {
  const p17 = P('p17');
  assert.equal(check(p17, { chords: ['I', 'I', 'I', 'I', 'I', 'I', 'I', 'I'] }), false);
  const p18 = P('p18');
  assert.equal(check(p18, { notes: [0, 2, 4, 6, 0, 1, 2, 0], chords: ['I', 'V', 'I', 'IV'] }), false);
  assert.equal(check(p18, { notes: [0, 2, 4, 6, 0, 1, 2, 0], chords: ['I', 'V', 'I', 'I'] }), true);
});

test('chips: ruleStatus reports each rule', () => {
  const p = P('p02');
  assert.deepEqual(ruleStatus(p, { notes: [1, 2, 3, 4] }), [true]);
  assert.deepEqual(ruleStatus(p, { notes: [1, 2] }), [true]);
  assert.deepEqual(ruleStatus(p, { notes: [4, 1, 3] }), [false]);
  assert.deepEqual(normalize({ notes: [1, 9], lens: [2] }).lens, [2]);
});

test('the order puzzle accepts any order of identical phrases', () => {
  const p = P('p13');
  assert.equal(check(p, { order: [4, 1, 2, 3, 0, 5, 6, 7] }), true);
  assert.equal(check(p, { order: [1, 0, 2, 3, 4, 5, 6, 7] }), false);
  assert.equal(check(p, { order: [0, 1, 2, 3, 4, 5, 6] }), false);
});

test('a chip about the end of the tune stays open until the board is full', () => {
  const p = P('p14');
  const st = ruleStatus(p, { notes: [0, 1] }, false);
  assert.equal(st[2], false);
  assert.equal(ruleStatus(p, { notes: [0, 1, 2, 4, 0, 2, 1, 0] }, true).every(Boolean), true);
});
