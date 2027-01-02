// Generates every animated SVG the profile README uses into assets/ui/.
//
//   cd scripts && npm install && npm run build
//
// The look is borrowed from Outlawed (outlawed.live): cream panels on lavender, Gabarito headings,
// yellow-on-ink highlight slabs, purple wave cards and a companion character. Every file carries a
// light and a dark palette and follows the viewer's colour scheme.
//
// All text is outlined to paths with the fonts in node_modules, so the art renders identically on
// every device. Animation is plain CSS inside each SVG (GitHub serves README images as <img>, which
// rules out scripts and external files). Edit src/data.mjs to change content, then rebuild.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import * as si from 'simple-icons';
import { C, T, ROOT, textWidth, wrap, paragraph, svg, write, r2 } from './src/lib.mjs';
import { jugnu, jugnuCss, jugnuDefs } from './src/companion.mjs';
import { profile, companion, stats, projects, honors, stack, socials, sections, flagship, shots, work } from './src/data.mjs';

const W = 880;

// ---------------------------------------------------------------- shared bits
const clip = (id, w, h, r = 22) => `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`;
const frame = (w, h, r = 22, stroke = C.line) => `<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${r - 0.75}" fill="none" stroke="${stroke}" stroke-width="1.5"/>`;

const arrow = (x, y, s, color, sw = 1.9) =>
  `<path d="M${x},${y + s} L${x + s},${y} M${x + s * 0.25},${y} H${x + s} V${y + s * 0.75}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Outlawed's highlighter: text on a tilted slab. Returns {svg, w}.
function slab(text, { x, y, size, font = 'display', rot = -2, padX = 0.32, fill = C.slab, fg = C.onSlab, cls = 'slab' }) {
  const tw = textWidth(text, { font, size });
  const px = size * padX, h = size * 1.28, w = r2(tw + px * 2);
  const top = r2(y - size * 0.96);
  return {
    w,
    svg: `<g transform="rotate(${rot} ${r2(x + w / 2)} ${r2(top + h / 2)})"><g class="${cls}"><rect x="${x}" y="${top}" width="${w}" height="${r2(h)}" rx="${r2(size * 0.26)}" fill="${fill}"/>${T(text, { x: x + px, y, font, size, fill: fg })}</g></g>`,
  };
}

// Pill button. Returns {svg, w}.
function pill(label, { x, y, h = 34, bg, fg, stroke = 'none', font = 'bodyBold', size = 13, withArrow = false, padX = 16, ls = 0 }) {
  const tw = textWidth(label, { font, size, ls });
  const w = r2(tw + padX * 2 + (withArrow ? 18 : 0));
  return {
    w,
    svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${stroke}" stroke-width="1.5"/>${T(label, { x: x + padX, y: r2(y + h / 2 + size * 0.35), font, size, fill: fg, ls })}` +
      (withArrow ? `<g class="nudge">${arrow(r2(x + padX + tw + 7), r2(y + h / 2 - 4), 8, fg)}</g>` : ''),
  };
}

function pillRow(labels, { x, y, gap = 6, maxWidth = Infinity, rowGap = 6, h = 24, ...opts }) {
  let cx = x, cy = y, out = '';
  for (const l of labels) {
    const probe = pill(l, { x: 0, y: 0, h, ...opts });
    if (cx + probe.w > x + maxWidth && cx > x) { cx = x; cy += h + rowGap; }
    out += pill(l, { x: r2(cx), y: cy, h, ...opts }).svg;
    cx += probe.w + gap;
  }
  return { svg: out, bottom: cy + h };
}

// The dotted connector Outlawed draws between stages.
const dotted = (x1, x2, y, color, cls = 'march') =>
  `<line class="${cls}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0 10"/>`;

// Soft wave blob for a corner, like the ones on Outlawed's tiles.
const blob = (w, h, fill, opacity = 1, cls = 'blob') =>
  `<path class="${cls}" d="M${r2(w * 0.38)},0 C${r2(w * 0.46)},${r2(h * 0.3)} ${r2(w * 0.7)},${r2(h * 0.16)} ${r2(w * 0.78)},${r2(h * 0.44)} C${r2(w * 0.84)},${r2(h * 0.66)} ${r2(w * 0.96)},${r2(h * 0.6)} ${w + 20},${r2(h * 0.82)} V0Z" fill="${fill}" opacity="${opacity}"/>`;

const sparkle = (x, y, s, color, d = 0) =>
  `<path class="spark" style="animation-delay:-${d}s" d="M${x},${y - s} Q${x + s * 0.18},${y - s * 0.18} ${x + s},${y} Q${x + s * 0.18},${y + s * 0.18} ${x},${y + s} Q${x - s * 0.18},${y + s * 0.18} ${x - s},${y} Q${x - s * 0.18},${y - s * 0.18} ${x},${y - s}Z" fill="${color}"/>`;

const CSS = {
  nudge: `.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,-2.5px)}}`,
  march: `.march{animation:march 1.2s linear infinite}@keyframes march{to{stroke-dashoffset:-10}}`,
  slab: `.slab{animation:slab 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes slab{0%,100%{transform:rotate(0deg)}50%{transform:rotate(1.6deg)}}`,
  spark: `.spark{animation:spark 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes spark{0%,100%{transform:scale(.4) rotate(0);opacity:.25}50%{transform:scale(1) rotate(45deg);opacity:1}}`,
  blob: `.blob{animation:blob 9s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 0}@keyframes blob{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}`,
  pulse: `.pulse{animation:pulse 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(3.2);opacity:0}}`,
};

// Accent name (from data.mjs) -> tint background + readable accent text, both scheme-aware.
const ACCENT = {
  violet: { tint: C.tLav, text: C.aPurple, solid: C.purple3 },
  amber: { tint: C.tYellow, text: C.aAmber, solid: C.yellow },
  cyan: { tint: C.tMint, text: C.aGreen, solid: C.green },
  orange: { tint: C.tPeach, text: C.aOrange, solid: C.orange },
  hot: { tint: C.tBlue, text: C.aBlue, solid: '#5b6ee8' },
};

function brandColor(hex) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.24 ? C.ink : `#${hex}`; // near-black marks follow the text colour
}

function icon(slug, x, y, size, color) {
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const ic = si[key];
  if (!ic) throw new Error(`Unknown icon: ${slug}`);
  return `<path transform="translate(${x},${y}) scale(${r2(size / 24)})" d="${ic.path}" fill="${color ?? brandColor(ic.hex)}"/>`;
}

// Small line icons (16 x 16) for the sidebar and tiles.
const LINE = {
  home: 'M2,8 L8,2.6 L14,8 M4,7 V13.4 H12 V7',
  star: 'M8,2 L9.9,6 14.2,6.5 11,9.5 11.9,13.8 8,11.6 4.1,13.8 5,9.5 1.8,6.5 6.1,6Z',
  grid: 'M2.5,2.5 h4.5 v4.5 h-4.5Z M9,2.5 h4.5 v4.5 H9Z M2.5,9 h4.5 v4.5 h-4.5Z M9,9 h4.5 v4.5 H9Z',
  case: 'M2,5.5 h12 v8 H2Z M6,5.5 V3.5 h4 V5.5',
  trophy: 'M5,2.5 h6 v4 a3,3 0 0 1 -6,0Z M5,4 H2.8 a2.2,2.2 0 0 0 2.4,2.6 M11,4 h2.2 a2.2,2.2 0 0 1 -2.4,2.6 M8,9.5 V12 M5.5,13.5 h5',
  bolt: 'M9,1.8 L3.5,9 H8 L7,14.2 L12.5,7 H8Z',
  search: 'M7,2.5 a4.5,4.5 0 1 0 0.01,0 M10.4,10.4 L14,14',
  moon: 'M13,9.4 A5.6,5.6 0 1 1 6.6,3 A4.4,4.4 0 0 0 13,9.4Z',
  panel: 'M2.5,3 h11 v10 h-11Z M6.2,3 V13',
};
const line = (name, x, y, color, size = 16, sw = 1.6) =>
  `<path transform="translate(${x},${y}) scale(${r2(size / 16)})" d="${LINE[name]}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

async function logoData(file) {
  const buf = await sharp(path.join(ROOT, 'assets', 'logos', file), { animated: false })
    .resize(112, 112, { fit: 'contain', background: '#ffffff' })
    .flatten({ background: '#ffffff' })
    .webp({ quality: 84 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

// ---------------------------------------------------------------- hero: an Outlawed-style app window
function buildHero() {
  const H = 408, SB = 196, MX = 204, MW = W - MX - 8;

  // sidebar
  const nav = profile.nav.map((n, i) => {
    const y = 146 + i * 34;
    const on = i === 0;
    return (on ? `<rect x="14" y="${y}" width="${SB - 24}" height="32" rx="12" fill="${C.pill}"/>` : '') +
      line(n.icon, 26, y + 8, on ? C.onPill : C.ink) +
      T(n.label, { x: 52, y: y + 20.5, font: 'bodyBold', size: 12.6, fill: on ? C.onPill : C.ink });
  }).join('');

  // headline, sized so the widest line fits its column
  const colW = 360;
  const L1 = profile.headline[0], L2a = profile.headline[1], HL = profile.headline[2], L3 = profile.headline[3];
  const fit = (t, extra = 0) => (colW - extra) / textWidth(t, { font: 'display', size: 100 }) * 100;
  const size = Math.floor(Math.min(46, fit(L1), fit(`${L2a} ${HL}`, 46), fit(L3)));
  const lh = r2(size * 1.2), hx = MX + 30, hy = 128;
  const l2w = textWidth(L2a + ' ', { font: 'display', size });
  const hl = slab(HL, { x: r2(hx + l2w + 4), y: hy + lh, size });
  const sub = paragraph(profile.sub, { x: hx, y: hy + lh * 2 + 38, width: colW, lineHeight: 21, maxLines: 3, font: 'body', size: 14.4, fill: C.ink2 });
  const by = r2(hy + lh * 2 + 38 + sub.lines * 21 + 4);
  const b1 = pill(profile.site, { x: hx, y: by, bg: C.purple, fg: C.white, withArrow: true });
  const b2 = pill(profile.cta2, { x: r2(hx + b1.w + 10), y: by, bg: 'none', fg: C.ink, stroke: C.ink3 });

  // companion stage
  const cx = 726, cy = 214;
  const tagW = r2(Math.max(textWidth(companion.name, { font: 'display', size: 17 }), textWidth(companion.role, { font: 'body', size: 10.8 })) + 28);
  const stW = r2(textWidth(profile.status, { font: 'bodyBold', size: 12.2 }) + 42);
  const sx = r2(MX + MW - stW - 24);

  const css = `${jugnuCss}${CSS.nudge}${CSS.slab}${CSS.spark}${CSS.pulse}${CSS.march}
.rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}.rise.b{animation-delay:.1s}.rise.c{animation-delay:.2s}
@keyframes rise{from{transform:translateY(28px);opacity:0}to{transform:translateY(0);opacity:1}}
.orbit{animation:orbit 38s linear infinite;transform-origin:${cx}px ${cy}px}@keyframes orbit{to{transform:rotate(360deg)}}
.tag{animation:tag 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tag{0%,100%{transform:rotate(4deg)}50%{transform:rotate(1deg) translateY(-3px)}}`;

  const body = `
<g clip-path="url(#hc)">
  <rect width="${W}" height="${H}" fill="${C.lav}"/>

  <!-- sidebar -->
  <path d="M34,26 a12,12 0 0 0 0,24Z" fill="${C.yellow}"/><path d="M34,26 a12,12 0 0 1 0,24Z" fill="${C.purple}"/>
  ${T(profile.mark, { x: 54, y: 44, font: 'display', size: 17, fill: C.ink })}
  <g clip-path="url(#hcard)"><rect x="14" y="66" width="${SB - 24}" height="66" fill="${C.purple}"/><path d="M${SB - 80},66 q14,34 34,30 t40,22 V66Z" fill="${C.purple2}"/></g>
  <g transform="translate(20,72) scale(.2)">${jugnu({ id: 'j', wave: false })}</g>
  ${T(`Meet ${companion.name},`, { x: 76, y: 94, font: 'bodyBold', size: 12.6, fill: C.white })}
  ${T(companion.short, { x: 76, y: 111, font: 'body', size: 11.6, fill: '#e2d6f7' })}
  ${nav}

  <!-- main panel -->
  <rect x="${MX}" y="8" width="${MW}" height="${H - 16}" rx="22" fill="${C.paper}"/>
  ${line('panel', MX + 24, 25, C.ink)}
  <rect x="${MX + 54}" y="18" width="244" height="30" rx="15" fill="${C.paper2}"/>
  ${line('search', MX + 66, 25.5, C.ink2, 15)}
  ${T(`Search ${profile.mark}`, { x: MX + 90, y: 37.5, font: 'body', size: 12.4, fill: C.ink2 })}
  ${T('Ctrl K', { x: MX + 284, y: 37, font: 'mono', size: 9.6, fill: C.ink3, anchor: 'end' })}
  ${line('moon', sx - 30, 25, C.ink)}
  <rect x="${sx}" y="18" width="${stW}" height="30" rx="15" fill="${C.pill}"/>
  <circle class="pulse" cx="${sx + 16}" cy="33" r="3.8" fill="#3ddc84"/><circle cx="${sx + 16}" cy="33" r="3.8" fill="#3ddc84"/>
  ${T(profile.status, { x: sx + 28, y: 37.3, font: 'bodyBold', size: 12.2, fill: C.onPill })}

  <g class="rise">${T(L1, { x: hx, y: hy, font: 'display', size, fill: C.ink })}</g>
  <g class="rise b">${T(L2a, { x: hx, y: hy + lh, font: 'display', size, fill: C.ink })}${hl.svg}</g>
  <g class="rise c">${T(L3, { x: hx, y: hy + lh * 2, font: 'display', size, fill: C.ink })}</g>
  ${sub.svg}
  ${b1.svg}${b2.svg}
  ${T(profile.meta, { x: hx, y: H - 30, font: 'mono', size: 10, fill: C.ink3, ls: 0.9 })}

  <!-- Jugnu -->
  <circle cx="${cx}" cy="${cy}" r="120" fill="${C.lav}"/>
  <circle class="orbit" cx="${cx}" cy="${cy}" r="138" fill="none" stroke="${C.orange}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0 11" opacity=".85"/>
  ${sparkle(cx - 136, cy - 86, 9, C.orange, 0)}${sparkle(cx + 128, cy - 104, 7, C.purple3, 1.1)}${sparkle(cx + 140, cy + 64, 6, C.green, 1.9)}${sparkle(cx - 122, cy + 96, 6, C.yellow2, 0.6)}
  <g transform="translate(${cx - 120},${cy - 136})">${jugnu({ id: 'j' })}</g>
  <g transform="translate(${r2(Math.min(cx + 40, MX + MW - tagW - 14))},${cy + 88})"><g class="tag">
    <rect x="0" y="0" width="${tagW}" height="48" rx="14" fill="${C.card}" stroke="${C.line}" stroke-width="1.5"/>
    ${T(companion.name, { x: 14, y: 22, font: 'display', size: 17, fill: C.ink })}
    ${T(companion.role, { x: 14, y: 37.5, font: 'body', size: 10.8, fill: C.ink2 })}
  </g></g>
</g>`;

  const defs = `${jugnuDefs('j')}${clip('hc', W, H, 28)}<clipPath id="hcard"><rect x="14" y="66" width="${SB - 24}" height="66" rx="18"/></clipPath>`;
  write('hero.svg', svg({ w: W, h: H, css, defs, body, title: `${profile.name}. ${profile.headline.join(' ')} ${profile.sub} With ${companion.name}, ${companion.role}.` }));
}

// ---------------------------------------------------------------- stats tiles
function buildStats() {
  const H = 104, gap = 10, n = stats.length, tw = (W - gap * (n - 1)) / n;
  const looks = [ACCENT.violet, ACCENT.amber, ACCENT.cyan, ACCENT.orange];
  let body = '', defs = '';
  stats.forEach((s, i) => {
    const x = r2(i * (tw + gap)), a = looks[i % looks.length];
    defs += `<clipPath id="st${i}"><rect x="${x}" width="${r2(tw)}" height="${H}" rx="20"/></clipPath>`;
    body += `<g clip-path="url(#st${i})"><rect x="${x}" width="${r2(tw)}" height="${H}" fill="${a.tint}"/><g transform="translate(${r2(x + tw - 96)},0)">${blob(96, 84, a.solid, 0.22)}</g></g>
<g class="num" style="animation-delay:${r2(i * 0.6)}s">${T(s.value, { x: x + 20, y: 52, font: 'display', size: 31, fill: C.ink })}</g>
${T(s.label, { x: x + 20, y: 77, font: 'bodyBold', size: 12.4, fill: C.ink2 })}
<circle cx="${r2(x + tw - 24)}" cy="${H - 24}" r="5" fill="${a.solid}"/>`;
  });
  const css = `${CSS.blob}.num{animation:num 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:left center}@keyframes num{0%,26%,100%{transform:scale(1)}12%{transform:scale(1.08)}}`;
  write('stats.svg', svg({ w: W, h: H, css, defs, body, title: stats.map((s) => `${s.value} ${s.label}`).join(', ') }));
}

// ---------------------------------------------------------------- section headers
function buildHeaders() {
  const H = 62;
  const dots = [C.purple3, C.orange, C.green, '#5b6ee8'];
  sections.forEach((s, i) => {
    const idx = String(i + 1).padStart(2, '0');
    const t = slab(s.title, { x: 62, y: 39, size: 21, rot: -1.6 });
    const x1 = r2(62 + t.w + 22), x2 = W - 84;
    const body = `
<rect width="${W}" height="${H}" rx="20" fill="${C.lav}"/>
<circle cx="33" cy="31" r="17" fill="${C.paper}"/>
${T(idx, { x: 33, y: 35.6, font: 'monoBold', size: 12.4, fill: C.ink, anchor: 'middle' })}
${t.svg}
${dotted(x1, x2, 31, dots[i % dots.length])}
<g class="fly"><g transform="translate(${W - 72},5) scale(.2)">${jugnu({ id: 'j', wave: false })}</g></g>`;
    const css = `${jugnuCss}${CSS.march}${CSS.slab}.fly{animation:fly 6s ease-in-out infinite}@keyframes fly{0%,100%{transform:translateX(0)}50%{transform:translateX(-14px)}}`;
    write(`h-${s.id}.svg`, svg({ w: W, h: H, css, defs: jugnuDefs('j'), body, title: s.title }));
  });
}

// ---------------------------------------------------------------- flagship: Outlawed's purple wave card
function buildFlagship() {
  const H = 286, f = flagship;
  const tag = pill(f.tag.toUpperCase(), { x: 32, y: 30, h: 24, bg: C.yellow, fg: C.night, font: 'monoBold', size: 9.8, padX: 12, ls: 1.1 });
  const nameW = textWidth(f.name, { font: 'display', size: 42 });
  const ver = slab(f.version, { x: r2(32 + nameW + 14), y: 106, size: 42, fill: C.night, fg: C.yellow });
  const lead = paragraph(f.lead, { x: 32, y: 146, width: 498, lineHeight: 21, maxLines: 4, font: 'body', size: 14, fill: '#ece3fb' });
  const btn = pill(f.link, { x: 32, y: 232, h: 34, bg: C.yellow, fg: C.night, withArrow: true });
  const chips = pillRow(f.tech, { x: r2(32 + btn.w + 12), y: 236, h: 26, bg: 'none', fg: C.white, stroke: '#9c7fd0', font: 'bodyBold', size: 11.4, padX: 12, maxWidth: 400 });
  const gx = 580, gw = 132, gh = 104;
  const facts = f.facts.map((s, i) => {
    const x = gx + (i % 2) * (gw + 12), y = 32 + Math.floor(i / 2) * (gh + 12);
    return `<rect x="${x}" y="${y}" width="${gw}" height="${gh}" rx="18" fill="#ffffff" fill-opacity=".1" stroke="#ffffff" stroke-opacity=".16"/>
<g class="num" style="animation-delay:${r2(i * 0.7)}s">${T(s.value, { x: x + 18, y: y + 56, font: 'display', size: 36, fill: C.yellow })}</g>
${T(s.label, { x: x + 18, y: y + 80, font: 'bodyBold', size: 11.6, fill: '#ece3fb' })}`;
  }).join('');
  const body = `
<g clip-path="url(#fc)">
  <rect width="${W}" height="${H}" fill="${C.purple}"/>
  <g transform="translate(${W - 520},0)">${blob(520, 250, C.purple2, 1)}</g>
  <circle cx="70" cy="${H + 70}" r="170" fill="${C.purple2}" opacity=".7"/>
  ${sparkle(548, 34, 7, C.yellow, 0)}${sparkle(528, 214, 5, '#ffffff', 1.3)}
</g>
${tag.svg}
${T(f.name, { x: 32, y: 106, font: 'display', size: 42, fill: C.white })}
${ver.svg}
${lead.svg}
${btn.svg}${chips.svg}
${facts}`;
  const css = `${CSS.nudge}${CSS.slab}${CSS.spark}${CSS.blob}.num{animation:num 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:left center}@keyframes num{0%,30%,100%{transform:scale(1)}12%{transform:scale(1.08)}}`;
  write('flagship.svg', svg({ w: W, h: H, css, defs: clip('fc', W, H, 26), body, title: `${f.name} ${f.version} — ${f.lead}` }));
}

// ---------------------------------------------------------------- framed screenshots
async function buildShots() {
  const CW = 430, BAR = 30, IH = 269, CAP = 66, CH = BAR + IH + CAP;
  for (const [i, s] of shots.entries()) {
    const a = ACCENT[s.accent];
    const buf = await sharp(path.join(ROOT, 'assets', 'shots', s.file)).resize(CW * 2, IH * 2, { fit: 'cover', position: 'top' }).webp({ quality: 74 }).toBuffer();
    const urlW = textWidth(s.url, { font: 'mono', size: 9.2 });
    const idx = pill(`${String(i + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`, { x: 0, y: 0, h: 20, bg: a.tint, fg: a.text, font: 'monoBold', size: 9, padX: 9, ls: 0.5 });
    const body = `
<g clip-path="url(#sc)">
  <rect width="${CW}" height="${CH}" fill="${C.paper}"/>
  <rect width="${CW}" height="${BAR}" fill="${C.paper2}"/>
  <circle cx="19" cy="15" r="3.8" fill="${C.orange}"/><circle cx="32" cy="15" r="3.8" fill="${C.yellow}"/><circle cx="45" cy="15" r="3.8" fill="${C.green}"/>
  <rect x="62" y="7" width="${r2(urlW + 24)}" height="16" rx="8" fill="${C.card}"/>
  ${T(s.url, { x: 74, y: 18.4, font: 'mono', size: 9.2, fill: C.ink2 })}
  <image href="data:image/webp;base64,${buf.toString('base64')}" x="0" y="${BAR}" width="${CW}" height="${IH}" preserveAspectRatio="xMidYMin slice"/>
  <rect class="sheen" x="-120" y="${BAR}" width="90" height="${IH}" fill="url(#sh)"/>
  <rect x="0" y="${BAR + IH}" width="${CW}" height="1.5" fill="${C.line}"/>
</g>
${T(s.title, { x: 20, y: BAR + IH + 29, font: 'displayBold', size: 16, fill: C.ink })}
<g transform="translate(${r2(CW - 20 - idx.w)},${BAR + IH + 14})">${idx.svg}</g>
${T(s.sub, { x: 20, y: BAR + IH + 49, font: 'body', size: 12, fill: C.ink2 })}
${frame(CW, CH, 20)}`;
    const css = `.sheen{animation:sheen 7s ease-in-out infinite;animation-delay:${r2(i * 1.1)}s}@keyframes sheen{0%,70%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(${CW + 260}px) skewX(-14deg)}}`;
    const defs = `${clip('sc', CW, CH, 20)}<linearGradient id="sh"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    write(`shot-${s.id}.svg`, svg({ w: CW, h: CH, css, defs, body, title: `${s.title} — ${s.sub}` }));
  }
}

// ---------------------------------------------------------------- project and work cards
async function buildCards(list, prefix, code) {
  const CW = 430, CH = 246;
  for (const [i, p] of list.entries()) {
    const a = ACCENT[p.accent];
    const logo = p.logo
      ? `<rect x="22" y="22" width="54" height="54" rx="16" fill="#fff" stroke="${C.line}" stroke-width="1.5"/><image href="${await logoData(p.logo)}" x="26" y="26" width="46" height="46" clip-path="url(#lg${i})"/>`
      : `<rect x="22" y="22" width="54" height="54" rx="16" fill="${a.solid}"/>${T(p.name[0], { x: 49, y: 60, font: 'display', size: 30, fill: p.accent === 'amber' ? C.night : C.white, anchor: 'middle' })}`;
    const tag = pill(p.tag.toUpperCase(), { x: 90, y: 22, h: 21, bg: a.tint, fg: a.text, font: 'monoBold', size: 9, padX: 9, ls: 0.9 });
    const cd = pill(`${code}.${String(i + 1).padStart(2, '0')}`, { x: 0, y: 0, h: 21, bg: C.card, fg: C.ink2, font: 'monoBold', size: 9.2, padX: 9, ls: 0.6 });
    const desc = paragraph(p.desc, { x: 22, y: 109, width: CW - 44, lineHeight: 19.6, maxLines: 3, font: 'body', size: 13.4, fill: C.ink2 });
    const linkW = textWidth(p.linkLabel, { font: 'bodyBold', size: 12 });
    const chips = pillRow(p.tech, { x: 22, y: 204, h: 24, bg: C.paper2, fg: C.ink, font: 'bodyBold', size: 11, padX: 11, maxWidth: CW - 44 });
    const body = `
<g clip-path="url(#cc)">
  <rect width="${CW}" height="${CH}" fill="${C.paper}"/>
  <g transform="translate(${CW - 210},0)">${blob(210, 124, a.tint, 1)}</g>
</g>
<g class="bob" style="animation-delay:-${r2(i * 0.6)}s">${logo}</g>
${tag.svg}
<g transform="translate(${r2(CW - 20 - cd.w)},22)">${cd.svg}</g>
${T(p.name, { x: 90, y: 69, font: 'display', size: 21, fill: C.ink })}
${desc.svg}
<circle class="dot" cx="27" cy="181" r="4.5" fill="${a.solid}"/>
${T(p.metric, { x: 40, y: 185.4, font: 'bodyBold', size: 12.4, fill: C.ink })}
${T(p.linkLabel, { x: CW - 38, y: 185.4, font: 'bodyBold', size: 12, fill: a.text, anchor: 'end' })}
<g class="nudge">${arrow(CW - 31, 176.5, 8, a.text)}</g>
${chips.svg}
${frame(CW, CH, 22)}`;
    const css = `${CSS.nudge}${CSS.blob}
.bob{animation:bob 4s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.dot{animation:dot 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes dot{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}`;
    const defs = `${clip('cc', CW, CH, 22)}<clipPath id="lg${i}"><rect x="26" y="26" width="46" height="46" rx="12"/></clipPath>`;
    write(`${prefix}-${p.id}.svg`, svg({ w: CW, h: CH, css, defs, body, title: `${p.name} — ${p.desc}` }));
  }
}

// ---------------------------------------------------------------- wins: tiles like Outlawed's one-liner sets
function buildHonors() {
  const gap = 10, n = honors.length, tw = (W - gap * (n - 1)) / n, H = 190;
  const looks = [
    { bg: C.purple, wave: C.purple2, ink: C.white, rank: C.yellow, soft: '#e2d6f7' },
    { bg: C.yellow, wave: C.yellow2, ink: C.night, rank: C.night, soft: '#4a3a10' },
    { bg: C.night, wave: C.night2, ink: C.cream, rank: C.yellow, soft: '#bdb5c6', stroke: '#3a3150' },
    { bg: C.lav, wave: C.lav2, ink: C.ink, rank: C.ink, soft: C.ink2 },
    { bg: C.mint, wave: C.mint2, ink: C.night, rank: C.night, soft: '#2f4a3d' },
  ];
  let body = '', defs = '', alt = [];
  honors.forEach((h, i) => {
    const x = r2(i * (tw + gap)), k = looks[i % looks.length];
    defs += `<clipPath id="hn${i}"><rect x="${x}" width="${r2(tw)}" height="${H}" rx="22"/></clipPath>`;
    const field = pill(h.field, { x: 0, y: 0, h: 20, bg: k.wave, fg: k.ink, font: 'monoBold', size: 8.6, padX: 8, ls: 0.3 });
    const title = wrap(h.title, tw - 36, { font: 'bodyBold', size: 12.4 }).slice(0, 3);
    body += `<g class="tile" style="animation-delay:-${r2(i * 0.9)}s">
<g clip-path="url(#hn${i})"><rect x="${x}" width="${r2(tw)}" height="${H}" fill="${k.bg}"/><g transform="translate(${r2(x + tw - 150)},0)">${blob(150, 130, k.wave, 1)}</g></g>
${k.stroke ? `<rect x="${x + 0.75}" y=".75" width="${r2(tw - 1.5)}" height="${H - 1.5}" rx="21.25" fill="none" stroke="${k.stroke}" stroke-width="1.5"/>` : ''}
<circle cx="${x + 34}" cy="36" r="18" fill="#ffffff"/>${line('trophy', x + 25, 27, C.night, 18, 1.5)}
<g transform="translate(${r2(x + tw - 14 - field.w)},16)">${field.svg}</g>
${T(h.rank, { x: x + 18, y: 100, font: 'display', size: h.rank.length > 8 ? 20 : 25, fill: k.rank })}
${title.map((l, j) => T(l, { x: x + 18, y: 124 + j * 16.5, font: 'bodyBold', size: 12.4, fill: k.soft })).join('')}
</g>`;
    alt.push(`${h.rank}: ${h.title}. ${h.detail}`);
  });
  const css = `${CSS.blob}.tile{animation:tile 6s ease-in-out infinite}@keyframes tile{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`;
  write('honors.svg', svg({ w: W, h: H + 6, css, defs, body: `<g transform="translate(0,6)">${body}</g>`, title: alt.join(' ') }));
}

// ---------------------------------------------------------------- toolkit
function buildStack() {
  const x0 = 186, right = W - 22, chipH = 32, rowGap = 8, padY = 20, groupGap = 14;
  let y = padY, body = '', k = 0;
  stack.forEach((g, gi) => {
    const top = y;
    let x = x0;
    for (const [name, slug] of g.items) {
      const tw = textWidth(name, { font: 'bodyBold', size: 12.4 });
      const w = r2(tw + (slug ? 44 : 24));
      if (x + w > right) { x = x0; y += chipH + rowGap; }
      body += `<g class="tile" style="animation-delay:${r2(k * 0.11)}s">
  <rect x="${x}" y="${y}" width="${w}" height="${chipH}" rx="${chipH / 2}" fill="${C.paper2}"/>
  ${slug ? icon(slug, x + 12, y + 8, 16) : ''}
  ${T(name, { x: x + (slug ? 34 : 12), y: y + 20.6, font: 'bodyBold', size: 12.4, fill: C.ink })}</g>`;
      x += w + 6; k++;
    }
    body += T(g.group, { x: 26, y: top + 21, font: 'displayBold', size: 14.6, fill: C.ink });
    body += `<circle cx="${r2(26 + textWidth(g.group, { font: 'displayBold', size: 14.6 }) + 11)}" cy="${top + 16}" r="3.6" fill="${[C.purple3, C.orange, C.green, '#5b6ee8', C.yellow2, C.purple3][gi % 6]}"/>`;
    y += chipH + groupGap;
    if (gi < stack.length - 1) body += `<rect x="26" y="${r2(y - groupGap / 2 - 0.5)}" width="${W - 52}" height="1" fill="${C.line}"/>`;
  });
  const H = y - groupGap + padY;
  const dur = r2(k * 0.11 + 2.6);
  const css = `.tile{animation:tile ${dur}s ease-in-out infinite}@keyframes tile{0%,${r2((0.7 / dur) * 100)}%,100%{transform:translateY(0)}${r2((0.3 / dur) * 100)}%{transform:translateY(-5px)}}`;
  write('stack.svg', svg({ w: W, h: H, css, body: `<rect width="${W}" height="${H}" rx="22" fill="${C.paper}"/>${frame(W, H, 22)}${body}`, title: 'Toolkit: ' + stack.map((g) => `${g.group}: ${g.items.map((it) => it[0]).join(', ')}`).join(' · ') }));
}

// ---------------------------------------------------------------- open source card
function buildQuest() {
  const H = 196, q = profile.quest;
  const tag = pill(q.label.toUpperCase(), { x: 30, y: 26, h: 22, bg: C.card, fg: C.aGreen, font: 'monoBold', size: 9.4, padX: 10, ls: 1 });
  const desc = paragraph(q.desc, { x: 30, y: 106, width: 470, lineHeight: 20, font: 'body', size: 13.6, fill: C.ink2, maxLines: 2 });
  const btn = pill(q.cta, { x: 30, y: 144, h: 32, bg: C.purple, fg: C.white, withArrow: true, size: 12.6 });
  const bw = r2(textWidth(q.bubble, { font: 'bodyBold', size: 12 }) + 26);
  const jx = 700, bx = r2(jx - bw - 6);
  const body = `
<g clip-path="url(#qc)">
  <rect width="${W}" height="${H}" fill="${C.tMint}"/>
  <g transform="translate(${W - 360},0)">${blob(360, 170, C.green, 0.16)}</g>
  <circle cx="${jx + 72}" cy="108" r="74" fill="${C.card}" opacity=".7"/>
</g>
${tag.svg}
${T(q.title, { x: 30, y: 80, font: 'display', size: 25, fill: C.ink })}
${desc.svg}
${btn.svg}
<g transform="translate(${jx},28) scale(.6)">${jugnu({ id: 'j' })}</g>
<g class="pop"><rect x="${bx}" y="34" width="${bw}" height="30" rx="15" fill="${C.pill}"/><path d="M${r2(bx + bw - 22)},62 l20,10 l-8,-14Z" fill="${C.pill}"/>
${T(q.bubble, { x: r2(bx + 13), y: 53.4, font: 'bodyBold', size: 12, fill: C.onPill })}</g>
${frame(W, H, 22)}`;
  const css = `${jugnuCss}${CSS.nudge}${CSS.blob}
.pop{animation:pop 5s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 100%}
@keyframes pop{0%,8%{transform:scale(0)}14%,86%{transform:scale(1)}92%,100%{transform:scale(0)}}`;
  write('quest.svg', svg({ w: W, h: H, css, defs: `${jugnuDefs('j')}${clip('qc', W, H, 22)}`, body, title: `${q.title} — ${q.desc}` }));
}

// ---------------------------------------------------------------- social pills
function buildSocials() {
  for (const s of socials) {
    const size = 12.6, h = 38;
    const w = Math.ceil(textWidth(s.label, { font: 'bodyBold', size }) + 52);
    const body = `<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${h / 2 - 0.75}" fill="${C.paper}" stroke="${C.line}" stroke-width="1.5"/>
${icon(s.icon, 15, 11, 16, s.color)}
${T(s.label, { x: 39, y: 23.6, font: 'bodyBold', size, fill: C.ink })}`;
    write(`social-${s.id}.svg`, svg({ w, h, body, title: s.label }));
  }
}

// ---------------------------------------------------------------- footer
function buildFooter() {
  const H = 164, f = profile.footer;
  const wave = (amp, y, ph) => {
    let d = `M-220,${y}`;
    for (let x = -220; x <= W + 220; x += 110) d += ` q27.5,${-amp} 55,0 t55,0`;
    return `<path class="wv" style="animation-delay:-${ph}s" d="${d} V${H} H-220Z"/>`;
  };
  const t = slab(f.highlight, { x: 34, y: 76, size: 27, rot: -1.6 });
  const body = `
<g clip-path="url(#fc)">
  <rect width="${W}" height="${H}" fill="${C.lav}"/>
  <g fill="${C.lav2}" opacity=".55">${wave(12, 118, 0)}</g>
  <g fill="${C.purple3}" opacity=".16">${wave(9, 134, 1.7)}</g>
  <g fill="${C.purple3}" opacity=".2">${wave(7, 148, 3.1)}</g>
  <g transform="translate(702,18) scale(.56)">${jugnu({ id: 'j', mood: 'sleep' })}</g>
  ${['z', 'z', 'Z'].map((z, i) => `<g class="zz" style="animation-delay:${i * 0.8}s">${T(z, { x: 806 + i * 12, y: 44 - i * 11, font: 'display', size: 12 + i * 4, fill: C.ink })}</g>`).join('')}
</g>
${t.svg}
${T(f.title, { x: r2(34 + t.w + 12), y: 76, font: 'display', size: 27, fill: C.ink })}
${T(f.sub, { x: 36, y: 112, font: 'body', size: 14.2, fill: C.ink2 })}`;
  const css = `${jugnuCss}${CSS.slab}
.wv{animation:wv 7s linear infinite}@keyframes wv{from{transform:translateX(0)}to{transform:translateX(110px)}}
.zz{animation:zz 2.4s ease-in-out infinite;opacity:0}@keyframes zz{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}`;
  write('footer.svg', svg({ w: W, h: H, css, defs: `${jugnuDefs('j')}${clip('fc', W, H, 24)}`, body, title: `${f.highlight} ${f.title} ${f.sub}` }));
}

// ---------------------------------------------------------------- the companion on his own (for reuse elsewhere)
function buildCompanion() {
  const S = 280;
  const body = `<circle cx="${S / 2}" cy="${S / 2}" r="${S / 2 - 6}" fill="${C.lav}"/><g transform="translate(20,14)">${jugnu({ id: 'j' })}</g>`;
  write('jugnu.svg', svg({ w: S, h: S, css: jugnuCss, defs: jugnuDefs('j'), body, title: `${companion.name}, ${companion.role}` }));
}

// ---------------------------------------------------------------- run
fs.rmSync(path.join(ROOT, 'assets', 'ui'), { recursive: true, force: true });
buildHero();
buildStats();
buildHeaders();
buildFlagship();
await buildShots();
await buildCards(projects, 'project', 'B');
await buildCards(work, 'work', 'W');
buildHonors();
buildStack();
buildQuest();
buildSocials();
buildFooter();
buildCompanion();
const out = fs.readdirSync(path.join(ROOT, 'assets', 'ui'));
console.log(out.map((f) => `${f.padEnd(28)} ${(fs.statSync(path.join(ROOT, 'assets', 'ui', f)).size / 1024).toFixed(1)} KB`).join('\n'));
