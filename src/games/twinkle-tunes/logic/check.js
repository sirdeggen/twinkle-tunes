// The judge of every puzzle. Pure: it takes a puzzle and an arrangement and says yes or no.
// It never throws, because it also reads saves that may be broken (see save.js).
import { CHORDS } from '../data/puzzles.js';

const pc = (n) => ((n % 7) + 7) % 7;
const isDeg = (n) => Number.isInteger(n) && n >= 0 && n <= 7;
const list = (v, ok) => (Array.isArray(v) ? v.filter(ok) : []);
const eq = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);

/** The arrangement with every field present and clean. */
export function normalize(a) {
  const w = a && typeof a === 'object' ? a : {};
  const notes = list(w.notes, isDeg);
  let lens = list(w.lens, (n) => n === 1 || n === 2);
  if (lens.length !== notes.length) lens = notes.map((_, i) => (lens[i] === 2 ? 2 : 1));
  return { notes, lens, chords: list(w.chords, (c) => c in CHORDS), order: list(w.order, (n) => Number.isInteger(n) && n >= 0 && n < 16) };
}

export function checkRule(r, notes, lens, p) {
  const n = notes.length;
  switch (r.t) {
    case 'monotone': { let up = true, dn = true; for (let i = 1; i < n; i++) { if (!(notes[i] > notes[i - 1])) up = false; if (!(notes[i] < notes[i - 1])) dn = false; } return n > 1 && (up || dn); }
    case 'starts': return n > 0 && r.in.includes(notes[0]);
    case 'ends': return n > 0 && r.in.includes(notes[n - 1]);
    case 'at': return notes[r.i] !== undefined && r.in.includes(notes[r.i]);
    case 'same': return notes[r.i] !== undefined && notes[r.i] === notes[r.j];
    case 'noRepeat': return n > 0 && notes.every((v, i) => i === 0 || v !== notes[i - 1]);
    case 'maxLeap': return n > 0 && notes.every((v, i) => i === 0 || (r.phraseLen && i % r.phraseLen === 0) || Math.abs(v - notes[i - 1]) <= r.k);
    case 'distinctMin': return new Set(notes).size >= r.min;
    case 'fillBeats': return lens.reduce((a, b) => a + b, 0) === p.beats;
    case 'needLong': return lens.filter((l) => l === 2).length >= r.min;
    case 'needShort': return lens.filter((l) => l === 1).length >= r.min;
    case 'before': return notes.indexOf(r.a) >= 0 && notes.indexOf(r.a) < notes.indexOf(r.b);
    case 'adjacent': return notes.includes(r.a) && notes.includes(r.b) && Math.abs(notes.indexOf(r.a) - notes.indexOf(r.b)) === 1;
    case 'notAt': return notes[r.i] !== undefined && notes[r.i] !== r.a;
    case 'firstLowerThanLast': return n > 1 && notes[0] < notes[n - 1];
    case 'stacked': { const s = [...notes].sort((a, b) => a - b); return n > 1 && s.every((v, i) => i === 0 || v - s[i - 1] === r.gap); }
    default: return false;
  }
}

/** The note at the start of each pair must be one of its chord's three. */
export function strongOk(melody, chords) {
  return chords.every((c, k) => { const m = melody[2 * k]; return m === undefined || (CHORDS[c] || []).includes(pc(m)); });
}

/** Which rules (by index) are kept by what is on the board. Chips use this. Never throws. */
export function ruleStatus(p, a, complete = true) {
  const w = normalize(a);
  const rules = p.rules || [];
  return rules.map((r) => {
    try {
      if (r.t === 'strongInChord') {
        const melody = p.melody || w.notes;
        return w.chords.length > 0 && w.chords.length === (p.chordCount || 0) && strongOk(melody, w.chords);
      }
      if (r.t === 'lastChord') return w.chords.length === p.chordCount && w.chords[w.chords.length - 1] === r.is;
      if (r.t === 'usesChord') return w.chords.length === p.chordCount && w.chords.filter((c) => c === r.is).length >= r.min;
      if (r.t === 'chordIs') return w.chords[r.i] === r.is;
      if (!complete && (r.t === 'ends' || (r.t === 'at' && r.i >= w.notes.length))) return false;
      return checkRule(r, w.notes, p.beats ? w.lens : w.notes.map(() => 1), p);
    } catch { return false; }
  });
}

export function check(p, a) {
  try {
    const w = normalize(a);
    switch (p.kind) {
      case 'sort': return eq(w.notes, p.solution);
      case 'echo': case 'read': case 'write': return eq(w.notes, p.target) && (!p.targetLens || eq(w.lens, p.targetLens));
      case 'order': {
        if (w.order.length !== p.shards.length || new Set(w.order).size !== p.shards.length || w.order.some((i) => !p.shards[i])) return false;
        const flat = (o) => o.flatMap((i) => p.shards[i]);
        return eq(flat(w.order), flat(p.solution.order));
      }
      case 'rule': case 'clue': case 'chord': {
        if (p.slots && !p.beats && w.notes.length !== p.slots) return false;
        if (!w.notes.length) return false;
        const lens = p.beats ? w.lens : w.notes.map(() => 1);
        return p.rules.every((r) => checkRule(r, w.notes, lens, p));
      }
      case 'harmonise': return w.chords.length === p.chordCount && ruleStatus(p, w).every(Boolean);
      case 'great': {
        if (w.notes.length !== p.slots || w.chords.length !== p.chordCount) return false;
        return ruleStatus(p, w).every(Boolean);
      }
      default: return false;
    }
  } catch { return false; }
}
