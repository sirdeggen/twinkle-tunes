// The eight singers: one note of the C major scale each (section 2.1 of docs/DESIGN.md).
export const CREATURES = [
  { id: 'badger', name: 'Badger', degree: 0, solfege: 'Do', letter: 'C', glass: 'ruby', hex: '#C8203A', pips: 1 },
  { id: 'hedgehog', name: 'Hedgehog', degree: 1, solfege: 'Re', letter: 'D', glass: 'amber', hex: '#E8891A', pips: 2 },
  { id: 'hare', name: 'Hare', degree: 2, solfege: 'Mi', letter: 'E', glass: 'topaz', hex: '#F2C21E', pips: 3 },
  { id: 'fox', name: 'Fox', degree: 3, solfege: 'Fa', letter: 'F', glass: 'emerald', hex: '#1E9A5A', pips: 4 },
  { id: 'owl', name: 'Owl', degree: 4, solfege: 'Sol', letter: 'G', glass: 'cobalt', hex: '#2457C9', pips: 5 },
  { id: 'robin', name: 'Robin', degree: 5, solfege: 'La', letter: 'A', glass: 'violet', hex: '#7B3FC4', pips: 6 },
  { id: 'wren', name: 'Wren', degree: 6, solfege: 'Ti', letter: 'B', glass: 'rose', hex: '#C23A8E', pips: 7 },
  { id: 'bat', name: 'Bat', degree: 7, solfege: 'Do', letter: 'C', glass: 'moon', hex: '#EDE6D0', pips: 8 },
];

export const creatureById = (id) => CREATURES.find((c) => c.id === id) || null;
export const creatureOf = (degree) => CREATURES[degree] || CREATURES[0];

/** Light and dark tones of each glass (section 6.1). */
export const TONES = {
  ruby: ['#FF7A7A', '#C8203A', '#6E0A22'], amber: ['#FFD27A', '#E8891A', '#8A4208'], topaz: ['#FFF09A', '#F2C21E', '#8C6A06'],
  emerald: ['#7BE8A8', '#1E9A5A', '#0A4A2C'], cobalt: ['#7AA8FF', '#2457C9', '#0E2468'], violet: ['#C9A0FF', '#7B3FC4', '#341068'],
  rose: ['#FF9AD0', '#C23A8E', '#5E0F42'], moon: ['#FFFFFF', '#EDE6D0', '#8E8670'],
};
