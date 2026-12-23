// The six places of the chapel and the friends who call in them (docs/DESIGN.md 2.2 and 5.4).
export const CHAPTERS = [
  { n: 1, id: 'porch', title: 'The Porch', puzzles: ['p01', 'p02', 'p03'], pair: null, big: 'scale', place: 'porch' },
  { n: 2, id: 'tower', title: 'The Bell Tower', puzzles: ['p04', 'p05', 'p06'], pair: { loud: 'hare', soft: 'wren' }, place: 'tower' },
  { n: 3, id: 'garden', title: 'The Cloister Garden', puzzles: ['p07', 'p08', 'p09'], pair: { loud: 'fox', soft: 'hedgehog' }, place: 'garden' },
  { n: 4, id: 'loft', title: 'The Organ Loft', puzzles: ['p10', 'p11', 'p12'], pair: { loud: 'owl', soft: 'robin' }, place: 'loft' },
  { n: 5, id: 'crypt', title: 'The Crypt of Echoes', puzzles: ['p13', 'p14', 'p15'], pair: { loud: 'badger', soft: 'bat' }, place: 'crypt' },
  { n: 6, id: 'nave', title: 'The Great Nave', puzzles: ['p16', 'p17', 'p18'], pair: null, place: 'nave' },
];
export const chapterOf = (n) => CHAPTERS.find((c) => c.n === n) || CHAPTERS[0];
export const chapterOfPuzzle = (id) => CHAPTERS.find((c) => c.puzzles.includes(id)) || null;

/** The short song each friend sings when it is visited at the end of a chapter (5.4). Last note two beats. */
export const MEND = {
  hare: [2, 2, 4, 2], wren: [6, 7, 6, 4], fox: [3, 5, 3, 0], hedgehog: [1, 0, 1, 2],
  owl: [4, 4, 2, 4], robin: [5, 4, 5, 7], badger: [0, 2, 0, 4], bat: [7, 6, 7, 5],
};
export const MEND_BPM = 84;

/** Room settings per chapter (section 7). */
export const ROOMS = {
  1: { feedback: 0.74, wet: 0.46 }, 2: { feedback: 0.64, wet: 0.34 }, 3: { feedback: 0.6, wet: 0.3 },
  4: { feedback: 0.74, wet: 0.46 }, 5: { feedback: 0.8, wet: 0.55 }, 6: { feedback: 0.74, wet: 0.46 },
};
