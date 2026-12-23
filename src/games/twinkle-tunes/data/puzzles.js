// Twinkle Tunes puzzle data. Degrees: 0=Do(C4) 1=Re 2=Mi 3=Fa 4=Sol 5=La 6=Ti 7=Do'(C5).
export const CHORDS = { I: [0, 2, 4], IV: [3, 5, 0], V: [4, 6, 1] };

export const PHRASES = {
  jingle: [
    [2, 2, 2, 2, 2, 2],
    [2, 4, 0, 1, 2],
    [3, 3, 3, 3, 3, 2, 2, 2, 2],
    [2, 1, 1, 2, 1, 4],
    [2, 2, 2, 2, 2, 2],
    [2, 4, 0, 1, 2],
    [3, 3, 3, 3, 3, 2, 2, 2, 2],
    [4, 4, 3, 1, 0],
  ],
  odeA: [2, 2, 3, 4, 4, 3, 2, 1],
  odeD: [0, 0, 1, 2, 1, 0, 0],
};

export const PUZZLES = [
  // ---- Chapter 1: The Porch -------------------------------------------------
  { id: 'p01', chapter: 1, n: 1, kind: 'sort', diff: 1, idea: 'high and low',
    tray: [0, 2, 4], start: [4, 0, 2], dir: 'up', feedback: 'slot',
    solution: [0, 2, 4] },
  { id: 'p02', chapter: 1, n: 2, kind: 'rule', diff: 2, idea: 'a staircase goes up or down',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 4, rules: [{ t: 'monotone' }], feedback: 'whole',
    solution: { notes: [1, 3, 4, 6] }, solution2: { notes: [7, 5, 2, 0] } },
  { id: 'p03', chapter: 1, n: 3, kind: 'sort', diff: 3, idea: 'eight notes make a scale',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], start: [3, 7, 1, 5, 0, 6, 2, 4], dir: 'up', feedback: 'slot',
    solution: [0, 1, 2, 3, 4, 5, 6, 7] },
  // ---- Chapter 2: The Bell Tower -------------------------------------------
  { id: 'p04', chapter: 2, n: 1, kind: 'echo', diff: 3, idea: 'echo: listen, then answer',
    tray: [0, 2, 4], target: [4, 2, 4, 2], ghost: false, feedback: 'whole',
    solution: { notes: [4, 2, 4, 2] } },
  { id: 'p05', chapter: 2, n: 2, kind: 'echo', diff: 4, idea: 'melody has a shape: steps and skips',
    tray: [0, 1, 2], target: [2, 1, 0, 1, 2, 2, 2], ghost: true, feedback: 'slot',
    solution: { notes: [2, 1, 0, 1, 2, 2, 2] } },
  { id: 'p06', chapter: 2, n: 3, kind: 'echo', diff: 5, idea: 'a whole phrase by ear',
    tray: [1, 2, 3, 4], target: [2, 2, 3, 4, 4, 3, 2, 1], ghost: false, feedback: 'whole',
    solution: { notes: [2, 2, 3, 4, 4, 3, 2, 1] } },
  // ---- Chapter 3: The Cloister Garden --------------------------------------
  { id: 'p07', chapter: 3, n: 1, kind: 'echo', diff: 4, idea: 'long and short',
    tray: [0, 4], target: [0, 0, 4], targetLens: [1, 1, 2], ghost: false, beats: 4, feedback: 'slot',
    solution: { notes: [0, 0, 4], lens: [1, 1, 2] } },
  { id: 'p08', chapter: 3, n: 2, kind: 'echo', diff: 5, idea: 'a known tune, long and short',
    tray: [0, 3, 4, 5], target: [0, 0, 4, 4, 5, 5, 4], targetLens: [1, 1, 1, 1, 1, 1, 2], ghost: false, beats: 8, feedback: 'whole',
    solution: { notes: [0, 0, 4, 4, 5, 5, 4], lens: [1, 1, 1, 1, 1, 1, 2] } },
  { id: 'p09', chapter: 3, n: 3, kind: 'rule', diff: 6, idea: 'fill a bar of eight beats your own way',
    tray: [0, 1, 2, 3, 4, 5], beats: 8, rules: [
      { t: 'fillBeats' }, { t: 'starts', in: [0] }, { t: 'ends', in: [0] }, { t: 'noRepeat' },
      { t: 'needLong', min: 1 }, { t: 'needShort', min: 2 },
    ], feedback: 'whole',
    solution: { notes: [0, 2, 4, 3, 5, 4, 0], lens: [1, 1, 1, 1, 2, 1, 1] } },
  // ---- Chapter 4: The Organ Loft -------------------------------------------
  { id: 'p10', chapter: 4, n: 1, kind: 'read', diff: 6, idea: 'lines and spaces: the staff',
    tray: [1, 2, 3, 4, 5, 6], target: [2, 4, 6], feedback: 'slot',
    solution: { notes: [2, 4, 6] } },
  { id: 'p11', chapter: 4, n: 2, kind: 'write', diff: 7, idea: 'write what you hear',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], target: [0, 1, 2, 1, 0], feedback: 'whole',
    solution: { notes: [0, 1, 2, 1, 0] } },
  { id: 'p12', chapter: 4, n: 3, kind: 'read', diff: 7, idea: 'read a whole tune you have never heard',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], target: [0, 2, 4, 7, 6, 4, 2, 0], feedback: 'whole',
    solution: { notes: [0, 2, 4, 7, 6, 4, 2, 0] } },
  // ---- Chapter 5: The Crypt of Echoes --------------------------------------
  { id: 'p13', chapter: 5, n: 1, kind: 'order', diff: 7, idea: 'phrases: the tune in pieces',
    shards: PHRASES.jingle, start: [5, 2, 7, 0, 3, 6, 1, 4], feedback: 'whole',
    solution: { order: [0, 1, 2, 3, 4, 5, 6, 7] } },
  { id: 'p14', chapter: 5, n: 2, kind: 'rule', diff: 8, idea: 'question and answer',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 8, rules: [
      { t: 'starts', in: [0] }, { t: 'at', i: 3, in: [1, 4, 6] }, { t: 'at', i: 7, in: [0, 7] },
      { t: 'same', i: 4, j: 0 }, { t: 'maxLeap', k: 2, phraseLen: 4 }, { t: 'distinctMin', min: 3 },
    ], feedback: 'whole',
    solution: { notes: [0, 1, 2, 4, 0, 2, 1, 0] } },
  { id: 'p15', chapter: 5, n: 3, kind: 'clue', diff: 8, idea: 'deduce the order from clues',
    tray: [0, 2, 4, 5], slots: 4, rules: [
      { t: 'before', a: 2, b: 4 }, { t: 'adjacent', a: 4, b: 5 }, { t: 'notAt', a: 5, i: 3 },
      { t: 'firstLowerThanLast' }, { t: 'notAt', a: 0, i: 0 },
    ], feedback: 'whole',
    solution: { notes: [2, 0, 5, 4] } },
  // ---- Chapter 6: The Great Nave -------------------------------------------
  { id: 'p16', chapter: 6, n: 1, kind: 'chord', diff: 6, idea: 'a chord: skip, skip',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 3, rules: [{ t: 'stacked', gap: 2 }], feedback: 'whole',
    solution: { notes: [0, 2, 4] } },
  { id: 'p17', chapter: 6, n: 2, kind: 'harmonise', diff: 9, idea: 'choose the chord that holds the melody',
    melody: [...PHRASES.odeA, ...PHRASES.odeD], chordCount: 8, choices: ['I', 'IV', 'V'],
    rules: [{ t: 'strongInChord' }, { t: 'lastChord', is: 'I' }, { t: 'usesChord', is: 'IV', min: 1 }], feedback: 'whole',
    solution: { chords: ['I', 'IV', 'I', 'I', 'I', 'V', 'V', 'I'] } },
  { id: 'p18', chapter: 6, n: 3, kind: 'great', diff: 10, idea: 'compose the Great Song',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 8, chordCount: 4, choices: ['I', 'IV', 'V'], rules: [
      { t: 'starts', in: [0] }, { t: 'at', i: 3, in: [1, 4, 6] }, { t: 'at', i: 7, in: [0, 7] },
      { t: 'same', i: 4, j: 0 }, { t: 'maxLeap', k: 3, phraseLen: 4 }, { t: 'noRepeat' },
      { t: 'distinctMin', min: 4 }, { t: 'strongInChord' },
      { t: 'chordIs', i: 1, is: 'V' }, { t: 'chordIs', i: 3, is: 'I' },
    ], feedback: 'whole',
    solution: { notes: [0, 2, 4, 6, 0, 1, 2, 0], chords: ['I', 'V', 'I', 'I'] } },
];

// ---- checks (the reference implementation: src logic/check.js must agree) ----
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
