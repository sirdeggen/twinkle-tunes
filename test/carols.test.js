import assert from 'node:assert/strict';
import test from 'node:test';
import { CAROLS, SHELVES, advanceTune, flattenSong, phraseAt, phraseOwner, scheduleRange, songById } from '../src/games/twinkle-tunes/data/carols.js';
import { CHORDS, chordFreqs, degreeFreq, schedule, scheduleLength } from '../src/games/twinkle-tunes/logic/music.js';

test('ten public-domain carols on the eight friends, and no farm or moon', () => {
  assert.equal(CAROLS.length, 10);
  assert.equal(songById('farm'), null); assert.equal(songById('moon'), null);
  for (const c of CAROLS) for (const ph of c.phrases) { assert.equal(ph.notes.length, ph.beats.length); for (const n of ph.notes) assert.ok(n >= 0 && n <= 7); }
  const placed = SHELVES.flatMap((s) => s.songs);
  assert.deepEqual([...placed].sort(), CAROLS.map((c) => c.id).sort());
  for (const s of SHELVES) assert.ok(s.songs.length <= 3);
});

test('advanceTune moves on only for the right note, and duet phrases take turns', () => {
  assert.deepEqual(advanceTune([0, 0, 4], 0, 2), { step: 0, done: false, advanced: false });
  assert.deepEqual(advanceTune([0, 0, 4], 2, 4), { step: 3, done: true, advanced: true });
  assert.equal(phraseOwner(0, false), null); assert.notEqual(phraseOwner(0, true), phraseOwner(1, true));
  const flat = flattenSong(songById('star')); assert.equal(phraseAt(flat, 8).index, 1);
  assert.equal(scheduleRange(flat, 0, 3).length, 3);
});

test('pitches: eight degrees of C major, octave doubles, chords hold the scale notes', () => {
  const f = [0, 1, 2, 3, 4, 5, 6, 7].map(degreeFreq);
  [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25].forEach((hz, i) => assert.ok(Math.abs(f[i] - hz) < 0.1, `degree ${i}`));
  assert.ok(Math.abs(degreeFreq(7) / degreeFreq(0) - 2) < 0.001);
  assert.deepEqual(Object.keys(CHORDS), ['I', 'IV', 'V']);
  assert.equal(chordFreqs('V').length, 3);
  const s = schedule([0, 1], [1, 2], 96); assert.ok(Math.abs(s[1].at - 0.625) < 1e-9); assert.ok(scheduleLength(s) > 1.8);
});
