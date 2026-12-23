import assert from 'node:assert/strict';
import test from 'node:test';
import { PUZZLES, PHRASES } from '../src/games/twinkle-tunes/data/puzzles.js';
import { check } from '../src/games/twinkle-tunes/logic/check.js';
import { countSolutions, storedAnswer } from '../src/games/twinkle-tunes/logic/solve.js';

const COUNTS = { p01: 1, p02: 140, p03: 1, p04: 1, p05: 1, p06: 1, p07: 1, p08: 1, p09: 27085, p10: 1, p11: 1, p12: 1, p13: 8, p14: 146, p15: 1, p16: 4, p17: 4, p18: 180 };
const deg = (n) => Number.isInteger(n) && n >= 0 && n <= 7;

test('eighteen puzzles, three in each of six chapters', () => {
  assert.equal(PUZZLES.length, 18);
  for (let c = 1; c <= 6; c += 1) assert.equal(PUZZLES.filter((p) => p.chapter === c).length, 3);
});

test('every stored solution passes check and is made of tray friends', () => {
  for (const p of PUZZLES) {
    const a = storedAnswer(p);
    assert.equal(check(p, a), true, `${p.id} stored solution`);
    if (p.tray && a.notes) for (const n of a.notes) assert.ok(p.tray.includes(n), `${p.id} note ${n} is in its tray`);
    if (p.target) for (const n of p.target) assert.ok(p.tray.includes(n), `${p.id} target note in tray`);
    for (const n of p.tray || []) assert.ok(deg(n));
  }
  const p02 = PUZZLES.find((p) => p.id === 'p02');
  assert.equal(check(p02, p02.solution2), true);
});

test('the counted number of answers is the number in the design', () => {
  for (const p of PUZZLES) {
    const c = countSolutions(p);
    assert.equal(c.count, COUNTS[p.id], `${p.id} has ${COUNTS[p.id]} answers`);
    if (p.id === 'p18') assert.equal(c.melodies, 300);
  }
});

test('every phrase note is one of the eight friends', () => {
  for (const phrase of PHRASES.jingle) for (const n of phrase) assert.ok(deg(n));
  for (const n of [...PHRASES.odeA, ...PHRASES.odeD]) assert.ok(deg(n));
});
