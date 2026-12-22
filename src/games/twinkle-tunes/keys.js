// Which wooden key a finger meant. A near miss still counts.
import { SLOP, hits } from '../../kit/touch.js';

/**
 * `rects` are { left, top, right, bottom }. Returns the key index, or -1.
 * Overlapping slop picks the key whose center is closer.
 */
export function pickNote(rects, x, y, slop = SLOP) {
  if (!rects || !Number.isFinite(x) || !Number.isFinite(y)) return -1;
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < rects.length; i += 1) {
    const rect = rects[i];
    if (!hits(rect, x, y, slop)) continue;
    const cx = (rect.left + rect.right) / 2;
    const cy = (rect.top + rect.bottom) / 2;
    const dist = (x - cx) ** 2 + (y - cy) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}
