import { meta } from './twinkle-tunes/meta.js';

export const games = [
  { ...meta, load: () => import('./twinkle-tunes/game.js') },
];
