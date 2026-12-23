// Pitch, chords and tempo. Pure.
import { CHORDS } from '../data/puzzles.js';
export { CHORDS };

const STEPS = [0, 2, 4, 5, 7, 9, 11];
const mod7 = (d) => ((d % 7) + 7) % 7;

/** Degree 0 is C4 and 7 is C5. */
export function degreeFreq(degree) {
  const octave = Math.floor(degree / 7);
  return 261.63 * 2 ** ((12 * octave + STEPS[mod7(degree)]) / 12);
}

/** Frequencies of the three notes of a chord, in a comfortable octave. */
export function chordFreqs(name) {
  return (CHORDS[name] || CHORDS.I).map((d, i, a) => degreeFreq(d + (i > 0 && d < a[0] ? 7 : 0)));
}

/** Seconds per beat at a tempo. */
export const beatSeconds = (bpm) => 60 / bpm;
export const TEMPO = 96;

/** Times for a list of notes with beat lengths: [{ i, note, at, dur }]. 40 ms of silence ends each note. */
export function schedule(notes, lens, bpm = TEMPO) {
  const beat = beatSeconds(bpm);
  let at = 0;
  return notes.map((note, i) => {
    const dur = (lens?.[i] || 1) * beat;
    const out = { i, note, at, dur: Math.max(0.12, dur - 0.04) };
    at += dur;
    return out;
  });
}

/** Total seconds of a schedule. */
export const scheduleLength = (s) => (s.length ? s[s.length - 1].at + s[s.length - 1].dur + 0.04 : 0);

/** The notes of a pane's tune as a schedule (for the Window screen and the pane card). */
export function paneSchedule(info, bpm = 96) {
  return schedule(info.notes, info.lens, bpm);
}
