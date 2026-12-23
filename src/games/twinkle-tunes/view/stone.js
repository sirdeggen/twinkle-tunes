// Ashlar stone and flagstones, drawn as seeded SVG blocks so every wall is hand-set and stable.
import { rng } from './glass.js';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hex = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/**
 * A wall of blocks in the rectangle (x, y, w, h). `lit` and `dark` are hex tones; `at` is {x, y, r}
 * where the light falls (blocks near it are lifted towards `lit`). Returns SVG text.
 */
export function ashlar(x, y, w, h, { seed = 1, bw = 128, bh = 68, lit = '#5A5580', dark = '#2A2740', at = null, mortar = '#05040A', clip = true, id = 'a' } = {}) {
  const r = rng(seed);
  const L = parse(lit); const D = parse(dark);
  let out = '';
  let row = 0;
  for (let cy = y - bh * 0.4; cy < y + h; cy += bh, row++) {
    const ch = bh + (r() - 0.5) * 8;
    let cx = x - (row % 2 ? bw * 0.5 : 0) - r() * 20;
    while (cx < x + w) {
      const cw = bw * (0.78 + r() * 0.5);
      const mx = cx + cw / 2; const my = cy + ch / 2;
      const d = at ? Math.min(1, Math.hypot(mx - at.x, (my - at.y) * 1.15) / at.r) : 0.5;
      const t = Math.max(0, Math.min(1, (1 - d) * 0.9 + (r() - 0.5) * 0.28 + (1 - (my - y) / h) * 0.12));
      const base = mix(D, L, t);
      out += `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${(cw - 2.4).toFixed(1)}" height="${(ch - 2.4).toFixed(1)}" rx="4" fill="${hex(base)}"/>`;
      // bevel: a light top edge and a shadowed foot
      out += `<path d="M${(cx + 3).toFixed(1)} ${(cy + 1.4).toFixed(1)} H${(cx + cw - 5).toFixed(1)}" stroke="${hex(mix(base, [255, 245, 225], 0.22))}" stroke-width="1.6" opacity=".55" fill="none"/>`;
      out += `<path d="M${(cx + 3).toFixed(1)} ${(cy + ch - 3.4).toFixed(1)} H${(cx + cw - 5).toFixed(1)}" stroke="#000" stroke-width="2.4" opacity=".28" fill="none"/>`;
      if (r() < 0.35) out += `<path d="M${(cx + cw * (0.2 + r() * 0.5)).toFixed(1)} ${(cy + 8 + r() * 10).toFixed(1)} q8 10 ${(r() * 14 - 4).toFixed(1)} 20" stroke="#000" stroke-width="1" opacity=".22" fill="none"/>`;
      cx += cw;
    }
  }
  const body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${mortar}"/>${out}`;
  return clip ? `<clipPath id="clip-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#clip-${id})" filter="url(#grain)">${body}</g>` : `<g filter="url(#grain)">${body}</g>`;
}

/** Flagstones in perspective: rows get taller towards the viewer; joints are slightly crooked. */
export function flagstones(x, y, w, h, { seed = 2, lit = '#4A4770', dark = '#1C1A33', at = null, id = 'f', rows = 6 } = {}) {
  const r = rng(seed);
  const L = parse(lit); const D = parse(dark);
  let out = '';
  let cy = y;
  const total = Array.from({ length: rows }, (_, i) => 1 + i * 0.55).reduce((a, b) => a + b, 0);
  for (let i = 0; i < rows; i++) {
    const rh = (h * (1 + i * 0.55)) / total;
    const cols = 5 + Math.floor(i * 1.3);
    const sw = w / cols; let cx = x - (i % 2 ? sw * 0.5 : 0);
    for (let j = 0; j <= cols; j++) {
      const wj = sw * (0.85 + r() * 0.3);
      const mx = cx + wj / 2; const my = cy + rh / 2;
      const d = at ? Math.min(1, Math.hypot(mx - at.x, (my - at.y) * 1.6) / at.r) : 0.5;
      const t = Math.max(0, Math.min(1, (1 - d) * 0.85 + (r() - 0.5) * 0.24));
      out += `<path d="M${cx.toFixed(1)} ${cy.toFixed(1)} h${(wj - 3).toFixed(1)} l${(r() * 3).toFixed(1)} ${(rh - 3).toFixed(1)} h${(-(wj - 3)).toFixed(1)} z" fill="${hex(mix(D, L, t))}"/>`;
      out += `<path d="M${(cx + 2).toFixed(1)} ${(cy + 1.2).toFixed(1)} h${(wj - 6).toFixed(1)}" stroke="#fff" stroke-width="1.2" opacity=".14" fill="none"/>`;
      cx += wj;
    }
    cy += rh;
  }
  return `<clipPath id="clip-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#clip-${id})" filter="url(#grain)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#05040A"/>${out}</g>`;
}

/** A radial wash of light over a region (the light source's glow on the stone). */
export function wash(cx, cy, r, color, o = 0.35, id = 'w') {
  return `<radialGradient id="wash-${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${color}" stop-opacity="${o}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="url(#wash-${id})"/>`;
}
