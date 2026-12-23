import assert from 'node:assert/strict';
import test from 'node:test';
import { roseSvg, panes, DREAM_GLASS } from '../src/games/twinkle-tunes/view/rose.js';
import { defaultSave } from '../src/games/twinkle-tunes/logic/save.js';
import { CREATURES } from '../src/games/twinkle-tunes/data/creatures.js';
import { PUZZLES } from '../src/games/twinkle-tunes/data/puzzles.js';

const count = (svg, re) => (svg.match(re) || []).length;

test('free play: every unlit pane remembers a friend\'s colour, and every friend has panes to light', () => {
  const svg = roseSvg(defaultSave(), { dream: true });
  assert.equal(count(svg, /class="dream"/g), panes().length, 'one dream path per unlit pane');
  for (const c of CREATURES) assert.ok(count(svg, new RegExp(`data-glass="${c.glass}"`, 'g')) >= 3, `${c.name}'s colour answers on at least three panes`);
  assert.deepEqual(DREAM_GLASS, CREATURES.map((c) => c.glass));
});

test('the dream colours are off by default and a lit pane never has one', () => {
  assert.equal(count(roseSvg(defaultSave(), {}), /class="dream"/g), 0, 'the Window and the puzzles never show them');
  const save = defaultSave();
  for (const p of PUZZLES.slice(0, 3)) save.done[p.id] = { notes: Array.isArray(p.solution) ? p.solution : p.solution.notes, lens: [], chords: [], order: [] };
  assert.equal(count(roseSvg(save, { dream: true }), /class="dream"/g), panes().length - 3, 'the three lit panes carry no dream colour');
});
