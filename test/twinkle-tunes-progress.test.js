import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STORAGE_KEY,
  loadProgress,
  markDone,
  nextSuggested,
  sanitizeProgress,
  saveProgress,
} from '../src/games/twinkle-tunes/progress.js';

const options = {
  songIds: ['star', 'lamb', 'boat', 'buns'],
  voiceIds: ['bell', 'box', 'piano'],
  shelfCount: 2,
  tierCount: 6,
};
const shelves = [
  { id: 'dawn', songs: ['star', 'lamb'] },
  { id: 'day', songs: ['boat', 'buns'] },
];

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

test('progress is saved under the game key', () => {
  assert.equal(STORAGE_KEY, 'sparkle-games:twinkle-tunes');
});

test('garbage in storage falls back to a fresh start', () => {
  const fresh = { v: 1, voice: 'bell', shelf: 0, done: [], echoTier: 0 };
  for (const raw of [null, undefined, 3, 'hello', [], true]) {
    assert.deepEqual(sanitizeProgress(raw, options), fresh);
  }
  assert.deepEqual(
    sanitizeProgress({ voice: 'tuba', shelf: 'x', done: 'star', echoTier: -2 }, options),
    fresh,
  );
});

test('saved progress keeps what it can and drops what it cannot trust', () => {
  const clean = sanitizeProgress({
    v: 1,
    voice: 'piano',
    shelf: 9,
    done: ['lamb', 'ghost', 'lamb', 7, 'star', null],
    echoTier: 3.5,
    extra: { big: true },
  }, options);
  assert.deepEqual(clean, { v: 1, voice: 'piano', shelf: 1, done: ['lamb', 'star'], echoTier: 0 });
  assert.equal(sanitizeProgress({ echoTier: 99 }, options).echoTier, 6);
  assert.equal(sanitizeProgress({ echoTier: '4' }, options).echoTier, 4);
  assert.equal(sanitizeProgress({ shelf: -3 }, options).shelf, 0);
  assert.equal(sanitizeProgress({ duet: true }, options).duet, true);
  assert.equal('duet' in sanitizeProgress({ duet: 'yes' }, options), false);
});

test('finishing a song marks it once without changing the old progress', () => {
  const start = sanitizeProgress({}, options);
  const once = markDone(start, 'lamb');
  assert.deepEqual(once.done, ['lamb']);
  assert.deepEqual(start.done, []);
  assert.equal(markDone(once, 'lamb'), once);
});

test('the next song is the first unfinished one after the last finish', () => {
  assert.equal(nextSuggested([], shelves), 'star');
  assert.equal(nextSuggested(['star'], shelves), 'lamb');
  assert.equal(nextSuggested(['star'], shelves, 'star'), 'lamb');
  assert.equal(nextSuggested(['star', 'buns'], shelves, 'buns'), 'lamb');
  assert.equal(nextSuggested(['lamb'], shelves, 'lamb'), 'boat');
  assert.equal(nextSuggested(['star', 'lamb', 'boat', 'buns'], shelves), null);
});

test('loading and saving survive broken or missing storage', () => {
  const storage = memoryStorage({ [STORAGE_KEY]: '{not json' });
  assert.deepEqual(loadProgress(storage, options).done, []);
  const progress = markDone(sanitizeProgress({ voice: 'box' }, options), 'buns');
  assert.equal(saveProgress(storage, progress), true);
  assert.deepEqual(loadProgress(storage, options), progress);
  const broken = {
    getItem() {
      throw new Error('private mode');
    },
    setItem() {
      throw new Error('full');
    },
  };
  assert.equal(loadProgress(broken, options).voice, 'bell');
  assert.equal(saveProgress(broken, progress), false);
  assert.equal(loadProgress(undefined, options).shelf, 0);
});
