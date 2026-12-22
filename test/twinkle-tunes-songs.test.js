import assert from 'node:assert/strict';
import test from 'node:test';
import { TUNE_ICONS } from '../src/games/twinkle-tunes/art.js';
import { CHORDS, chordUnder, degreeFreq, phraseOwner, shouldNudge } from '../src/games/twinkle-tunes/music.js';
import {
  SHELVES,
  SONGS,
  flattenSong,
  layoutPhrase,
  phraseAt,
  scheduleRange,
  shelfOf,
  songById,
} from '../src/games/twinkle-tunes/songs.js';
import { NOTES } from '../src/games/twinkle-tunes/tunes.js';

const BEATS = new Set([0.5, 1, 1.5, 2, 3, 4]);

test('every song is made of phrases with a beat for every note', () => {
  const ids = new Set();
  for (const song of SONGS) {
    assert.equal(ids.has(song.id), false, `${song.id} is unique`);
    ids.add(song.id);
    assert.equal(typeof song.label, 'string');
    assert.ok(song.bpm >= 60 && song.bpm <= 160, `${song.id} has a gentle tempo`);
    assert.ok(song.phrases.length >= 2);
    for (const phrase of song.phrases) {
      assert.equal(phrase.notes.length, phrase.beats.length, `${song.id} beats line up`);
      assert.ok(phrase.notes.length >= 3 && phrase.notes.length <= 12, `${song.id} phrases stay short`);
      for (const note of phrase.notes) {
        assert.equal(Number.isInteger(note), true);
        assert.ok(note >= 0 && note < NOTES.length, `${song.id} stays on the eight keys`);
      }
      for (const beat of phrase.beats) assert.ok(BEATS.has(beat), `${song.id} uses simple beats`);
      if (phrase.chord) assert.ok(CHORDS[phrase.chord], `${song.id} names a known chord`);
    }
  }
});

test('the songbook has twelve songs on four shelves of three', () => {
  assert.equal(SONGS.length, 12);
  assert.equal(SHELVES.length, 4);
  const placed = [];
  for (const shelf of SHELVES) {
    assert.equal(shelf.songs.length, 3);
    placed.push(...shelf.songs);
  }
  assert.equal(new Set(placed).size, placed.length, 'each song sits on one shelf');
  assert.deepEqual([...placed].sort(), SONGS.map((song) => song.id).sort());
  for (const id of placed) {
    assert.ok(songById(id));
    assert.ok(shelfOf(id) >= 0);
  }
  assert.equal(songById('nope'), null);
  assert.equal(shelfOf('nope'), -1);
});

test('every friend gets a turn somewhere in the songbook', () => {
  const used = new Set(SONGS.flatMap((song) => flattenSong(song).notes));
  assert.deepEqual([...used].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('every song has its own picture', () => {
  for (const song of SONGS) {
    assert.equal(typeof TUNE_ICONS[song.id], 'string', `${song.id} has an icon`);
    assert.match(TUNE_ICONS[song.id], /<svg[\s\S]*<\/svg>/);
  }
});

test('the first three melodies are exactly the ones players already know', () => {
  const known = {
    star: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
    lamb: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0],
    boat: [0, 0, 0, 1, 2, 2, 1, 2, 3, 4, 7, 7, 7, 4, 4, 4, 2, 2, 2, 0, 0, 0, 4, 3, 2, 1, 0],
  };
  for (const [id, notes] of Object.entries(known)) {
    assert.deepEqual(flattenSong(songById(id)).notes, notes);
  }
  assert.deepEqual(SHELVES[0].songs, ['star', 'lamb', 'boat']);
});

test('a few well-known openings are transcribed on the right friends', () => {
  const opening = (id, count) => flattenSong(songById(id)).notes.slice(0, count);
  assert.deepEqual(opening('buns', 3), [2, 1, 0]);
  assert.deepEqual(opening('joy', 8), [2, 2, 3, 4, 4, 3, 2, 1]);
  assert.deepEqual(opening('bridge', 7), [4, 5, 4, 3, 2, 3, 4]);
  assert.deepEqual(opening('frere', 4), [0, 1, 2, 0]);
  assert.deepEqual(opening('bells', 11), [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2]);
});

test('phrases are found by step', () => {
  const flat = flattenSong(songById('star'));
  assert.deepEqual(flat.phraseStarts, [0, 7, 14, 21, 28, 35]);
  assert.deepEqual(phraseAt(flat, 0), { index: 0, start: 0, end: 7 });
  assert.deepEqual(phraseAt(flat, 6), { index: 0, start: 0, end: 7 });
  assert.deepEqual(phraseAt(flat, 7), { index: 1, start: 7, end: 14 });
  assert.deepEqual(phraseAt(flat, 41), { index: 5, start: 35, end: 42 });
  assert.deepEqual(phraseAt(flat, 99), { index: 5, start: 35, end: 42 });
  for (const song of SONGS) {
    const songFlat = flattenSong(song);
    assert.equal(songFlat.notes.length, songFlat.beats.length);
    song.phrases.forEach((phrase, index) => {
      const at = phraseAt(songFlat, songFlat.phraseStarts[index]);
      assert.equal(at.index, index);
      assert.equal(at.end - at.start, phrase.notes.length);
    });
  }
});

test('a phrase plays back in rhythm', () => {
  const flat = flattenSong(songById('boat'));
  const plan = scheduleRange(flat, 0, 5, 60);
  assert.deepEqual(plan.map((item) => item.step), [0, 1, 2, 3, 4]);
  assert.deepEqual(plan.map((item) => item.dur), [1.5, 1.5, 1, 0.5, 1.5]);
  assert.deepEqual(plan.map((item) => item.at), [0, 1.5, 3, 4, 4.5]);
  const fast = scheduleRange(flat, 5, 10, 120);
  assert.equal(fast[0].step, 5);
  assert.equal(fast[0].at, 0);
  assert.equal(fast[4].dur, 1.5);
  assert.equal(scheduleRange(flat, 25, 99).length, 2);
  for (const song of SONGS) {
    const songFlat = flattenSong(song);
    const all = scheduleRange(songFlat, 0, songFlat.notes.length);
    for (let i = 1; i < all.length; i += 1) assert.ok(all[i].at > all[i - 1].at);
  }
});

test('the note path runs left to right and higher friends sit higher', () => {
  const dots = layoutPhrase([0, 4, 7, 2], [1, 2, 1, 1], { width: 300, height: 120, pad: 10 });
  assert.equal(dots.length, 4);
  for (let i = 1; i < dots.length; i += 1) assert.ok(dots[i].x > dots[i - 1].x);
  assert.ok(dots[2].y < dots[1].y && dots[1].y < dots[3].y && dots[3].y < dots[0].y);
  assert.equal(dots[0].y, 110);
  assert.equal(dots[2].y, 10);
  for (const dot of dots) {
    assert.ok(dot.x >= 10 && dot.x <= 290);
    assert.ok(dot.y >= 10 && dot.y <= 110);
  }
  assert.ok(dots[1].x - dots[0].x > dots[3].x - dots[2].x, 'long notes take more room');
});

test('degrees map onto the key frequencies and reach below them', () => {
  for (let i = 0; i < NOTES.length; i += 1) {
    assert.ok(Math.abs(degreeFreq(i) - NOTES[i].freq) < 0.5, `degree ${i}`);
  }
  assert.ok(Math.abs(degreeFreq(-2) - 220) < 0.5);
  assert.ok(Math.abs(degreeFreq(-3) - 196) < 0.5);
});

test('phrase-end chords sit under the last note', () => {
  assert.deepEqual(chordUnder(0), [-3, -5]);
  assert.deepEqual(chordUnder(4), [2, 0]);
  assert.deepEqual(chordUnder(1), [-1, -3]);
  assert.deepEqual(chordUnder(3), [0, -2]);
  assert.deepEqual(chordUnder(3, 'V'), [1, -1]);
  assert.deepEqual(chordUnder(0, 'IV'), [-2, -4]);
  for (let note = 0; note < 8; note += 1) {
    for (const name of [undefined, ...Object.keys(CHORDS)]) {
      const tones = chordUnder(note, name);
      assert.equal(tones.length, 2);
      assert.ok(tones[0] < note && tones[1] < tones[0]);
    }
  }
});

test('a nudge comes after two off taps or a long pause', () => {
  assert.equal(shouldNudge({ wrongStreak: 0, idleMs: 0 }), false);
  assert.equal(shouldNudge({ wrongStreak: 1, idleMs: 4000 }), false);
  assert.equal(shouldNudge({ wrongStreak: 2, idleMs: 0 }), true);
  assert.equal(shouldNudge({ wrongStreak: 0, idleMs: 5000 }), true);
  assert.equal(shouldNudge({}), false);
});

test('duet phrases take turns pink then purple', () => {
  assert.equal(phraseOwner(0, false), null);
  assert.equal(phraseOwner(3, false), null);
  assert.deepEqual([0, 1, 2, 3].map((index) => phraseOwner(index, true)), ['pink', 'purple', 'pink', 'purple']);
});
