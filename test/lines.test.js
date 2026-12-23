import assert from 'node:assert/strict';
import test from 'node:test';
import { LINES, RESPELL, SPEAKER } from '../src/games/twinkle-tunes/data/lines.js';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';

const words = (t) => t.replace(/\{[a-zA-Z]+\}/g, 'Wren').split(/\s+/).length;

test('every line is at most twelve words and the longest is open.pip', () => {
  let max = 0; let longest = '';
  for (const [id, [, text]] of Object.entries(LINES)) { const n = words(text); assert.ok(n <= 12, `${id} has ${n} words`); if (n > max) { max = n; longest = id; } }
  assert.equal(max, 12); assert.equal(longest, 'open.pip');
});

test('no line has the verb do, an ellipsis or an unknown speaker', () => {
  for (const [id, [who, text]] of Object.entries(LINES)) {
    assert.ok(SPEAKER[who], `${id} speaker`);
    assert.doesNotMatch(text.replace(/\bDo\b(?=[ ,.!])/g, 'SOL'), /\bdo\b/, id);
    assert.doesNotMatch(text, /…|\.\.\./, id);
  }
});

test('placeholders sit only where the design lists them', () => {
  const ok = /^(c[2-5]\.(2|2b|first)|rest\.(mend|thanks))$/;
  for (const [id, [, text]] of Object.entries(LINES)) if (/\{[a-zA-Z]+\}/.test(text)) assert.match(id, ok, id);
});

test('every puzzle has an ask and a done line, and the respelling maps the seven syllables', () => {
  for (const p of PUZZLES) { assert.ok(LINES[`${p.id}.ask`], p.id); assert.ok(LINES[`${p.id}.done`], p.id); }
  assert.deepEqual(Object.keys(RESPELL), ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti']);
});
