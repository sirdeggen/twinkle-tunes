// The play script for the acceptance gate: it plays with real pointer input (taps and drags) and uses
// window.__sparkleTest only to learn where to press. See docs/DESIGN.md, section 9.4.
const FP = `(() => { const s = window.__sparkleTest.state(); return JSON.stringify([s.screen, s.puzzle, s.chapter, s.filled, s.solved, s.sel, s.stone, s.page, (s.awake || []).length, s.intro]); })()`;

export async function play({ page, shot, reload, assert, tap, drag, viewport }) {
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
      try { await page.waitForFunction((b) => { const s = window.__sparkleTest.state(); return JSON.stringify([s.screen, s.puzzle, s.chapter, s.filled, s.solved, s.sel, s.stone, s.page, (s.awake || []).length, s.intro]) !== b; }, before, { timeout: 1500 }); return true; } catch { /* press again */ }
    }
    throw new Error(`stuck: ${label} ${JSON.stringify(await state().then((s) => ({ screen: s.screen, puzzle: s.puzzle, filled: s.filled })))}`);
  }
  const untilScreen = async (name, label, limit = 12000) => { await page.waitForFunction((n) => window.__sparkleTest.state().screen === n, name, { timeout: limit }).catch(() => { throw new Error(`never reached ${name} (${label})`); }); };

  // ---- Begin, the opening, the wake scene ----
  await tapRect('begin', 'Begin');
  await untilScreen('story', 'opening', 4000); await settle(560); await shot('story');
  // a tap during the page turn does nothing by design, so each page waits for its change instead of a fixed time
  for (let i = 0; i < 7; i++) { await act(`page ${i + 1}`); await settle(560); }
  await untilScreen('wake', 'wake scene', 4000); await settle(560); await shot('wake');
  for (const lump of [0, 2, 4]) { await tapRect({ lump }, `lump ${lump}`); await settle(220); }
  await page.waitForFunction(() => window.__sparkleTest.state().go, null, { timeout: 4000 });
  { // Go must never cover a sleeper: a tap meant for a lump would press Go
    const goR = await rect('go'); assert(goR, 'Go has a rectangle');
    for (let k = 0; k < 8; k++) { const l = await rect({ lump: k }); const o = l && l.x < goR.x + goR.w && goR.x < l.x + l.w && l.y < goR.y + goR.h && goR.y < l.y + l.h; assert(!o, `Go covers lump ${k}`); }
  }
  // a reload here (three awake) must keep the way on
  await reload(); await page.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 });
  await tapRect('continue', 'Continue'); await untilScreen('wake', 'the wake scene after a reload', 4000); await settle(560);
  assert((await state()).go, 'Go is offered again after a reload in the wake scene');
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

  // ---- the same first puzzles with reduced motion (the light must never stop the judging) ----
  const side = await page.context().browser().newContext({ viewport, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await side.route(/\.(onnx|wasm)$/, (r) => r.abort());
  const errs = [];
  try {
    const q = await side.newPage(); q.on('pageerror', (e) => errs.push(e.message));
    await q.goto(page.url(), { waitUntil: 'load' }); await q.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 }); await q.waitForTimeout(700);
    const press = async (x, y) => { await q.mouse.move(x, y); await q.mouse.down(); await q.waitForTimeout(40); await q.mouse.up(); };
    const rc = (t) => q.evaluate((x) => window.__sparkleTest.rect(x), t);
    const tapQ = async (t) => { const r = await rc(t); assert(r, `reduced motion: no rect for ${JSON.stringify(t)}`); await press(r.cx, r.cy); };
    await q.evaluate(() => localStorage.clear()); await q.reload({ waitUntil: 'load' }); await q.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 }); await q.waitForTimeout(700);
    await tapQ('begin'); await q.waitForFunction(() => window.__sparkleTest.state().screen === 'story', null, { timeout: 4000 }); await q.waitForTimeout(560);
    for (let i = 0; i < 7; i++) { await tapQ("next"); await q.waitForTimeout(560); }
    await q.waitForFunction(() => window.__sparkleTest.state().screen === 'wake', null, { timeout: 4000 }); await q.waitForTimeout(560);
    for (const lump of [0, 2, 4]) { await tapQ({ lump }); await q.waitForTimeout(450); }
    await q.waitForFunction(() => window.__sparkleTest.state().go, null, { timeout: 4000 });
    await tapQ('go'); await q.waitForFunction(() => window.__sparkleTest.state().screen === 'puzzle', null, { timeout: 4000 }); await q.waitForTimeout(560);
    for (let k = 0; k < 30; k++) {
      const st = await q.evaluate(() => window.__sparkleTest.state()); if (st.solved || st.screen === 'pane') break;
      const a = await q.evaluate(() => window.__sparkleTest.next()); if (!a) { await q.waitForTimeout(200); continue; }
      if (a.type === 'tap') await press(a.at.x, a.at.y); else { await q.mouse.move(a.from.x, a.from.y); await q.mouse.down(); await q.mouse.move(a.to.x, a.to.y, { steps: 12 }); await q.waitForTimeout(40); await q.mouse.up(); }
      await q.waitForTimeout(350);
    }
    await q.waitForFunction(() => window.__sparkleTest.state().screen === 'pane', null, { timeout: 9000 }).catch(() => { throw new Error('reduced motion: p01 could not be finished'); });
    assert(errs.length === 0, `reduced motion: page errors ${errs.join(' | ')}`);
    // a reload on the pane card must not reopen the solved puzzle: Continue goes on to p02
    await q.waitForTimeout(400); await q.reload({ waitUntil: 'load' }); await q.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 }); await q.waitForTimeout(700);
    const c0 = await rc('continue'); assert(c0, 'reduced motion: Continue is offered after p01'); await press(c0.cx, c0.cy);
    await q.waitForFunction(() => window.__sparkleTest.state().screen === 'puzzle', null, { timeout: 5000 }); await q.waitForTimeout(500);
    const after = await q.evaluate(() => window.__sparkleTest.state()); assert(after.puzzle === 'p02' && after.filled === 0, `Continue after a solved puzzle reopened ${after.puzzle} (${after.filled} filled)`);
  } finally { await side.close(); }

  // ---- the phone: the shard puzzle (p13) must be playable, and the ending's last frame must fit ----
  const ph = await page.context().browser().newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
  await ph.route(/\.(onnx|wasm)$/, (r) => r.abort());
  try {
    const q = await ph.newPage();
    const { defaultSave: dflt } = await import('../src/games/twinkle-tunes/logic/save.js');
    const seed = dflt(); seed.started = true; seed.chapter = 5; seed.scene = 'puzzle'; seed.puzzle = 'p13'; seed.awake = [0, 1, 2, 3, 4, 5, 6, 7];
    await q.addInitScript((t) => { localStorage.setItem('sparkle-games:twinkle-tunes', t); }, JSON.stringify(seed));
    await q.goto(page.url(), { waitUntil: 'load' }); await q.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 }); await q.waitForTimeout(700);
    const press = async (x, y) => { await q.mouse.move(x, y); await q.mouse.down(); await q.waitForTimeout(40); await q.mouse.up(); };
    const r0 = await q.evaluate(() => window.__sparkleTest.rect('continue')); assert(r0, 'phone: Continue is offered');
    await press(r0.cx, r0.cy); await q.waitForFunction(() => window.__sparkleTest.state().puzzle === 'p13', null, { timeout: 5000 }); await q.waitForTimeout(700); await q.waitForTimeout(560);
    await q.waitForTimeout(600);
    for (let k = 0; k < 24; k++) {
      const st = await q.evaluate(() => window.__sparkleTest.state()); if (st.solved || st.screen === 'pane') break;
      const a = await q.evaluate(() => window.__sparkleTest.next()); if (!a) { await q.waitForTimeout(200); continue; }
      if (a.type === 'tap') await press(a.at.x, a.at.y); else { await q.mouse.move(a.from.x, a.from.y); await q.mouse.down(); await q.mouse.move(a.to.x, a.to.y, { steps: 12 }); await q.waitForTimeout(40); await q.mouse.up(); }
      await q.waitForTimeout(350);
    }
    await q.waitForFunction(() => window.__sparkleTest.state().screen === 'pane', null, { timeout: 9000 }).catch(() => { throw new Error('phone: p13 could not be finished with real taps'); });
  } finally { await ph.close(); }

  // ---- the ending's last frame: the words, the buttons and the family never overlap, at this size and on a phone ----
  const { PUZZLES } = await import('../src/games/twinkle-tunes/data/puzzles.js');
  const { LINES } = await import('../src/games/twinkle-tunes/data/lines.js');
  const { storedAnswer } = await import('../src/games/twinkle-tunes/logic/solve.js');
  const { defaultSave } = await import('../src/games/twinkle-tunes/logic/save.js');
  const full = defaultSave(); full.started = true; full.awake = [0, 1, 2, 3, 4, 5, 6, 7];
  for (const p of PUZZLES) { const a = storedAnswer(p); full.done[p.id] = { notes: a.notes || [], lens: a.lens || [], chords: a.chords || [], order: a.order || [] }; }
  full.heart = { ...full.done.p18 }; full.chapter = 7; full.scene = 'ending'; full.page = 8;
  for (const vp of [viewport, { width: 390, height: 844 }]) {
    const e = await page.context().browser().newContext({ viewport: vp, hasTouch: true, serviceWorkers: 'block' });
    await e.route(/\.(onnx|wasm)$/, (r) => r.abort());
    try {
      const q = await e.newPage(); await q.addInitScript((t) => { localStorage.setItem('sparkle-games:twinkle-tunes', t); }, JSON.stringify(full));
      await q.goto(page.url(), { waitUntil: 'load' }); await q.waitForFunction(() => window.__sparkleTest, null, { timeout: 5000 }); await q.waitForTimeout(700);
      const r0 = await q.evaluate(() => window.__sparkleTest.rect('continue')); assert(r0, 'ending: Continue is offered');
      await q.mouse.move(r0.cx, r0.cy); await q.mouse.down(); await q.waitForTimeout(40); await q.mouse.up();
      await q.waitForFunction(() => window.__sparkleTest.state().screen === 'ending', null, { timeout: 5000 }).catch(() => { throw new Error('ending: Continue did not open the ending'); });
      // every line of the ending fits the words box, in the box she sees first and in the last frame
      const endLines = Object.entries(LINES).filter(([id]) => id.startsWith('end.')).map(([id, [, t]]) => [id, t]);
      const clipped = async (label) => { const bad = await q.evaluate((ls) => { const t = document.querySelector('.story-text'); const keep = t.textContent; const out = []; for (const [id, text] of ls) { t.textContent = text; if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) out.push(id); } t.textContent = keep; return out; }, endLines); assert(bad.length === 0, `ending (${label}) at ${vp.width}x${vp.height}: these lines do not fit the words box: ${bad.join(', ')}`); };
      await q.waitForTimeout(700); await clipped('page');
      const nx = await q.evaluate(() => window.__sparkleTest.rect('next')); assert(nx, 'ending: Next is offered'); await q.mouse.move(nx.cx, nx.cy); await q.mouse.down(); await q.waitForTimeout(40); await q.mouse.up();
      await q.waitForFunction(() => window.__sparkleTest.state().final, null, { timeout: 12000 }).catch(() => { throw new Error('ending: the last frame never showed'); });
      await q.waitForTimeout(900); await clipped('last frame');
      const bad = await q.evaluate(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, n: (e.className || '').toString().slice(0, 20) }; };
        const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
        const text = box(document.querySelector('.story-text')); const btns = [...document.querySelectorAll('.rest-btn')].filter((x) => x.style.display !== 'none').map(box);
        const people = [...document.querySelectorAll('.person')].map(box); const out = [];
        for (const b of btns) { if (b.l < 0 || b.t < 0 || b.r > innerWidth || b.b > innerHeight) out.push('button off screen'); if (hit(b, text)) out.push('button over the words'); }
        for (const p of people) { if (hit(p, text)) out.push('family over the words'); for (const b of btns) if (hit(p, b)) out.push('family over a button'); }
        const t = document.querySelector('.story-text'); if (t.scrollHeight > t.clientHeight + 2) out.push('words clipped');
        return out;
      });
      assert(bad.length === 0, `ending last frame at ${vp.width}x${vp.height}: ${bad.join(', ')}`);
    } finally { await e.close(); }
  }
  return { solved, continued, reset: true };
}
