const STEPS = [0, 2, 4, 5, 7, 9, 11];

// Pitch classes (degrees mod 7 in C) for the few chords the songs need.
export const CHORDS = {
  I: [0, 2, 4],
  ii: [1, 3, 5],
  IV: [3, 5, 0],
  V: [4, 6, 1],
  vi: [5, 0, 2],
};

const HOME_CHORD = ['I', 'V', 'I', 'IV', 'I', 'IV', 'V'];

export const NUDGE_WRONG = 2;
export const NUDGE_IDLE_MS = 5000;

const mod7 = (degree) => ((degree % 7) + 7) % 7;

// Degree 0 is C4 and 7 is C5. Negative degrees reach down below the keys.
export function degreeFreq(degree) {
  const octave = Math.floor(degree / 7);
  return 261.63 * 2 ** ((12 * octave + STEPS[mod7(degree)]) / 12);
}

// Two soft chord tones just under the last note of a phrase.
export function chordUnder(note, chord) {
  const tones = CHORDS[chord] || CHORDS[HOME_CHORD[mod7(note)]];
  const own = mod7(note);
  const out = [];
  for (let degree = note - 1; out.length < 2 && degree > note - 14; degree -= 1) {
    const pc = mod7(degree);
    if (pc !== own && tones.includes(pc)) out.push(degree);
  }
  return out;
}

export function shouldNudge({ wrongStreak = 0, idleMs = 0 }) {
  return wrongStreak >= NUDGE_WRONG || idleMs >= NUDGE_IDLE_MS;
}

// Duet: phrases take turns between the pink and the purple player.
export function phraseOwner(index, duet) {
  if (!duet) return null;
  return index % 2 === 0 ? 'pink' : 'purple';
}
