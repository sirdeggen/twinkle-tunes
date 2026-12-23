// The ending (built out in full later in the build): placeholder until then returns to the window.
import { enter as windowScene } from './window.js';
export function enter(app) { return windowScene(app, { from: 'title' }); }
