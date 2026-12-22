export const STORAGE_KEY = 'sparkle-games:twinkle-tunes';

export function defaultProgress(voiceIds = ['bell']) {
  return { v: 1, voice: voiceIds[0] || 'bell', shelf: 0, done: [], echoTier: 0 };
}

function clampInt(value, min, max, fallback) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (!Number.isInteger(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

// echoTier counts finished echo tiers, so it runs from 0 up to tierCount.
export function sanitizeProgress(raw, { songIds, voiceIds, shelfCount, tierCount }) {
  const out = defaultProgress(voiceIds);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  if (typeof raw.voice === 'string' && voiceIds.includes(raw.voice)) out.voice = raw.voice;
  out.shelf = clampInt(raw.shelf, 0, Math.max(0, shelfCount - 1), 0);
  out.echoTier = clampInt(raw.echoTier, 0, tierCount, 0);
  if (Array.isArray(raw.done)) {
    const known = new Set(songIds);
    const seen = new Set();
    for (const id of raw.done) {
      if (typeof id !== 'string' || !known.has(id) || seen.has(id)) continue;
      seen.add(id);
      out.done.push(id);
    }
  }
  if (raw.duet === true) out.duet = true;
  return out;
}

export function markDone(progress, id) {
  if (progress.done.includes(id)) return progress;
  return { ...progress, done: [...progress.done, id] };
}

// The next song not yet finished in shelf order, looking after `after` first
// and wrapping around, or null once every song is done.
export function nextSuggested(done, shelves, after = null) {
  const order = shelves.flatMap((shelf) => shelf.songs);
  const finished = new Set(done);
  const start = order.indexOf(after) + 1;
  for (let i = 0; i < order.length; i += 1) {
    const id = order[(start + i) % order.length];
    if (!finished.has(id)) return id;
  }
  return null;
}

export function loadProgress(storage, options) {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    return sanitizeProgress(text ? JSON.parse(text) : null, options);
  } catch {
    return defaultProgress(options.voiceIds);
  }
}

export function saveProgress(storage, progress) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
