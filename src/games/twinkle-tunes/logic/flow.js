// What comes next in the story. Pure: from the save and what just happened to the next scene and its arguments.
import { CHAPTERS, chapterOf } from '../data/chapters.js';

/** Lines said (and animations run) when a puzzle is first opened, before its own ask line. */
export const INTRO = {
  p02: ['c1.hedgehog', 'c1.fox', 'c1.robin', 'c1.wren', 'c1.bat', 'c1.octave'],
  p04: ['c2.first', 'c2.step'],
  p07: ['c3.first', 'c3.beat'],
  p10: ['c4.first', 'c4.staff', 'c4.letters', 'c4.clef'],
  p13: ['c5.first', 'c5.phrase'],
  p16: ['c6.chord'],
};

/** The pieces of a chapter's opening (before the first puzzle): narration pages, then the choice if it has one. */
export function chapterOpening(n) {
  const c = `c${n}`;
  if (n === 1) return { lines: ['c1.1', 'c1.2', 'c1.3'], choice: false };
  if (n === 6) return { lines: ['c6.1', 'c6.2'], choice: false };
  return { lines: [`${c}.1`], choice: true, choiceLines: n === 2 ? ['c2.2', 'c2.2b'] : [`${c}.2`, `${c}.2b`] };
}

export const firstPuzzle = (n) => chapterOf(n).puzzles[0];

/** After a puzzle is solved: the next puzzle of the chapter, or the resting scene, or the ending. */
export function afterPuzzle(id) {
  const ch = CHAPTERS.find((c) => c.puzzles.includes(id));
  if (!ch) return { scene: 'rest' };
  const i = ch.puzzles.indexOf(id);
  if (i < 2) return { scene: 'puzzle', id: ch.puzzles[i + 1] };
  return ch.n === 6 ? { scene: 'ending' } : { scene: 'rest' };
}

/** After a resting scene: the next chapter's opening, or the ending after the last. */
export function afterRest(chapter) {
  const next = chapter + 1;
  if (next > 6) return { scene: 'ending' };
  return { scene: 'opening', chapter: next };
}

/** True once she has finished a third chapter in this sitting (the soft pause is offered once). */
export function pauseDue(sitting, chapter, offered) {
  return !offered && sitting.has(chapter) && sitting.size >= 3;
}
