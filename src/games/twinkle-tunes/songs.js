// Public-domain melodies only (no lyrics). Every note sits on the eight
// friends: 0=C4 1=D4 2=E4 3=F4 4=G4 5=A4 6=B4 7=C5.
// Beats are quarter notes. A phrase may name the chord under its last note
// (I, ii, IV, V, vi in C); otherwise the chord is picked from the note.

const p = (notes, beats, chord) => (chord ? { notes, beats, chord } : { notes, beats });

export const SONGS = [
  {
    id: 'star',
    label: 'Twinkle Twinkle Little Star',
    bpm: 100,
    phrases: [
      p([0, 0, 4, 4, 5, 5, 4], [1, 1, 1, 1, 1, 1, 2]),
      p([3, 3, 2, 2, 1, 1, 0], [1, 1, 1, 1, 1, 1, 2]),
      p([4, 4, 3, 3, 2, 2, 1], [1, 1, 1, 1, 1, 1, 2]),
      p([4, 4, 3, 3, 2, 2, 1], [1, 1, 1, 1, 1, 1, 2]),
      p([0, 0, 4, 4, 5, 5, 4], [1, 1, 1, 1, 1, 1, 2]),
      p([3, 3, 2, 2, 1, 1, 0], [1, 1, 1, 1, 1, 1, 2]),
    ],
  },
  {
    id: 'lamb',
    label: 'Mary Had a Little Lamb',
    bpm: 112,
    phrases: [
      p([2, 1, 0, 1, 2, 2, 2], [1, 1, 1, 1, 1, 1, 2]),
      p([1, 1, 1, 2, 4, 4], [1, 1, 2, 1, 1, 2]),
      p([2, 1, 0, 1, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1]),
      p([2, 1, 1, 2, 1, 0], [1, 1, 1, 1, 1, 4]),
    ],
  },
  {
    id: 'boat',
    label: 'Row, Row, Row Your Boat',
    bpm: 104,
    phrases: [
      p([0, 0, 0, 1, 2], [1.5, 1.5, 1, 0.5, 1.5]),
      p([2, 1, 2, 3, 4], [1, 0.5, 1, 0.5, 3]),
      p([7, 7, 7, 4, 4, 4, 2, 2, 2, 0, 0, 0], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
      p([4, 3, 2, 1, 0], [1, 0.5, 1, 0.5, 3]),
    ],
  },
  {
    id: 'buns',
    label: 'Hot Cross Buns',
    bpm: 100,
    phrases: [
      p([2, 1, 0], [1, 1, 2]),
      p([2, 1, 0], [1, 1, 2]),
      p([0, 0, 0, 0, 1, 1, 1, 1], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
      p([2, 1, 0], [1, 1, 2]),
    ],
  },
  {
    id: 'bridge',
    label: 'London Bridge',
    bpm: 112,
    phrases: [
      p([4, 5, 4, 3, 2, 3, 4], [1.5, 0.5, 1, 1, 1, 1, 2]),
      p([1, 2, 3], [1, 1, 2], 'V'),
      p([2, 3, 4], [1, 1, 2]),
      p([4, 5, 4, 3, 2, 3, 4], [1.5, 0.5, 1, 1, 1, 1, 2]),
      p([1, 4, 2, 0], [2, 2, 1, 3]),
    ],
  },
  {
    // Old MacDonald sits in F here, so it needs no black keys.
    id: 'farm',
    label: 'Old MacDonald',
    bpm: 116,
    phrases: [
      p([3, 3, 3, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1, 2], 'IV'),
      p([5, 5, 4, 4, 3], [1, 1, 1, 1, 3]),
      p([0, 3, 3, 3, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 2], 'IV'),
      p([5, 5, 4, 4, 3], [1, 1, 1, 1, 3]),
    ],
  },
  {
    // The last line ("din, dan, don") is sung an octave up to stay on the keys.
    id: 'frere',
    label: 'Frère Jacques',
    bpm: 108,
    phrases: [
      p([0, 1, 2, 0, 0, 1, 2, 0], [1, 1, 1, 1, 1, 1, 1, 1]),
      p([2, 3, 4, 2, 3, 4], [1, 1, 2, 1, 1, 2]),
      p([4, 5, 4, 3, 2, 0, 4, 5, 4, 3, 2, 0], [0.5, 0.5, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1]),
      p([7, 4, 7, 7, 4, 7], [1, 1, 2, 1, 1, 2]),
    ],
  },
  {
    id: 'oldman',
    label: 'This Old Man',
    bpm: 116,
    phrases: [
      p([4, 2, 4], [1, 1, 2]),
      p([4, 2, 4], [1, 1, 2]),
      p([5, 4, 3, 2, 1, 2, 3], [1, 1, 1, 1, 1, 1, 2], 'V'),
      p([2, 3, 4, 0, 0, 0, 0], [0.5, 0.5, 1, 1, 0.5, 0.5, 1]),
      p([0, 1, 2, 3, 4], [0.5, 0.5, 0.5, 0.5, 2], 'V'),
      p([4, 1, 1, 3, 2, 1, 0], [1, 1, 1, 1, 1, 1, 2]),
    ],
  },
  {
    id: 'joy',
    label: 'Ode to Joy',
    bpm: 108,
    phrases: [
      p([2, 2, 3, 4, 4, 3, 2, 1], [1, 1, 1, 1, 1, 1, 1, 1]),
      p([0, 0, 1, 2, 2, 1, 1], [1, 1, 1, 1, 1.5, 0.5, 2]),
      p([2, 2, 3, 4, 4, 3, 2, 1], [1, 1, 1, 1, 1, 1, 1, 1]),
      p([0, 0, 1, 2, 1, 0, 0], [1, 1, 1, 1, 1.5, 0.5, 2]),
    ],
  },
  {
    id: 'bells',
    label: 'Jingle Bells',
    bpm: 126,
    phrases: [
      p([2, 2, 2, 2, 2, 2], [1, 1, 2, 1, 1, 2]),
      p([2, 4, 0, 1, 2], [1, 1, 1.5, 0.5, 4]),
      p([3, 3, 3, 3, 3, 2, 2, 2, 2], [1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5]),
      p([2, 1, 1, 2, 1, 4], [1, 1, 1, 1, 2, 2], 'V'),
      p([2, 2, 2, 2, 2, 2], [1, 1, 2, 1, 1, 2]),
      p([2, 4, 0, 1, 2], [1, 1, 1.5, 0.5, 4]),
      p([3, 3, 3, 3, 3, 2, 2, 2, 2], [1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5]),
      p([4, 4, 3, 1, 0], [1, 1, 1, 1, 4]),
    ],
  },
  {
    // Au clair de la lune, in F so it needs no black keys.
    id: 'moon',
    label: 'Au Clair de la Lune',
    bpm: 100,
    phrases: [
      p([3, 3, 3, 4, 5, 4], [1, 1, 1, 1, 2, 2]),
      p([3, 5, 4, 4, 3], [1, 1, 1, 1, 4]),
      p([3, 3, 3, 4, 5, 4], [1, 1, 1, 1, 2, 2]),
      p([3, 5, 4, 4, 3], [1, 1, 1, 1, 4]),
      p([4, 4, 4, 4, 1, 1], [1, 1, 1, 1, 2, 2], 'ii'),
      p([4, 3, 2, 1, 0], [1, 1, 1, 1, 4]),
      p([3, 3, 3, 4, 5, 4], [1, 1, 1, 1, 2, 2]),
      p([3, 5, 4, 4, 3], [1, 1, 1, 1, 4]),
    ],
  },
  {
    id: 'lullaby',
    label: 'Brahms Lullaby',
    bpm: 84,
    phrases: [
      p([2, 2, 4], [0.5, 0.5, 2]),
      p([2, 2, 4], [0.5, 0.5, 2]),
      p([2, 4, 7, 6, 5, 5, 4], [0.5, 0.5, 1, 1.5, 0.5, 1, 2]),
      p([1, 2, 3, 1, 1, 2, 3], [0.5, 0.5, 1, 1, 0.5, 0.5, 2], 'V'),
      p([1, 3, 6, 5, 4, 6, 7], [0.5, 0.5, 0.5, 0.5, 1, 1, 3]),
      p([0, 0, 7, 5, 3, 4], [0.5, 0.5, 2, 0.5, 0.5, 2]),
      p([2, 0, 3, 4, 5, 4], [0.5, 0.5, 1, 1, 1, 2]),
      p([0, 0, 7, 5, 3, 4], [0.5, 0.5, 2, 0.5, 0.5, 2]),
      p([2, 0, 3, 2, 1, 0], [0.5, 0.5, 1, 1, 1, 3]),
    ],
  },
];

export const SHELVES = [
  { id: 'dawn', songs: ['star', 'lamb', 'boat'] },
  { id: 'day', songs: ['buns', 'bridge', 'farm'] },
  { id: 'sunset', songs: ['frere', 'oldman', 'joy'] },
  { id: 'night', songs: ['bells', 'moon', 'lullaby'] },
];

export const SONG_IDS = SONGS.map((song) => song.id);

export function songById(id) {
  return SONGS.find((song) => song.id === id) || null;
}

export function shelfOf(id) {
  return SHELVES.findIndex((shelf) => shelf.songs.includes(id));
}

export function flattenSong(song) {
  const notes = [];
  const beats = [];
  const phraseStarts = [];
  for (const phrase of song.phrases) {
    phraseStarts.push(notes.length);
    notes.push(...phrase.notes);
    beats.push(...phrase.beats);
  }
  return { id: song.id, bpm: song.bpm, notes, beats, phraseStarts };
}

export function phraseAt(flat, step) {
  const starts = flat.phraseStarts;
  const clamped = Math.max(0, Math.min(step, flat.notes.length - 1));
  let index = 0;
  while (index + 1 < starts.length && starts[index + 1] <= clamped) index += 1;
  const end = index + 1 < starts.length ? starts[index + 1] : flat.notes.length;
  return { index, start: starts[index], end };
}

// Times in seconds from the first note of the range, one entry per note.
export function scheduleRange(flat, from, to, bpm = flat.bpm) {
  const beat = 60 / bpm;
  const out = [];
  let at = 0;
  const end = Math.min(to, flat.notes.length);
  for (let step = Math.max(0, from); step < end; step += 1) {
    const dur = flat.beats[step] * beat;
    out.push({ step, note: flat.notes[step], at, dur });
    at += dur;
  }
  return out;
}

// Dots for the note path: time runs left to right, higher friends sit higher.
export function layoutPhrase(notes, beats, { width, height, pad = 16 }) {
  const total = beats.reduce((sum, beat) => sum + beat, 0) || 1;
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  let at = 0;
  return notes.map((note, index) => {
    const mid = at + beats[index] / 2;
    at += beats[index];
    return {
      x: pad + (mid / total) * innerW,
      y: pad + innerH - (note / 7) * innerH,
      note,
    };
  });
}
