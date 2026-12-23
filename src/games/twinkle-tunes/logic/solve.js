// Search over arrangements: used by the hint ladder, the play hook and the tests.
import { CHORDS, PUZZLES } from '../data/puzzles.js';
import { check, checkRule, normalize } from './check.js';

const pc = (n) => ((n % 7) + 7) % 7;

/** How many slots a puzzle has for notes (beats puzzles are open-ended: see the beat rules). */
export function slotCount(p) {
  if (p.kind === 'sort') return p.start.length;
  if (p.kind === 'order') return p.shards.length;
  if (p.kind === 'harmonise') return p.chordCount;
  if (p.target) return p.target.length;
  return p.slots || 0;
}

/** Every answer of a puzzle, up to `limit` of them (for tests and hints). */
export function solutions(p, limit = Infinity, from = null, accept = () => true) {
  const F = { notes: [], lens: [], chords: [], order: [], ...(from || {}) };
  const out = [];
  const T = p.tray;
  const hit = (a) => { if (accept(a) && out.length < limit) out.push(a); return out.length >= limit; };
  const count = { melodies: 0 };
  if (p.kind === 'sort') { if (check(p, { notes: p.solution })) hit({ notes: p.solution }); return { out, ...count }; }
  if (p.kind === 'echo' || p.kind === 'read' || p.kind === 'write') { const a = { notes: p.target, lens: p.targetLens }; if (check(p, a)) hit(a); return { out, ...count }; }
  if (p.kind === 'order') {
    const idx = p.shards.map((_, i) => i);
    const perm = (rest, acc) => { if (out.length >= limit) return; if (!rest.length) { if (check(p, { order: acc })) hit({ order: acc }); return; } rest.forEach((v, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, v])); };
    perm(idx.filter((i) => !F.order.includes(i)), [...F.order]); return { out, ...count };
  }
  if (p.kind === 'rule' || p.kind === 'clue' || p.kind === 'chord') {
    if (p.beats) {
      const dfs = (notes, lens, beats) => { if (out.length >= limit) return; if (beats === p.beats) { if (check(p, { notes, lens })) hit({ notes, lens }); return; }
        for (const t of T) for (const l of [1, 2]) if (beats + l <= p.beats) dfs([...notes, t], [...lens, l], beats + l); };
      dfs(F.notes, F.lens, F.lens.reduce((a, b) => a + b, 0)); return { out, ...count };
    }
    if (p.kind === 'chord' || p.kind === 'clue') {
      const seen = new Set();
      const d = (notes) => { if (out.length >= limit) return; if (notes.length === p.slots) { const k = p.kind === 'chord' ? [...notes].sort((a, b) => a - b).join() : notes.join(); if (check(p, { notes }) && !seen.has(k)) { seen.add(k); hit({ notes: p.kind === 'chord' ? [...notes].sort((a, b) => a - b) : notes }); } return; } for (const t of T) if (!notes.includes(t)) d([...notes, t]); };
      d(F.notes); return { out, ...count };
    }
    const dfs = (notes) => { if (out.length >= limit) return; if (notes.length === p.slots) { if (check(p, { notes })) hit({ notes }); return; } for (const t of T) dfs([...notes, t]); };
    dfs(F.notes); return { out, ...count };
  }
  if (p.kind === 'harmonise') {
    const dfs = (c) => { if (out.length >= limit) return; if (c.length === p.chordCount) { if (check(p, { chords: c })) hit({ chords: c }); return; } for (const x of p.choices) dfs([...c, x]); };
    dfs(F.chords); return { out, ...count };
  }
  if (p.kind === 'great') {
    const chordsOf = (notes) => { let res = [[]]; for (let k = 0; k < p.chordCount; k++) { const ok = p.choices.filter((c) => CHORDS[c].includes(pc(notes[2 * k]))); res = res.flatMap((r) => ok.map((c) => [...r, c])); } return res; };
    const plain = p.rules.filter((r) => r.t !== 'strongInChord' && r.t !== 'chordIs');
    const k = p.rules.find((r) => r.t === 'maxLeap')?.k ?? 7;
    const dfs = (notes) => {
      if (out.length >= limit) return;
      if (notes.length === p.slots) {
        if (!plain.every((r) => checkRule(r, notes, notes.map(() => 1), p))) return;
        count.melodies++;
        for (const ch of chordsOf(notes)) if (check(p, { notes, chords: ch })) if (hit({ notes, chords: ch })) return;
        return;
      }
      for (const t of T) { if (notes.length > 0 && notes.length % 4 !== 0 && Math.abs(t - notes[notes.length - 1]) > k) continue; dfs([...notes, t]); }
    };
    dfs(F.notes); return { out, ...count };
  }
  return { out, ...count };
}

export const countSolutions = (p) => { const r = solutions(p); return { count: r.out.length, melodies: r.melodies }; };

const startsWith = (full, prefix) => prefix.every((v, i) => full[i] === v);

/**
 * An answer that agrees with what she has placed so far, else the stored one. Notes and chords are
 * matched as prefixes (a chord puzzle matches as a set). Sort puzzles: the target is the stored order.
 */
export function anySolution(p, work) {
  const w = normalize(work);
  const stored = storedAnswer(p);
  try {
    if (p.kind === 'sort') return stored;
    if (p.kind === 'echo' || p.kind === 'read' || p.kind === 'write') return stored;
    const accept = (a) => {
      if (p.kind === 'order') return startsWith(a.order, w.order);
      if (p.kind === 'harmonise') return startsWith(a.chords, w.chords);
      if (p.kind === 'great') return startsWith(a.notes, w.notes) && startsWith(a.chords, w.chords);
      return true;
    };
    const from = { notes: w.notes, lens: w.lens, chords: w.chords, order: w.order };
    if (p.kind === 'chord' || p.kind === 'clue') { if (new Set(w.notes).size !== w.notes.length) from.notes = []; }
    if (p.kind === 'great') from.chords = [];
    if (p.kind === 'harmonise') from.chords = w.chords;
    const { out } = solutions(p, 1, from, accept);
    return out[0] || stored;
  } catch { return stored; }
}

export function storedAnswer(p) {
  if (p.kind === 'sort') return { notes: p.solution };
  return p.solution;
}

export const puzzleById = (id) => PUZZLES.find((p) => p.id === id) || null;
