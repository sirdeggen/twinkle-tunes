// The play script for the acceptance gate: it plays with real pointer input (taps and drags) and uses
// window.__sparkleTest only to learn where to press. See docs/DESIGN.md, section 9.4.
const FP = `(() => { const s = window.__sparkleTest.state(); return JSON.stringify([s.screen, s.puzzle, s.chapter, s.filled, s.solved, s.sel, s.mode, s.page, (s.awake || []).length, s.intro]); })()`;

export async function play({ page, shot, reload, assert, tap, drag }) {
  const state = () => page.evaluate(() => window.__sparkleTest.state());
  const rect = (t) => page.evaluate((x) => window.__sparkleTest.rect(x), t);
  const settle = (ms = 250) => page.waitForTimeout(ms);
  const tapRect = async (t, label) => { const r = await rect(t); assert(r, `no rect for ${label || JSON.stringify(t)}`); await tap(r.cx, r.cy); };
  await page.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 });
  assert((await state()).screen === 'title', 'the game starts on the title');

  // one real input from next(), repeated until the state changes (a tap that comes too early is just repeated)
  async function act(label) {
    for (let tries = 0; tries < 14; tries++) {
      const before = await page.evaluate(FP);
      const a = await page.evaluate(() => window.__sparkleTest.next());
      if (!a) { await settle(200); if ((await page.evaluate(FP)) !== before) return true; continue; }
      if (a.type === 'tap') await tap(a.at.x, a.at.y); else await drag(a.from.x, a.from.y, a.to.x, a.to.y);
      try { await page.waitForFunction((b) => { const s = window.__sparkleTest.state(); return JSON.stringify([s.screen, s.puzzle, s.chapter, s.filled, s.solved, s.sel, s.mode, s.page, (s.awake || []).length, s.intro]) !== b; }, before, { timeout: 1500 }); return true; } catch { /* press again */ }
    }
    throw new Error(`stuck: ${label} ${JSON.stringify(await state().then((s) => ({ screen: s.screen, puzzle: s.puzzle, filled: s.filled })))}`);
  }
  const untilScreen = async (name, label, limit = 12000) => { await page.waitForFunction((n) => window.__sparkleTest.state().screen === n, name, { timeout: limit }).catch(() => { throw new Error(`never reached ${name} (${label})`); }); };

  // ---- Begin, the opening, the wake scene ----
  await tapRect('begin', 'Begin');
  await untilScreen('story', 'opening', 4000); await shot('story');
  for (let i = 0; i < 7; i++) { await tapRect('next', `page ${i + 1}`); await settle(120); }
  await untilScreen('wake', 'wake scene', 4000); await shot('wake');
  for (const lump of [0, 2, 4]) { await tapRect({ lump }, `lump ${lump}`); await settle(220); }
  await page.waitForFunction(() => window.__sparkleTest.state().go, null, { timeout: 4000 });
  await tapRect('go', 'Go'); await untilScreen('puzzle', 'p01', 4000);

  // ---- solve p01 and p02 through the next() hook ----
  let solved = 0;
  async function solveCurrent(id) {
    assert((await state()).puzzle === id, `expected ${id}`);
    await shot(`${id}-start`);
    for (let k = 0; k < 40; k++) {
      const s = await state(); if (s.solved || s.screen === 'pane') break;
      await act(`${id} step ${k}`);
    }
    await untilScreen('pane', `${id} pane`, 9000); await settle(700); await shot(`${id}-pane`);
    assert((await state()).solved, `${id} solved`);
    solved += 1;
    await tapRect('next', 'Next on the pane card');
    await page.waitForFunction((n) => { const s = window.__sparkleTest.state(); return s.screen !== 'pane' && s.puzzle !== n; }, id, { timeout: 4000 }).catch(() => {});
    await settle(300);
  }
  await solveCurrent('p01');
  await solveCurrent('p02');

  // ---- p03: place one, reload, Continue ----
  assert((await state()).puzzle === 'p03', 'now on p03'); await shot('p03-start');
  await act('p03 first move');
  await page.waitForFunction(() => window.__sparkleTest.state().saved === true, null, { timeout: 4000 });
  const mid = await state();
  assert(mid.save.work.notes.length > 0 && !mid.solved, 'the first move is saved in work');
  await shot('p03-one');
  await reload();
  await page.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 });
  const t = await state(); assert(t.screen === 'title', 'after reload: the title');
  assert(await rect('continue'), 'Continue is offered'); await shot('continue');
  await tapRect('continue', 'Continue');
  await untilScreen('puzzle', 'continue to the puzzle', 4000);
  const back = await state(); assert(back.puzzle === 'p03', 'Continue returns to p03'); assert(back.filled === mid.filled, 'the same pieces are in place');
  const continued = true;

  // ---- New game asks first ----
  await reload(); await page.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 });
  assert(await rect('new'), 'New game is offered'); await tapRect('new', 'New game');
  await untilScreen('confirm', 'the question', 3000); await shot('confirm');
  await tapRect('yes', 'Yes');
  await untilScreen('story', 'the story again', 4000);
  const fresh = await state();
  assert(Object.keys(fresh.save.done).length === 0 && fresh.save.chapter === 1, 'a new story: nothing done, chapter 1');
  return { solved, continued, reset: true };
}
