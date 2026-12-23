import './style.css';
import { createApp } from './app.js';
import { installHook } from './dev/hook.js';
import * as title from './scenes/title.js';
import * as story from './scenes/story.js';
import * as wake from './scenes/wake.js';
import * as opening from './scenes/opening.js';
import * as puzzle from './scenes/puzzle.js';
import * as rest from './scenes/rest.js';
import * as windowScene from './scenes/window.js';
import * as free from './scenes/free.js';
import * as ending from './scenes/ending.js';

const SCENES = {
  title: (app, a) => title.enter(app, a),
  story: (app, a) => story.enter(app, a),
  wake: (app, a) => wake.enter(app, a),
  opening: (app, a) => opening.enter(app, a),
  puzzle: (app, a) => puzzle.enter(app, a),
  rest: (app, a) => rest.enter(app, a),
  window: (app, a) => windowScene.enter(app, a),
  free: (app, a) => free.enter(app, a),
  ending: (app, a) => ending.enter(app, a),
};

/** Mount the game. Returns a function that unmounts it. */
export function mount(root, { audio, onHome } = {}) {
  const app = createApp(root, { audio, onHome, scenes: SCENES });
  const unhook = installHook(app);
  const q = new URLSearchParams(location.search);
  const dev = import.meta.env?.DEV && q.get('go');
  if (dev) {
    const patch = {}; if (q.get('chapter')) patch.chapter = Number(q.get('chapter'));
    app.commit({ started: true, ...patch });
    app.go(dev, { id: q.get('id') || undefined, page: Number(q.get('page') || 0), chapter: Number(q.get('chapter') || 1), from: 'title', intro: null }, { wipe: false });
  } else app.go('title', {}, { wipe: false });
  return () => { unhook(); app.destroy(); };
}
