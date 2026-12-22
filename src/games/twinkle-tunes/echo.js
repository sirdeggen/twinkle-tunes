// Echo: the singing star sings a short pattern and the players sing it back.
// Six tiers of four echoes (24 levels), then the last tier keeps going.
// hint 'always' lights every next friend, 'first' lights only the first one,
// 'miss' lights a friend only after an off tap or a long pause.

export const ECHOES_PER_ROUND = 4;

export const ECHO_TIERS = [
  { pool: [0, 2, 4], lens: [2, 2, 2, 2], gap: 0.62, hint: 'always' },
  { pool: [0, 2, 4], lens: [2, 3, 3, 3], gap: 0.6, hint: 'first' },
  { pool: [0, 1, 2, 3, 4], lens: [3, 3, 3, 3], gap: 0.58, hint: 'miss' },
  { pool: [0, 1, 2, 3, 4], lens: [3, 4, 4, 4], gap: 0.56, hint: 'miss' },
  { pool: [0, 1, 2, 3, 4, 5, 6, 7], lens: [4, 4, 5, 5], gap: 0.53, hint: 'miss' },
  { pool: [0, 1, 2, 3, 4, 5, 6, 7], lens: [5, 6, 5, 6], gap: 0.5, hint: 'miss' },
];

export const ECHO_LEVELS = ECHO_TIERS.length * ECHOES_PER_ROUND;

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clampTier(tier) {
  const value = Number.isInteger(tier) ? tier : 0;
  return Math.max(0, Math.min(ECHO_TIERS.length - 1, value));
}

export function echoLength(tier, count) {
  const lens = ECHO_TIERS[clampTier(tier)].lens;
  return lens[((count % lens.length) + lens.length) % lens.length];
}

function draw(tier, count, rand) {
  const { pool } = ECHO_TIERS[tier];
  const len = echoLength(tier, count);
  let index = Math.floor(rand() * pool.length);
  const out = [pool[index]];
  let repeated = false;
  while (out.length < len) {
    const moves = [];
    for (let delta = -2; delta <= 2; delta += 1) {
      const next = index + delta;
      if (next < 0 || next >= pool.length) continue;
      if (delta === 0 && repeated) continue;
      moves.push(delta);
    }
    const delta = moves[Math.floor(rand() * moves.length)];
    repeated = delta === 0;
    index += delta;
    out.push(pool[index]);
  }
  return out;
}

// Neighbouring friends only (up to two steps along the pool), at most one
// repeat in a row, never one note alone, and never the same as last time.
export function makePattern(tier, count, rand, previous = null) {
  const safeTier = clampTier(tier);
  const fresh = (pattern) => {
    const single = pattern.every((note) => note === pattern[0]);
    const same = Boolean(previous) && previous.length === pattern.length
      && previous.every((note, i) => note === pattern[i]);
    return !single && !same;
  };
  let pattern = draw(safeTier, count, rand);
  for (let tries = 0; tries < 24 && !fresh(pattern); tries += 1) {
    pattern = draw(safeTier, count, rand);
  }
  if (fresh(pattern)) return pattern;
  // A stuck rng: keep the start and choose a last note that still follows
  // every rule. One of the up to five neighbours always does.
  const { pool } = ECHO_TIERS[safeTier];
  const n = pattern.length;
  const from = pool.indexOf(pattern[n - 2]);
  const options = [];
  for (let delta = -2; delta <= 2; delta += 1) {
    const index = from + delta;
    if (index < 0 || index >= pool.length) continue;
    if (delta === 0 && n > 2 && pattern[n - 3] === pattern[n - 2]) continue;
    const next = [...pattern.slice(0, -1), pool[index]];
    if (fresh(next)) options.push(next);
  }
  return options[Math.floor(rand() * options.length)] ?? pattern;
}

export function echoStep(pattern, pos, played) {
  if (!Number.isInteger(pos) || pos < 0 || pos >= pattern.length) {
    return { pos, done: pos >= pattern.length, advanced: false, hint: -1 };
  }
  if (played !== pattern[pos]) {
    return { pos, done: false, advanced: false, hint: pattern[pos] };
  }
  const next = pos + 1;
  const done = next >= pattern.length;
  return { pos: next, done, advanced: true, hint: done ? -1 : pattern[next] };
}

export function afterEcho({ tier, count }) {
  const safeTier = clampTier(tier);
  const next = (Number.isInteger(count) && count >= 0 ? count : 0) + 1;
  if (next < ECHOES_PER_ROUND) return { tier: safeTier, count: next, roundDone: false };
  return {
    tier: Math.min(ECHO_TIERS.length - 1, safeTier + 1),
    count: 0,
    roundDone: true,
  };
}

export function echoLevel(tier, count) {
  return clampTier(tier) * ECHOES_PER_ROUND + Math.max(0, Math.min(ECHOES_PER_ROUND - 1, count)) + 1;
}
