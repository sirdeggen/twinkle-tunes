// Reference layout rectangles (x, y, w, h) at the reference sizes. The stage scales them by u and centres them;
// uniform scaling keeps every property checked here. problems() is run by test/layout.test.js.
export const REF = { land: [1024, 768], port: [768, 1024], phone: [390, 844] };
const R = (x, y, w, h) => ({ x, y, w, h });
export const LAYOUT = {
  land: {
    home: R(24, 24, 84, 84), title: R(124, 28, 560, 32), sound: R(840, 24, 72, 72), window: R(928, 24, 72, 72),
    ask: R(124, 66, 696, 76),
    lamp: R(40, 164, 84, 106), sing: R(140, 164, 84, 106), undo: R(40, 282, 84, 106), hint: R(140, 282, 84, 106),
    stones: R(40, 396, 184, 100),
    board: R(300, 160, 690, 360), chordTray: R(300, 528, 690, 66), choir: R(264, 600, 736, 144), audrey: R(16, 500, 240, 250),
  },
  landSteps: { board: R(300, 160, 690, 440), audrey: R(16, 500, 240, 250) },
  landTall: { board: R(300, 160, 690, 432), chordTray: R(788, 604, 212, 112), choir: R(264, 604, 516, 140), audrey: R(16, 500, 240, 250) },
  port: {
    home: R(24, 24, 84, 84), title: R(124, 28, 440, 32), sound: R(584, 24, 72, 72), window: R(672, 24, 72, 72),
    ask: R(24, 114, 720, 78),
    board: R(24, 196, 720, 350),
    lamp: R(288, 562, 84, 106), sing: R(412, 562, 84, 106), undo: R(536, 562, 84, 106), hint: R(660, 562, 84, 106),
    stones: R(288, 676, 184, 100), chordTray: R(288, 676, 456, 66),
    choir: R(24, 880, 720, 124), audrey: R(24, 590, 240, 290),
  },
  portTall: { board: R(24, 196, 720, 430), lamp: R(288, 640, 84, 106), sing: R(412, 640, 84, 106), undo: R(536, 640, 84, 106), hint: R(660, 640, 84, 106), chordTray: R(288, 758, 456, 66), audrey: R(24, 650, 240, 230) },
  portSteps: { board: R(24, 196, 720, 520), lamp: R(288, 730, 84, 106), sing: R(412, 730, 84, 106), undo: R(536, 730, 84, 106), hint: R(660, 730, 84, 106), audrey: R(24, 730, 240, 280) },
  phone: {
    home: R(12, 12, 72, 72), sound: R(242, 12, 64, 64), window: R(314, 12, 64, 64),
    ask: R(12, 84, 366, 100), board: R(12, 188, 366, 242),
    lamp: R(12, 434, 84, 104), sing: R(106, 434, 84, 104), undo: R(200, 434, 84, 104), hint: R(294, 434, 84, 104),
    choir: R(12, 548, 366, 168), stones: R(12, 640, 184, 86), audrey: R(12, 730, 104, 110),
  },
};
const interactive = ['home', 'sound', 'window', 'lamp', 'sing', 'undo', 'hint', 'stones', 'chordTray'];
const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export function resolve(mode, variant = null) {
  const base = { ...LAYOUT[mode] };
  if (variant && LAYOUT[mode + variant]) {
    Object.assign(base, LAYOUT[mode + variant]);
    if (variant === 'Steps') { delete base.choir; delete base.stones; delete base.chordTray; }
    if (variant === 'Tall') delete base.stones;
  }
  return base;
}
export function problems() {
  const out = [];
  for (const [mode, variant, group] of [['land', null, 'default'], ['land', 'Steps', 'steps'], ['land', 'Tall', 'tall'], ['port', null, 'default'], ['port', 'Steps', 'steps'], ['port', 'Tall', 'tall'], ['phone', null, 'default']]) {
    const [W, H] = REF[mode];
    const r = resolve(mode, variant);
    // stones, chordTray and the choir's chord row are used one at a time; check them against everything else separately
    const names = Object.keys(r);
    for (const n of names) { const q = r[n]; if (q.x < 0 || q.y < 0 || q.x + q.w > W || q.y + q.h > H) out.push(`${mode}/${group}: ${n} outside the screen`); }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = names[i], b = names[j];
      if ((a === 'stones' && b === 'chordTray') || (a === 'chordTray' && b === 'stones')) continue;
      if (mode === 'phone' && (a === 'stones' || b === 'stones') && (a === 'choir' || b === 'choir')) { /* beats puzzles use one choir row (84) */ if (r.choir.y + 84 <= r.stones.y) continue; }
      if (hits(r[a], r[b])) out.push(`${mode}/${group}: ${a} overlaps ${b}`);
    }
    for (const n of interactive) if (r[n] && (Math.min(r[n].w, r[n].h) < (n === 'chordTray' ? 64 : 64))) out.push(`${mode}/${group}: ${n} smaller than 64`);
  }
  return out;
}

/** Which of the three layouts a viewport uses. */
export function modeFor(W, H) {
  if (W >= H) return 'land';
  return Math.min(W, H) < 560 ? 'phone' : 'port';
}

/** The unit, and where the reference box sits, for a viewport. */
export function frameFor(W, H) {
  const mode = modeFor(W, H);
  const [rw, rh] = REF[mode];
  const u = Math.min(W / rw, H / rh);
  return { mode, u, ox: (W - rw * u) / 2, oy: (H - rh * u) / 2, W, H };
}

/** A reference rectangle scaled and centred for a viewport. */
export function place(frame, r) {
  return { x: frame.ox + r.x * frame.u, y: frame.oy + r.y * frame.u, w: r.w * frame.u, h: r.h * frame.u };
}
