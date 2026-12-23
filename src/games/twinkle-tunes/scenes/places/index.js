// The six places of the chapel. Each painter takes the app (for its frame) and returns { svg, light, floorY }.
import * as porch from './porch.js';
import * as tower from './tower.js';
import * as garden from './garden.js';
import * as loft from './loft.js';
import * as crypt from './crypt.js';
import * as nave from './nave.js';

export const PLACES = { porch, tower, garden, loft, crypt, nave };

export function paintPlace(name, app, opts) {
  return (PLACES[name] || porch).paint(app, opts);
}
