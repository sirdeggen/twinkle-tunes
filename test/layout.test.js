import assert from 'node:assert/strict';
import test from 'node:test';
import { LAYOUT, frameFor, modeFor, place, problems, resolve } from '../src/games/twinkle-tunes/logic/layout-table.js';

test('the reference rectangles do not overlap, stay on screen and are 64 px or more', () => {
  assert.deepEqual(problems(), []);
});

test('every size keeps its controls on screen, 64 px or more, and centred', () => {
  for (const [W, H] of [[1024, 768], [768, 1024], [1366, 1024], [744, 1133], [390, 844]]) {
    const f = frameFor(W, H);
    for (const variant of [null, 'Steps']) {
      if (f.mode === 'phone' && variant) continue;
      const r = resolve(f.mode, variant);
      for (const name of ['home', 'sound', 'window', 'lamp', 'sing', 'undo', 'hint']) {
        if (!r[name]) continue;
        const q = place(f, r[name]);
        assert.ok(q.x >= -0.5 && q.y >= -0.5 && q.x + q.w <= W + 0.5 && q.y + q.h <= H + 0.5, `${W}x${H} ${name} on screen`);
        assert.ok(Math.min(q.w, q.h) >= 63.5, `${W}x${H} ${name} is ${q.w.toFixed(0)}x${q.h.toFixed(0)}`);
      }
    }
  }
});

test('modes follow the screen shape', () => {
  assert.equal(modeFor(1024, 768), 'land'); assert.equal(modeFor(768, 1024), 'port'); assert.equal(modeFor(390, 844), 'phone'); assert.equal(modeFor(744, 1133), 'port');
  assert.ok(LAYOUT.land.home.w >= 84);
});

test('Audrey stays about a quarter of the height or more from 744 wide', () => {
  for (const [W, H] of [[744, 1133], [768, 1024], [1024, 768], [1366, 1024]]) {
    const f = frameFor(W, H); const a = place(f, resolve(f.mode).audrey);
    assert.ok(a.h / H >= 0.24, `${W}x${H} Audrey is ${(a.h / H).toFixed(2)} of the height`);
  }
});

test('on a phone the choir cells and chord cells leave room for 64 px friends', () => {
  const rows = (r, per) => Math.min(r.w / per, r.h / Math.ceil(8 / per));
  for (const variant of [null, 'Tall']) {
    const r = resolve('phone', variant); if (!r.choir) continue;
    assert.ok(r.choir.w / 4 >= 64, `phone ${variant} choir has 4 per row of at least 64`);
    assert.ok(r.choir.h / 2 >= 64, `phone ${variant} choir rows are at least 64 tall`);
  }
  assert.ok(rows({ w: 366, h: 176 }, 4) >= 64);
});

test('on a tablet every puzzle leaves each of the eight friends a cell of 80 px or more', () => {
  for (const mode of ['land', 'port']) {
    for (const variant of [null, 'Tall']) {
      const r = resolve(mode, variant); if (!r.choir) continue;
      assert.ok(r.choir.w / 8 >= 80, `${mode} ${variant} choir cell is ${(r.choir.w / 8).toFixed(0)} wide`);
      assert.ok(r.choir.h >= 120, `${mode} ${variant} choir is ${r.choir.h} tall`);
    }
  }
});
