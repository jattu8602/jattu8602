// Shared helpers: fonts -> outlined paths, palette, small SVG utilities.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const NM = path.resolve(ROOT, 'scripts', 'node_modules');

const load = (rel) => {
  const buf = fs.readFileSync(path.join(NM, rel));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};

export const FONTS = {
  display: load('@fontsource/unbounded/files/unbounded-latin-900-normal.woff'),
  displayBold: load('@fontsource/unbounded/files/unbounded-latin-700-normal.woff'),
  body: load('@fontsource/manrope/files/manrope-latin-500-normal.woff'),
  bodyBold: load('@fontsource/manrope/files/manrope-latin-700-normal.woff'),
  mono: load('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
  monoBold: load('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff'),
  jp: load('@fontsource/dela-gothic-one/files/dela-gothic-one-japanese-400-normal.woff'),
};

export const C = {
  ink: '#08080d',
  panel: '#101018',
  panel2: '#171722',
  line: '#2a2a3c',
  text: '#f6f2ea',
  mute: '#9391a6',
  dim: '#5d5b72',
  orange: '#ff8a1f',
  amber: '#ffc247',
  hot: '#ff3d6e',
  cyan: '#3fe8dc',
  violet: '#8f7bff',
};

const r2 = (n) => Math.round(n * 100) / 100;

export function textWidth(str, { font = 'body', size = 16, ls = 0 } = {}) {
  const f = FONTS[font];
  return f.getAdvanceWidth(str, size) + ls * Math.max(0, [...str].length - 1);
}

// Glyph outlines are emitted once per file as <path> defs and placed with <use>, which keeps
// text-heavy cards small. svg() flushes the registry.
const glyphDefs = new Map();
const GU = 100; // size the shared glyph outlines are stored at

// Outlined text. anchor: start | middle | end.
export function T(str, { x = 0, y = 0, font = 'body', size = 16, fill = C.text, anchor = 'start', ls = 0, attrs = '' } = {}) {
  const f = FONTS[font];
  for (const ch of str) {
    if (ch !== ' ' && f.charToGlyph(ch).index === 0) throw new Error(`Glyph missing for "${ch}" in font ${font} ("${str}")`);
  }
  const w = textWidth(str, { font, size, ls });
  const ox = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  // Stroked or gradient-filled text is written directly so strokes and gradients span the whole run.
  if (attrs.includes('stroke') || fill.startsWith('url(')) {
    const d = f.getPath(str, ox, y, size, { letterSpacing: ls / size }).toPathData(1);
    return `<path d="${d}" fill="${fill}" ${attrs}/>`;
  }
  let out = '';
  const k = r2(size / GU);
  f.forEachGlyph(str, ox, y, size, { letterSpacing: ls / size }, (glyph, gx, gy) => {
    if (!glyph.path || glyph.path.commands.length === 0) return;
    const id = `${font}-${glyph.index}`;
    if (!glyphDefs.has(id)) glyphDefs.set(id, glyph.getPath(0, 0, GU).toPathData(1));
    out += `<use href="#${id}" transform="translate(${r2(gx)},${r2(gy)}) scale(${k})"/>`;
  });
  return `<g fill="${fill}" ${attrs}>${out}</g>`;
}

// Greedy word wrap using real glyph metrics.
export function wrap(str, maxWidth, opts) {
  const words = str.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, opts) > maxWidth && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function paragraph(str, { x, y, width, lineHeight, maxLines = 99, ...opts }) {
  const lines = wrap(str, width, opts).slice(0, maxLines);
  return { svg: lines.map((l, i) => T(l, { x, y: y + i * lineHeight, ...opts })).join(''), lines: lines.length };
}

// Pill chip with outlined mono label. Returns {svg, w}.
export function chip(label, { x, y, h = 22, font = 'mono', size = 10.5, fg = C.text, bg = 'none', stroke = C.line, padX = 9, ls = 0.4, r } = {}) {
  const tw = textWidth(label, { font, size, ls });
  const w = r2(tw + padX * 2);
  const rr = r ?? h / 2;
  const svg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${bg}" stroke="${stroke}"/>` +
    T(label, { x: x + padX, y: y + h / 2 + size * 0.36, font, size, fill: fg, ls });
  return { svg, w };
}

export function chipRow(labels, { x, y, gap = 6, maxWidth = Infinity, rowGap = 6, ...opts }) {
  let cx = x, cy = y, out = '';
  const h = opts.h ?? 22;
  for (const l of labels) {
    const probe = chip(l, { x: 0, y: 0, ...opts });
    if (cx + probe.w > x + maxWidth) { cx = x; cy += h + rowGap; }
    out += chip(l, { x: r2(cx), y: cy, ...opts }).svg;
    cx += probe.w + gap;
  }
  return { svg: out, bottom: cy + h, right: cx - gap };
}

export const REDUCED = `@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`;

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function svg({ w, h, css = '', defs = '', body, title }) {
  const glyphs = [...glyphDefs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
  glyphDefs.clear();
  title = esc(title);
  defs += glyphs;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${css}${REDUCED}</style>
<defs>${defs}</defs>
${body}
</svg>
`;
}

export function write(name, content) {
  const out = path.join(ROOT, 'assets', 'ui', name);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, content.replace(/\n\s*\n/g, '\n'));
  return out;
}

export { r2 };
