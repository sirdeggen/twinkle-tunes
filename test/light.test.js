import assert from 'node:assert/strict';
import test from 'node:test';

// The light canvas must never throw, whatever the clock says: under reduced motion it is drawn with now = 0.
test('drawing the light with a fresh flash and now = 0 does not throw or use a negative radius', async () => {
  const grad = () => ({ addColorStop() {} });
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'createRadialGradient') return (x0, y0, r0, x1, y1, r1) => { assert.ok(r0 >= 0 && r1 >= 0, `radius ${r0} ${r1}`); return grad(); };
      if (k === 'createLinearGradient') return grad;
      return t[k] ?? (() => {});
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  const canvas = { style: {}, setAttribute() {}, getContext: () => ctx, remove() {}, width: 0, height: 0 };
  globalThis.document = { createElement: () => canvas, addEventListener() {}, removeEventListener() {}, hidden: false };
  globalThis.matchMedia = () => ({ matches: true });
  const { createLight } = await import('../src/games/twinkle-tunes/view/light.js');
  const host = { appendChild() {} };
  const light = createLight(host);
  light.set({ windows: [{ rect: { x: 10, y: 10, w: 100, h: 100 }, panes: [{ poly: [[0, 0], [1, 0], [1, 1]], color: '#fff' }] }], floor: { x: 0, y: 100, w: 200, h: 100 }, rays: [] });
  light.resize(400, 300);
  light.flash('#f00', 50, 50);
  assert.doesNotThrow(() => { light.resize(420, 300); light.setPanes(0, [{ poly: [[0, 0], [1, 1], [0, 1]], color: '#0f0' }]); });
  light.destroy();
});
