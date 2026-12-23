// The staff: where each friend sits. Degree d is row d (rows are one step apart); the five lead lines are the
// even rows 2 to 10. Do (0) has a ledger stub, Re (1) hangs under the bottom line. Heads never go above degree 7.
export const LINES = [2, 4, 6, 8, 10];
export const staffPos = (d) => d;
export const isOnLine = (d) => d % 2 === 0;
export const needsLedger = (d) => d === 0;
export const ROW_STEP = 18;

/** y for a degree, given the y of degree 0 and the row step. */
export const rowY = (d, baseY, step = ROW_STEP) => baseY - d * step;

/** The other kind of place a note sits: 'line' or 'space'. */
export const placeName = (d) => (isOnLine(d) ? 'line' : 'space');

/** The parchment behind the staff: from above the top line to below Do, whose head sits two steps under the bottom line. */
export function parchment({ baseY, step, u = 1, fh = Infinity }) {
  const top = rowY(10, baseY, step) - 22 * u;
  const bottom = Math.min(fh - 3, baseY + 30 * u);
  return { top, bottom, height: bottom - top };
}
