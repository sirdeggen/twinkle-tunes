import './style.css';
import { createApp } from './app.js';
import * as puzzle from './scenes/puzzle.js';

const SCENES = {
  puzzle: (app, args) => puzzle.enter(app, args),
  rest: (app) => puzzle.enter(app, { id: 'p01' }),
};

/** Mount the game. Returns a function that unmounts it. */
export function mount(root, { audio, onHome } = {}) {
  const app = createApp(root, { audio, onHome, scenes: SCENES });
  const q = new URLSearchParams(location.search);
  app.go('puzzle', { id: q.get('id') || 'p01' }, { wipe: false });
  return () => app.destroy();
}
