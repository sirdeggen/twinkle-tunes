import assert from 'node:assert/strict';
import test from 'node:test';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';
import { check } from '../src/games/twinkle-tunes/logic/check.js';
import { anySolution, storedAnswer } from '../src/games/twinkle-tunes/logic/solve.js';

test('from every prefix of a stored solution the search finds an answer that keeps it', () => {
  for (const p of PUZZLES) {
    const s = storedAnswer(p);
    const len = (s.notes || s.chords || s.order || []).length;
    for (let k = 0; k <= len; k += 1) {
      const work = { notes: (s.notes || []).slice(0, k), lens: (s.lens || []).slice(0, k), chords: p.kind === 'harmonise' ? s.chords.slice(0, k) : [], order: (s.order || []).slice(0, k) };
      const a = anySolution(p, p.kind === 'sort' ? {} : work);
      assert.equal(check(p, a), true, `${p.id} from prefix ${k}`);
      if (p.kind !== 'sort' && a.notes && p.kind !== 'chord') assert.deepEqual(a.notes.slice(0, k), work.notes.slice(0, k));
    }
  }
});

test('a wrong prefix still returns a valid answer (the stored one)', () => {
  const p = PUZZLES.find((q) => q.id === 'p14');
  assert.equal(check(p, anySolution(p, { notes: [7, 7, 7] })), true);
});
