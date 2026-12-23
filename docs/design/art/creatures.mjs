// Reference constructions for the eight singers, Pip and Audrey. Each returns SVG markup in a 100 x 100 box
// (Audrey: 100 x 200). Port into view/creature.js and view/girl.js; refine by looking (6.9).
export const LEAD = '#07060c';
export const GLASS = {
  ruby: ['#FF7A7A', '#C8203A', '#6E0A22'], amber: ['#FFD27A', '#E8891A', '#8A4208'], topaz: ['#FFF09A', '#F2C21E', '#8C6A06'],
  emerald: ['#7BE8A8', '#1E9A5A', '#0A4A2C'], cobalt: ['#7AA8FF', '#2457C9', '#0E2468'], violet: ['#C9A0FF', '#7B3FC4', '#341068'],
  rose: ['#FF9AD0', '#C23A8E', '#5E0F42'], moon: ['#FFFFFF', '#EDE6D0', '#8E8670'], clear: ['#FFFFFF', '#DCE8F2', '#7C8FA2'],
  gold: ['#FFF0B0', '#E2BD5F', '#8A6A1C'], skin: ['#FFF0E0', '#F2D0B1', '#B98E6A'], teal: ['#6FD0D0', '#1F8A8A', '#0B4646'], cream: ['#FFFFFF', '#EFE3C4', '#A99A72'],
  navy: ['#5A6C9E', '#1E2A52', '#0A1026'], brown: ['#A9805A', '#6E4A2C', '#2E1D10'], ink: ['#3A3550', '#1A1830', '#07060c'], pink: ['#FFD0D8', '#F2A0B0', '#B05068'],
  brass: ['#FFE9A0', '#C8963E', '#6A4A14'],
};
export const defs = () => `<defs>${Object.entries(GLASS).map(([k, [a, b, c]]) => `<radialGradient id="g-${k}" cx="42%" cy="36%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
<radialGradient id="hot" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
const P = (pts, g, w = 3.2) => `<polygon points="${pts}" fill="url(#g-${g})" stroke="${LEAD}" stroke-width="${w}" stroke-linejoin="round"/>`;
const E = (cx, cy, rx, ry, g, w = 3.2, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g-${g})" stroke="${LEAD}" stroke-width="${w}" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1010"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/>`;
const hl = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#hot)"/>`;
const smile = (x, y, w) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.8} ${x + w} ${y}" fill="none" stroke="#2a1a14" stroke-width="1.8" stroke-linecap="round"/>`;
export const creatures = {
  0: () => [E(50, 76, 27, 20, 'ruby'), E(26, 88, 9, 6, 'ink', 2.6), E(74, 88, 9, 6, 'ink', 2.6), E(50, 44, 24, 22, 'ruby'), E(31, 26, 8, 8, 'ink', 2.8), E(69, 26, 8, 8, 'ink', 2.8),
    P('44,24 50,22 56,24 55,40 50,48 45,40', 'moon', 2.6), P('36,30 42,26 44,42 38,50 33,42', 'clear', 2.4), P('64,30 58,26 56,42 62,50 67,42', 'clear', 2.4),
    E(50, 54, 6, 4.5, 'ink', 2.2), eye(39, 42), eye(61, 42), smile(50, 59, 5), hl(42, 34, 12, 8)].join(''),
  1: () => [P('12,74 14,56 22,60 20,42 30,50 32,30 40,42 46,22 52,40 60,26 62,44 72,32 72,50 82,44 78,60 88,62 88,76', 'amber'), E(50, 70, 25, 20, 'gold'), P('44,52 56,52 50,62', 'amber', 2.4),
    E(50, 62, 4.6, 3.6, 'ink', 2), E(28, 52, 6, 7, 'pink', 2.6), E(72, 52, 6, 7, 'pink', 2.6), eye(40, 62), eye(60, 62), smile(50, 71, 5), E(34, 90, 9, 5, 'brown', 2.6), E(66, 90, 9, 5, 'brown', 2.6), hl(40, 58, 10, 7)].join(''),
  2: () => [E(50, 78, 25, 19, 'topaz'), E(34, 24, 7, 24, 'topaz', 3.2, -8), E(66, 24, 7, 24, 'topaz', 3.2, 8), E(34, 26, 3.2, 17, 'pink', 2, -8), E(66, 26, 3.2, 17, 'pink', 2, 8), E(50, 54, 21, 19, 'topaz'),
    E(50, 62, 4.2, 3.2, 'pink', 2), eye(41, 50), eye(59, 50), smile(50, 66, 5), E(36, 92, 9, 5, 'moon', 2.6), E(64, 92, 9, 5, 'moon', 2.6), hl(42, 44, 10, 7)].join(''),
  3: () => [P('72,88 90,70 94,52 84,58 80,72 66,80', 'emerald'), P('94,52 90,44 84,58', 'moon', 2.4), E(48, 76, 22, 19, 'emerald'), P('28,40 30,10 44,28', 'emerald'), P('72,40 70,10 56,28', 'emerald'), P('29,34 30,17 38,28', 'ink', 2),
    P('30,42 70,42 76,56 50,80 24,56', 'emerald'), P('24,56 38,60 50,80', 'moon', 2.6), P('76,56 62,60 50,80', 'moon', 2.6), E(50, 66, 4.4, 3.4, 'ink', 2), eye(40, 50), eye(60, 50), smile(50, 71, 4), hl(40, 46, 11, 7)].join(''),
  4: () => [E(50, 58, 29, 34, 'cobalt'), P('26,28 30,8 42,24', 'cobalt'), P('74,28 70,8 58,24', 'cobalt'), E(50, 70, 17, 18, 'moon', 2.6), P('36,60 50,70 64,60 50,66', 'clear', 1.6), P('40,72 50,80 60,72 50,76', 'clear', 1.6),
    E(37, 44, 11.5, 11.5, 'clear'), E(63, 44, 11.5, 11.5, 'clear'), eye(37, 45, 5.2), eye(63, 45, 5.2), P('45,50 55,50 50,60', 'amber', 2.4), P('14,56 24,52 22,86 12,80', 'cobalt', 2.6), P('86,56 76,52 78,86 88,80', 'cobalt', 2.6), E(40, 94, 7, 4, 'amber', 2.2), E(60, 94, 7, 4, 'amber', 2.2), hl(40, 32, 12, 8)].join(''),
  5: () => [P('62,76 90,86 84,92 60,84', 'violet', 2.8), E(48, 64, 28, 26, 'violet'), E(52, 72, 18, 17, 'rose', 2.6), E(44, 36, 19, 18, 'violet'), P('34,34 22,36 33,42', 'amber', 2.4), eye(42, 33, 3.2), P('62,62 82,56 70,80', 'cobalt', 2.6), P('42,90 44,98 38,98', 'amber', 2), P('54,90 56,98 50,98', 'amber', 2), hl(38, 26, 10, 7)].join(''),
  6: () => [P('60,66 84,36 92,40 78,66 70,74', 'rose', 2.8), E(46, 64, 24, 20, 'rose'), E(40, 44, 17, 16, 'rose'), P('28,42 12,40 28,48', 'brown', 2.4), eye(36, 41, 3), P('30,60 40,76 62,70 56,56', 'rose', 2.4), P('44,82 46,96 40,96', 'brown', 2), P('54,80 56,96 50,96', 'brown', 2), E(46, 70, 12, 8, 'cream', 2.2), hl(36, 36, 9, 6)].join(''),
  7: () => [P('46,40 8,34 4,56 14,52 20,66 30,58 38,70 46,54', 'moon'), P('54,40 92,34 96,56 86,52 80,66 70,58 62,70 54,54', 'moon'), P('46,40 20,50 30,58', 'clear', 2), P('54,40 80,50 70,58', 'clear', 2), E(50, 52, 12, 16, 'moon'), P('41,34 38,18 47,28', 'moon', 2.6), P('59,34 62,18 53,28', 'moon', 2.6), eye(45, 48, 2.8), eye(55, 48, 2.8), smile(50, 56, 3.4), hl(46, 44, 8, 8)].join(''),
};
export const pip = () => [P('70,60 96,52 92,62 98,68 70,72', 'brown', 2.8), E(44, 62, 24, 19, 'amber'), P('30,58 50,52 52,72 34,76', 'ruby', 2.6), P('48,70 66,64 62,78 50,80', 'cobalt', 2.6), E(34, 40, 16, 15, 'amber'), P('26,28 36,24 38,32', 'emerald', 2.4), P('20,40 8,42 20,46', 'gold', 2.4), eye(30, 37, 3), P('38,80 40,94 34,94', 'brown', 2), P('48,80 50,94 44,94', 'brown', 2), hl(30, 33, 7, 5)].join('');
export const audrey = () => [
  // ponytail behind
  P('62,34 82,30 90,52 86,86 76,70 72,50', 'gold', 3), P('78,34 88,54 84,80', 'amber', 2),
  // legs and boots
  P('38,138 50,138 50,186 36,186', 'navy', 3), P('52,138 64,138 64,186 52,186', 'navy', 3), P('30,186 50,186 52,196 28,196', 'brown', 3), P('50,186 70,186 72,196 48,196', 'brown', 3),
  // coat
  P('28,70 74,70 82,142 22,142', 'teal', 3.4), P('46,70 56,70 56,142 46,142', 'cream', 2.4), E(51, 96, 2.6, 2.6, 'brown', 1.6), E(51, 116, 2.6, 2.6, 'brown', 1.6),
  P('30,70 74,70 70,80 34,80', 'cream', 3), // scarf
  // arms: left holds lantern forward
  P('26,72 14,82 12,124 22,124 30,90', 'teal', 3.2), E(17, 128, 6, 6, 'skin', 2.6), P('74,72 90,84 94,112 84,114 72,92', 'teal', 3.2), E(89, 118, 6, 6, 'skin', 2.6),
  // lantern in left hand
  P('8,128 26,128 24,150 10,150', 'brass', 2.6), P('10,131 24,131 22,148 12,148', 'amber', 1.6), `<path d="M13 128 Q17 118 21 128" fill="none" stroke="${LEAD}" stroke-width="2.6"/>`, hl(17, 140, 14, 14),
  // head
  E(52, 40, 27, 26, 'skin', 3.4), E(52, 44, 25, 20, 'skin', 0),
  // hair cap, fringe, ponytail tie
  P('24,38 28,18 44,8 62,10 78,24 78,40 70,28 58,24 44,28 36,32 30,44', 'gold', 3.2), P('44,28 56,24 70,28 62,22', 'amber', 2), P('76,26 84,30 80,38', 'rose', 2.4),
  // face (grisaille)
  eye(41, 44, 3.6), eye(63, 44, 3.6), `<path d="M36 36 Q41 33 46 36 M58 36 Q63 33 68 36" fill="none" stroke="#6a4a30" stroke-width="1.6" stroke-linecap="round"/>`, smile(52, 54, 6),
  `<ellipse cx="34" cy="52" rx="5.5" ry="4" fill="#E9967A" opacity=".45"/><ellipse cx="70" cy="52" rx="5.5" ry="4" fill="#E9967A" opacity=".45"/>`, hl(44, 34, 14, 10),
].join('');
export const sheet = () => {
  const names = ['Badger', 'Hedgehog', 'Hare', 'Fox', 'Owl', 'Robin', 'Wren', 'Bat'];
  const cell = (i) => `<g transform="translate(${(i % 4) * 230 + 20},${Math.floor(i / 4) * 230 + 20}) scale(2)">${creatures[i]()}</g><text x="${(i % 4) * 230 + 20}" y="${Math.floor(i / 4) * 230 + 246}" fill="#ddd" font-size="14" font-family="sans-serif">${names[i]}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720"><rect width="960" height="720" fill="#12112a"/>${defs()}${[0, 1, 2, 3, 4, 5, 6, 7].map(cell).join('')}
  <g transform="translate(20,500) scale(1.1)">${pip()}</g><g transform="translate(300,480) scale(1.1)">${audrey()}</g></svg>`;
};
