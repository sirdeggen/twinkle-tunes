// The hint ladder and the quiet wiggle. Pure: the scene passes a clock and acts on what these return.
// Nothing here is a penalty and nothing is shown to her as a count.

export const RUNGS = 3;
export const IDLE_FIRST_MS = 25000;
export const IDLE_SECOND_MS = 60000;
export const MAX_WIGGLES = 2;

export function createLadder() {
  return { rung: 0 };
}

/** One press of Hint: the rung rises 1, 2, 3 and stays on 3 (each press then places one more). */
export function nextRung(ladder) {
  ladder.rung = Math.min(RUNGS, ladder.rung + 1);
  return ladder.rung;
}

/** She placed something herself: the ladder starts again. */
export function resetLadder(ladder) {
  ladder.rung = 0;
}

/**
 * The idle schedule. `touch(now)` on any input, `finger(down)` while a finger is down,
 * `due(now)` is true when Pip should wiggle (never a third time, never with a finger down).
 */
export function createIdle(now = 0) {
  let last = now; let wiggles = 0; let down = false;
  return {
    touch(t) { last = t; },
    finger(isDown) { down = isDown; },
    due(t) {
      if (down || wiggles >= MAX_WIGGLES) return false;
      const need = wiggles === 0 ? IDLE_FIRST_MS : IDLE_SECOND_MS;
      if (t - last >= need) { wiggles += 1; last = t; return true; }
      return false;
    },
    count: () => wiggles,
  };
}
