import assert from 'node:assert/strict';
import test from 'node:test';
import { shardGlasses } from '../src/games/twinkle-tunes/view/shards.js';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';
import { CREATURES } from '../src/games/twinkle-tunes/data/creatures.js';

test('p13: pieces of the same music share a glass and different music never does', () => {
  const p = PUZZLES.find((q) => q.id === 'p13'); const g = shardGlasses(p.shards);
  for (let i = 0; i < p.shards.length; i++) for (let j = i + 1; j < p.shards.length; j++) {
    const same = p.shards[i].join() === p.shards[j].join();
    assert.equal(g[i] === g[j], same, `shards ${i} and ${j}`);
  }
  assert.ok(new Set(g).size >= 4, 'the pieces are not all one colour');
  for (const c of g) assert.ok(!CREATURES.some((x) => x.glass === c), `${c} is a friend's colour: a shard holds a whole phrase, not one note`);
});
