// Her save: one small JSON value, versioned, sanitised on every read, never throwing.
import { PUZZLES, CHORDS } from '../data/puzzles.js';
import { CAROL_IDS } from '../data/carols.js';
import { CHAPTERS } from '../data/chapters.js';
import { check } from './check.js';

export const STORAGE_KEY = 'sparkle-games:twinkle-tunes';
export const VOICE_IDS = ['glass', 'bell', 'harp', 'organ', 'choir'];
export const SCENES = ['story', 'wake', 'choice', 'puzzle', 'rest', 'ending'];
export const MAX_SONGS = 16;
const V1_VOICE = { bell: 'bell', box: 'harp', piano: 'organ', xylo: 'glass', kitty: 'choir' };

const puzzleOf = (id) => PUZZLES.find((p) => p.id === id) || null;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
const ints = (v, lo, hi, max) => (Array.isArray(v) ? v.filter((n) => Number.isInteger(n) && n >= lo && n <= hi).slice(0, max) : []);

export function emptyWork() { return { notes: [], lens: [], chords: [], order: [], hints: 0 }; }

export function defaultSave() {
  return {
    v: 2, started: false, chapter: 1, scene: 'story', page: 0, puzzle: null, work: emptyWork(), done: {}, awake: [],
    choices: { c2: null, c3: null, c4: null, c5: null }, mended: { c2: false, c3: false, c4: false, c5: false },
    songs: [], draft: { notes: [], lens: [] }, carols: [], heart: null, replay: null, prefs: { voice: 'glass', speech: true, ambience: true, duet: false },
  };
}

/** A work object cleaned for one puzzle (or loosely, when the puzzle is not known). */
export function cleanWork(p, raw) {
  const w = isObj(raw) ? raw : {};
  const out = emptyWork();
  out.hints = int(w.hints, 0, 99, 0);
  if (!p) return out;
  const cap = p.kind === 'sort' ? p.start.length : p.kind === 'order' ? p.shards.length : p.target ? p.target.length + 1 : (p.slots || p.beats || 16);
  out.notes = ints(w.notes, 0, 7, p.beats ? p.beats : cap);
  if (p.beats) {
    out.lens = ints(w.lens, 1, 2, p.beats);
    if (out.lens.length !== out.notes.length) { out.notes = []; out.lens = []; }
    if (out.lens.reduce((a, b) => a + b, 0) > p.beats) { out.notes = []; out.lens = []; }
  }
  if (!p.beats) out.lens = [];
  if (p.kind === 'sort') {
    const a = [...out.notes].sort().join(); const b = [...p.start].sort().join();
    if (a !== b) out.notes = [];
  } else if (p.slots && out.notes.length > p.slots) out.notes = out.notes.slice(0, p.slots);
  if (p.kind === 'harmonise' || p.kind === 'great') out.chords = (Array.isArray(w.chords) ? w.chords : []).filter((c) => c in CHORDS).slice(0, p.chordCount);
  if (p.kind === 'order') {
    const o = ints(w.order, 0, p.shards.length - 1, p.shards.length);
    out.order = new Set(o).size === o.length ? o : [];
  }
  return out;
}

function cleanAnswer(p, raw) {
  const w = cleanWork(p, raw); delete w.hints;
  if (!check(p, w)) return null;
  return w;
}

function cleanSong(raw, i) {
  if (!isObj(raw)) return null;
  const notes = ints(raw.notes, 0, 7, 16);
  if (!notes.length) return null;
  let lens = ints(raw.lens, 1, 2, 16);
  if (lens.length !== notes.length) lens = notes.map(() => 1);
  return { id: `s${i}`, notes, lens };
}

const looksV1 = (r) => isObj(r) && (typeof r.shelf === 'number' || typeof r.echoTier === 'number' || (Array.isArray(r.done) && r.v !== 2));

export function migrateV1(r) {
  const s = defaultSave();
  s.prefs.voice = V1_VOICE[r.voice] || 'glass';
  s.carols = [...new Set((Array.isArray(r.done) ? r.done : []).filter((id) => CAROL_IDS.includes(id)))];
  s.prefs.duet = r.duet === true;
  return s;
}

/** Never trusts the shape: returns a full, valid save, whatever came in. */
export function sanitize(raw) {
  try {
    if (!isObj(raw)) return defaultSave();
    if (looksV1(raw)) return migrateV1(raw);
    const s = defaultSave();
    s.started = raw.started === true;
    s.chapter = int(raw.chapter, 1, 7, 1);
    s.scene = SCENES.includes(raw.scene) ? raw.scene : 'story';
    s.page = int(raw.page, 0, 20, 0);
    const p = typeof raw.puzzle === 'string' ? puzzleOf(raw.puzzle) : null;
    if (p && p.chapter === s.chapter) { s.puzzle = p.id; s.work = cleanWork(p, raw.work); } else if (s.scene === 'puzzle') s.scene = 'story';
    if (isObj(raw.done)) for (const [id, v] of Object.entries(raw.done)) { const q = puzzleOf(id); const a = q && cleanAnswer(q, v); if (a) s.done[id] = a; }
    s.awake = [...new Set(ints(raw.awake, 0, 7, 8))];
    if (isObj(raw.choices)) for (const c of CHAPTERS.filter((c) => c.pair)) {
      const v = raw.choices[`c${c.n}`]; if (v === c.pair.loud || v === c.pair.soft) s.choices[`c${c.n}`] = v;
    }
    if (isObj(raw.mended)) for (const k of Object.keys(s.mended)) s.mended[k] = raw.mended[k] === true;
    if (Array.isArray(raw.songs)) s.songs = raw.songs.slice(0, MAX_SONGS).map(cleanSong).filter(Boolean).map((x, i) => ({ ...x, id: `s${i}` }));
    if (isObj(raw.draft)) { const c = cleanSong({ notes: raw.draft.notes, lens: raw.draft.lens }, 0); if (c) s.draft = { notes: c.notes, lens: c.lens }; }
    s.carols = [...new Set((Array.isArray(raw.carols) ? raw.carols : []).filter((id) => CAROL_IDS.includes(id)))];
    if (isObj(raw.heart)) { const q = puzzleOf('p18'); const w = { ...cleanWork(q, raw.heart) }; delete w.hints; s.heart = check(q, w) ? w : null; }
    if (isObj(raw.replay)) { const q = puzzleOf(raw.replay.puzzle); if (q && s.done[q.id]) s.replay = { puzzle: q.id, work: cleanWork(q, raw.replay.work) }; }
    if (isObj(raw.prefs)) {
      s.prefs.voice = VOICE_IDS.includes(raw.prefs.voice) ? raw.prefs.voice : 'glass';
      for (const k of ['speech', 'ambience', 'duet']) if (typeof raw.prefs[k] === 'boolean') s.prefs[k] = raw.prefs[k];
    }
    return s;
  } catch { return defaultSave(); }
}

/** Storage that may throw. Reads return null, writes return false. */
export function localStore(win = typeof window !== 'undefined' ? window : null) {
  return {
    read() { try { return win.localStorage.getItem(STORAGE_KEY); } catch { return null; } },
    write(text) { try { win.localStorage.setItem(STORAGE_KEY, text); return true; } catch { return false; } },
  };
}

export function load(store) {
  let raw = null;
  try { const text = store.read(); raw = text ? JSON.parse(text) : null; } catch { raw = null; }
  return sanitize(raw);
}

export function store(st, save) {
  try { return st.write(JSON.stringify(save)); } catch { return false; }
}

/** New game: the story fields reset, her songs, carols and preferences stay. */
export function newStory(save) {
  const s = defaultSave();
  return { ...s, songs: save.songs, draft: save.draft, carols: save.carols, heart: save.heart, prefs: save.prefs };
}
