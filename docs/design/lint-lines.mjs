import { LINES } from './lines.mjs';
let max = 0, longest = '', bad = 0;
for (const [id, [who, text]] of Object.entries(LINES)) {
  const w = text.replace(/\{[a-zA-Z]+\}/g, 'Wren').split(/\s+/).length;
  if (w > max) { max = w; longest = id; }
  if (w > 12) { bad++; console.log('TOO LONG', id, w, text); }
  if (/\bdo\b/.test(text.replace(/\bDo\b(?=[ ,.!])/g, 'SOL'))) { console.log('verb do?', id, text); }
  if (/…|\.\.\./.test(text)) console.log('ellipsis', id);
}
console.log(Object.keys(LINES).length, 'lines; longest', longest, max, 'words;', bad, 'too long');
