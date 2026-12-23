// The six places of the chapel. Each painter takes the app (for its frame) and returns { svg, light, floorY }.
import * as porch from './porch.js';

export const PLACES = { porch };

/** Paint a place. Places that are not built yet fall back to the porch. */
export function paintPlace(name, app, opts) {
  return (PLACES[name] || porch).paint(app, opts);
}
