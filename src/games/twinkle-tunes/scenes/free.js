// Free play (built out in full later in the build).
import { enter as windowScene } from './window.js';
export function enter(app, args) { return windowScene(app, { from: args?.from || 'title' }); }
