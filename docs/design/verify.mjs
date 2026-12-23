import { PUZZLES, check, count } from './puzzles.mjs';
let bad = 0;
const notesOf = (p) => (p.solution.notes || (p.kind === 'sort' ? p.solution : [])).concat(p.target || []);
for (const p of PUZZLES) {
  const ok = check(p, p.solution.notes || p.solution.order || p.solution.chords ? p.solution : { notes: p.solution });
  const sortSol = p.kind === 'sort' ? check(p, { notes: p.solution }) : ok;
  const ok2 = p.solution2 ? check(p, p.solution2) : true;
  const c = count(p);
  console.log(p.id, p.kind.padEnd(9), 'd' + p.diff, 'stored:', p.kind === 'sort' ? sortSol : ok, ok2 ? '' : 'SOL2 BAD', 'solutions:', c.count, c.melodies ? `(melodies ${c.melodies})` : '', c.sample[0] || '');
  const trayOk = !p.tray || notesOf(p).every((n) => p.tray.includes(n));
  if (!trayOk) console.log('  NOT IN TRAY', p.id);
  if (!(p.kind === 'sort' ? sortSol : ok) || !ok2 || !trayOk) bad++;
}
console.log(bad ? 'BAD ' + bad : 'ALL STORED SOLUTIONS VALID');
