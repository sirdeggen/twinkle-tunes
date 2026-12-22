import assert from 'node:assert/strict';
import test from 'node:test';
import { FRIEND_SVG } from '../src/games/twinkle-tunes/art.js';
import { NOTES, TUNES, advanceTune } from '../src/games/twinkle-tunes/tunes.js';

test('the friends are wooden toys, with grain and a soft shadow', () => {
  assert.equal(FRIEND_SVG.length, 8);
  for (const picture of FRIEND_SVG) {
    assert.match(picture, /feGaussianBlur/);
    assert.match(picture, /grain/);
    assert.match(picture, /#5E4632/);
    assert.doesNotMatch(picture, /<script/i);
  }
});

test('eight diatonic notes from C to the octave', () => {
  assert.equal(NOTES.length, 8);
  assert.equal(FRIEND_SVG.length, 8);
  for (let i = 1; i < NOTES.length; i += 1) {
    assert.ok(NOTES[i].freq > NOTES[i - 1].freq);
  }
  const octave = NOTES[7].freq / NOTES[0].freq;
  assert.ok(Math.abs(octave - 2) < 0.02);
});

test('wrong taps stay put and the right tap advances once', () => {
  const notes = [0, 0, 4];
  const wrong = advanceTune(notes, 0, 2);
  assert.equal(wrong.advanced, false);
  assert.equal(wrong.step, 0);
  assert.equal(wrong.done, false);

  const first = advanceTune(notes, 0, 0);
  assert.deepEqual(first, { step: 1, done: false, advanced: true });
  const second = advanceTune(notes, first.step, 0);
  assert.equal(second.step, 2);
  assert.equal(second.done, false);
  const third = advanceTune(notes, second.step, 4);
  assert.equal(third.done, true);
  assert.equal(third.advanced, true);
});

test('follow-the-stars tunes stay on the eight keys', () => {
  const ids = new Set();
  assert.ok(TUNES.length >= 3);
  for (const tune of TUNES) {
    assert.equal(ids.has(tune.id), false);
    ids.add(tune.id);
    assert.ok(tune.notes.length >= 12, `${tune.id} is long enough to feel like a song`);
    for (const note of tune.notes) {
      assert.equal(Number.isInteger(note), true);
      assert.ok(note >= 0 && note < NOTES.length);
    }
  }
  for (const id of ['star', 'lamb', 'boat']) assert.ok(ids.has(id), `${id} is still in the songbook`);
  const star = TUNES.find((tune) => tune.id === 'star');
  assert.equal(star.notes[0], star.notes[1]);
});

test('advancing through a whole tune finishes it exactly once', () => {
  for (const tune of TUNES) {
    let step = 0;
    let finished = 0;
    for (const note of tune.notes) {
      const result = advanceTune(tune.notes, step, note);
      assert.equal(result.advanced, true);
      step = result.step;
      if (result.done) finished += 1;
    }
    assert.equal(step, tune.notes.length);
    assert.equal(finished, 1);
  }
});
