import assert from 'node:assert/strict';
import test from 'node:test';
import { BEAD_R, createEchoRoom } from '../src/games/twinkle-tunes/room.js';

test('echo beads fall, bounce, and settle inside their grooves', () => {
  const room = createEchoRoom();
  room.reset(360, 180, 3);
  room.drop(0, 60);
  room.drop(1, 180);
  room.drop(2, 300);
  for (let i = 0; i < 240; i += 1) room.step(1000 / 60);
  const settled = room.places();
  assert.equal(settled.length, 3);
  for (const place of settled) {
    assert.ok(place.y > 120, `bead ${place.index} fell (${place.y})`);
    assert.ok(place.y < 180 - BEAD_R + 4, `bead ${place.index} stayed on the floor`);
  }
  assert.ok(Math.abs(settled[0].x - 60) < 28, 'left bead stays in its groove');
  assert.ok(Math.abs(settled[1].x - 180) < 28, 'middle bead stays in its groove');
  assert.ok(Math.abs(settled[2].x - 300) < 28, 'right bead stays in its groove');
  const before = settled[1].y;
  for (let i = 0; i < 20; i += 1) room.step(1000 / 60);
  const still = room.places()[1].y;
  assert.ok(Math.abs(still - before) < 3, 'a settled bead stays put');
  room.hop(1);
  let highest = still;
  for (let i = 0; i < 12; i += 1) {
    room.step(1000 / 60);
    highest = Math.min(highest, room.places()[1].y);
  }
  assert.ok(highest < still - 8, 'a hop lifts the bead');
  room.destroy();
});

test('reduced motion puts a bead on the floor without a world', () => {
  const room = createEchoRoom({ reduced: true });
  room.reset(300, 140, 2);
  room.drop(0, 80);
  room.step(1000);
  const [place] = room.places();
  assert.ok(place.y > 100);
  assert.equal(room.step(1000), 0);
  room.destroy();
});
