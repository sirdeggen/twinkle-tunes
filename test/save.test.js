import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_SONGS, STORAGE_KEY, defaultSave, load, localStore, newStory, sanitize, store } from '../src/games/twinkle-tunes/logic/save.js';

const mem = (text = null) => { let v = text; return { read: () => v, write: (t) => { v = t; return true; }, get: () => v }; };

test('the key is the old one', () => assert.equal(STORAGE_KEY, 'sparkle-games:twinkle-tunes'));

test('anything that is not an object gives a new game', () => {
  for (const raw of [null, undefined, 5, 'x', [], true]) assert.deepEqual(sanitize(raw), defaultSave());
});

test('the two bad saves of the gate', () => {
  const s = sanitize({ v: 2, chapter: 'zz', done: 7, progress: null });
  assert.equal(s.chapter, 1); assert.deepEqual(s.done, {});
  assert.deepEqual(load(mem('{"v":99,"x":[1,')), defaultSave());
});

test('a real v1 payload migrates', () => {
  const s = sanitize({ v: 1, voice: 'piano', shelf: 2, done: ['star', 'farm', 'joy', 7], echoTier: 3, duet: true });
  assert.equal(s.v, 2); assert.equal(s.started, false);
  assert.equal(s.prefs.voice, 'organ'); assert.equal(s.prefs.duet, true);
  assert.deepEqual(s.carols, ['star', 'joy']);
  assert.equal(sanitize({ voice: 'kitty', shelf: 0 }).prefs.voice, 'choir');
});

test('unknown chapter and puzzle ids, and answers that fail check, are dropped', () => {
  const s = sanitize({ v: 2, chapter: 2, scene: 'puzzle', puzzle: 'p01', done: { p01: { notes: [0, 2, 4] }, p02: { notes: [4, 1, 3, 2] }, p99: { notes: [1] } } });
  assert.equal(s.puzzle, null); assert.equal(s.scene, 'story');
  assert.deepEqual(Object.keys(s.done), ['p01']);
  assert.equal(sanitize({ chapter: 50 }).chapter, 1);
});

test('songs are capped at sixteen and bad ones dropped', () => {
  const songs = Array.from({ length: 30 }, () => ({ notes: [0, 1, 2], lens: [1, 1, 2] }));
  songs.push({ notes: [] }, 'x');
  const s = sanitize({ v: 2, songs });
  assert.equal(s.songs.length, MAX_SONGS);
  assert.equal(new Set(s.songs.map((x) => x.id)).size, MAX_SONGS);
});

test('a full save round trips', () => {
  const s = defaultSave();
  Object.assign(s, { started: true, chapter: 2, scene: 'puzzle', puzzle: 'p05', awake: [0, 1, 2, 3, 4, 5, 6, 7] });
  s.work = { notes: [2, 1], lens: [], chords: [], order: [], hints: 2 };
  s.done = { p01: { notes: [0, 2, 4], lens: [], chords: [], order: [] } };
  s.choices.c2 = 'wren'; s.mended.c2 = true; s.carols = ['star']; s.songs = [{ id: 's0', notes: [0, 2], lens: [1, 2] }];
  const st = mem(); store(st, s);
  assert.deepEqual(load(st), s);
});

test('storage that throws never breaks it', () => {
  const win = { localStorage: { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } } };
  const st = localStore(win);
  assert.deepEqual(load(st), defaultSave());
  assert.equal(store(st, defaultSave()), false);
});

test('new game keeps her songs, carols and preferences, and clears the window', () => {
  const s = defaultSave(); s.songs = [{ id: 's0', notes: [1], lens: [1] }]; s.carols = ['joy']; s.prefs.voice = 'bell'; s.chapter = 4; s.started = true;
  const n = newStory(s);
  assert.equal(n.chapter, 1); assert.equal(n.started, false); assert.deepEqual(n.songs, s.songs); assert.equal(n.prefs.voice, 'bell');
});

test('new game keeps the Great Song, as the question promises', () => {
  const s = defaultSave(); s.heart = { notes: [0, 2, 4, 6, 0, 1, 2, 0], lens: [], chords: ['I', 'V', 'I', 'I'], order: [] }; s.done = { p01: { notes: [0, 1, 2] } };
  const n = newStory(s);
  assert.deepEqual(n.heart, s.heart); assert.deepEqual(n.done, {});
});

test('unfinished work survives and is trimmed to its puzzle', () => {
  const s = sanitize({ v: 2, chapter: 3, puzzle: 'p07', scene: 'puzzle', work: { notes: [0, 0, 4, 4, 4, 4, 4, 4, 4], lens: [1, 1, 2, 2, 2, 2, 2, 2, 2], hints: 500 } });
  assert.equal(s.puzzle, 'p07'); assert.deepEqual(s.work.notes, []); assert.equal(s.work.hints, 0);
  const t = sanitize({ v: 2, chapter: 3, puzzle: 'p07', scene: 'puzzle', work: { notes: [0, 0], lens: [1, 1] } });
  assert.deepEqual(t.work.notes, [0, 0]);
});

test('the Loom draft is kept, cleaned, and survives New game', () => {
  const s = sanitize({ v: 2, draft: { notes: [0, 2, 4], lens: [1, 2, 1] } });
  assert.deepEqual(s.draft.notes, [0, 2, 4]); assert.deepEqual(s.draft.lens, [1, 2, 1]);
  assert.deepEqual(sanitize({ v: 2, draft: { notes: [9, -1], lens: [1, 1] } }).draft, { notes: [], lens: [] });
  assert.deepEqual(sanitize({ v: 2, draft: 'x' }).draft, { notes: [], lens: [] });
  assert.deepEqual(newStory(s).draft, s.draft);
  const m = mem(); store(m, s); assert.deepEqual(load(m).draft, s.draft);
});
