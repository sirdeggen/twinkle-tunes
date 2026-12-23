import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

// The icon is a rose window: moonstone heart, six petals, twelve lights, lead between, a soft bloom outside.
const GLASS = [[200, 32, 58], [232, 137, 26], [242, 194, 30], [30, 154, 90], [36, 87, 201], [123, 63, 196]];
const MOON = [237, 230, 208];
const LEAD = [7, 6, 12];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The colour at (x, y) in 0..1 canvas units, for a disc of radius `R` centred in the canvas. */
function shade(x, y, R) {
  const dx = x - 0.5; const dy = y - 0.5;
  const r = Math.hypot(dx, dy);
  // angle clockwise from the top, in degrees
  let ang = (Math.atan2(dx, -dy) * 180) / Math.PI; if (ang < 0) ang += 360;
  const k = R / 0.34; // everything below is drawn for R = 0.34 and scaled
  const rr = r / k;
  const lw = 0.0105; // half of the lead
  const sector = (n, off = 0) => Math.floor(((ang + off) % 360) / (360 / n));
  const edgeDist = (n, rad) => { const w = 360 / n; const a = ((ang % w) + w) % w; return Math.min(a, w - a) * (Math.PI / 180) * rad; };
  // night: radial gradient behind everything
  let col = mix([26, 24, 56], [11, 10, 20], Math.min(1, r / 0.72));
  if (rr > 0.305) { // bloom outside the disc
    const g = Math.exp(-((rr - 0.305) * 9)) * 0.55;
    const c = GLASS[sector(12) % 6];
    col = mix(col, c, g * 0.7);
    return col;
  }
  // inside the disc: find the pane
  const edges = [0.07, 0.185, 0.3];
  for (const e of edges) if (Math.abs(rr - e) < lw) return LEAD;
  if (rr < 0.07) { const t = Math.min(1, rr / 0.07); return mix([255, 255, 245], MOON, t * 0.9); }
  let base; let n;
  if (rr < 0.185) { n = 6; base = GLASS[sector(6)]; } else { n = 12; base = GLASS[(sector(12) + 1) % 6]; }
  if (edgeDist(n, rr) < lw) return LEAD;
  // lit glass: light towards the upper left, dark at the rim
  const lit = Math.max(0, 1 - Math.hypot(dx + 0.08, dy + 0.08) * 2.4);
  let c = mix(base, [255, 255, 255], lit * 0.28);
  c = mix(c, [0, 0, 0], Math.max(0, (rr - 0.2) * 0.9));
  return c;
}

function star(img, cx, cy, size) {
  for (let y = Math.max(0, cy - size); y < Math.min(img.h, cy + size); y += 1) {
    for (let x = Math.max(0, cx - size); x < Math.min(img.w, cx + size); x += 1) {
      const dx = Math.abs(x - cx) / size; const dy = Math.abs(y - cy) / size;
      const v = Math.max(0, 1 - Math.min(dx, dy) * 9) * Math.max(0, 1 - Math.max(dx, dy));
      if (v <= 0) continue;
      const i = (y * img.w + x) * 4;
      for (let c = 0; c < 3; c += 1) img.data[i + c] = Math.min(255, img.data[i + c] + 255 * v);
    }
  }
}

function render(size, maskable) {
  const img = create(size, size);
  const R = maskable ? 0.28 : 0.34;
  const SS = 3;
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let r = 0; let g = 0; let b = 0;
      for (let sy = 0; sy < SS; sy += 1) for (let sx = 0; sx < SS; sx += 1) {
        const c = shade((px + (sx + 0.5) / SS) / size, (py + (sy + 0.5) / SS) / size, R);
        r += c[0]; g += c[1]; b += c[2];
      }
      const i = (py * size + px) * 4;
      img.data[i] = r / (SS * SS); img.data[i + 1] = g / (SS * SS); img.data[i + 2] = b / (SS * SS); img.data[i + 3] = 255;
    }
  }
  star(img, Math.round(size * (0.5 - R * 0.55)), Math.round(size * (0.5 - R * 0.55)), Math.round(size * 0.07));
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
