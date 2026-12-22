import { SONGS, flattenSong } from './songs.js';

// Pitches are C major diatonic: C4 D4 E4 F4 G4 A4 B4 C5.

export const NOTES = [
  { freq: 261.63, pad: '#93AAB7', shade: '#6E8794', spark: '#E6D5B8', label: 'Pink unicorn' },
  { freq: 293.66, pad: '#9DB08F', shade: '#738468', spark: '#F5EFE4', label: 'Peach flower' },
  { freq: 329.63, pad: '#D4A857', shade: '#A7843E', spark: '#F5EFE4', label: 'Yellow star' },
  { freq: 349.23, pad: '#C98A6A', shade: '#A56C50', spark: '#F5EFE4', label: 'Mint butterfly' },
  { freq: 392.0, pad: '#E6D5B8', shade: '#C4B08E', spark: '#5E4632', label: 'Blue heart' },
  { freq: 440.0, pad: '#C9A77C', shade: '#A88860', spark: '#F5EFE4', label: 'Lavender moon' },
  { freq: 493.88, pad: '#8FA4B0', shade: '#6E8794', spark: '#F5EFE4', label: 'Coral cupcake' },
  { freq: 523.25, pad: '#F5EFE4', shade: '#C9A77C', spark: '#D4A857', label: 'Rainbow friend' },
];

// Flat pitch lists, one per song, for code that only needs the notes.
export const TUNES = SONGS.map((song) => ({
  id: song.id,
  label: song.label,
  notes: flattenSong(song).notes,
}));

export function advanceTune(notes, step, played) {
  if (!Number.isInteger(step) || step < 0 || step >= notes.length) {
    return { step, done: step >= notes.length, advanced: false };
  }
  if (played !== notes[step]) {
    return { step, done: false, advanced: false };
  }
  const next = step + 1;
  return { step: next, done: next >= notes.length, advanced: true };
}
