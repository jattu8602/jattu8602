// Generates every animated SVG the profile README uses into assets/ui/.
//
//   cd scripts && npm install && npm run build
//
// All text is outlined to paths with the fonts in node_modules, so the art renders identically on
// every device. Animation is plain CSS inside each SVG (GitHub serves README images as <img>, which
// rules out scripts and external files). Edit src/data.mjs to change content, then rebuild.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import * as si from 'simple-icons';
import { C, T, ROOT, textWidth, paragraph, chipRow, svg, write, r2 } from './src/lib.mjs';
import { hero as heroChar, heroCss, heroDefs, chip as mascot, chipCss } from './src/character.mjs';
import { profile, stats, projects, honors, stack, socials, sections, flagship, shots, work } from './src/data.mjs';

const W = 880;

// ---------------------------------------------------------------- shared bits
const panelDefs = (id, w, h, r = 20) => `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`;

const arrow = (x, y, s, color, sw = 1.8) =>
  `<path d="M${x},${y + s} L${x + s},${y} M${x + s * 0.25},${y} H${x + s} V${y + s * 0.75}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

function brandColor(hex) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.3 ? C.text : `#${hex}`;
}

function icon(slug, x, y, size, color) {
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const ic = si[key];
  if (!ic) throw new Error(`Unknown icon: ${slug}`);
  return `<path transform="translate(${x},${y}) scale(${r2(size / 24)})" d="${ic.path}" fill="${color ?? brandColor(ic.hex)}"/>`;
}

async function logoData(file) {
  const buf = await sharp(path.join(ROOT, 'assets', 'logos', file), { animated: false })
    .resize(112, 112, { fit: 'contain', background: '#ffffff' })
    .flatten({ background: '#ffffff' })
    .webp({ quality: 84 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

// ---------------------------------------------------------------- hero banner
function buildHero() {
  const H = 400;
  const nameSize = Math.min(60, (436 / textWidth(profile.last, { font: 'display', size: 100 })) * 100);
  const y1 = 158, y2 = r2(y1 + nameSize * 1.06);

  // typed role line
  const phrases = profile.roles;
  const N = phrases.length, win = 100 / N, mono = { font: 'mono', size: 14 };
  const pillX = 44, pillY = y2 + 22, pillH = 34, textX = pillX + 34;
  const pillW = r2(Math.max(...phrases.map((p) => textWidth(p, mono))) + 34 + 26);
  let typeCss = '', typed = '';
  phrases.forEach((p, i) => {
    const w = r2(textWidth(p, mono) + 4);
    const a = r2(i * win), b = r2(a + win * 0.34), c = r2(a + win * 0.86), d = r2(a + win);
    typeCss += `@keyframes ty${i}{0%,${a}%{transform:translateX(0)}${b}%,${c}%{transform:translateX(${w}px)}${d}%,100%{transform:translateX(0)}}`;
    const vis = [i === 0 ? '0%{opacity:1}' : `0%{opacity:0}${a}%{opacity:1}`, i === N - 1 ? '100%{opacity:1}' : `${d}%{opacity:0}100%{opacity:0}`].join('');
    typeCss += `@keyframes vs${i}{${vis}}`;
    typeCss += `.ty${i}{animation:ty${i} ${N * 4}s steps(${p.length}) infinite}.vs${i}{animation:vs${i} ${N * 4}s steps(1) infinite}`;
    typed += `<g class="vs${i}">${T(p, { x: textX, y: pillY + 22, ...mono, fill: C.text })}
      <g class="ty${i}"><rect x="${textX}" y="${pillY + 4}" width="${pillW}" height="${pillH - 8}" fill="${C.panel}"/><rect class="blink" x="${textX + 1}" y="${pillY + 9}" width="8" height="16" rx="1.5" fill="${C.orange}"/></g></g>`;
  });

  const floaters = [['{ }', 500, 318, 0], ['</>', 806, 300, 1.4], ['=>', 520, 170, 2.6], ['0x1F', 790, 84, 3.8], ['fn()', 488, 240, 5]]
    .map(([t, x, y, d]) => `<g class="float" style="animation-delay:-${d}s">${T(t, { x, y, font: 'monoBold', size: 13, fill: C.text })}</g>`).join('');

  const speed = Array.from({ length: 9 }, (_, i) => {
    const y = 40 + i * 42, len = 70 + ((i * 53) % 90);
    return `<rect class="spd" style="animation-delay:-${r2((i * 0.67) % 3)}s;animation-duration:${r2(2.2 + (i % 4) * 0.5)}s" x="900" y="${y}" width="${len}" height="${i % 3 === 0 ? 2.5 : 1.2}" rx="1" fill="${i % 2 ? C.orange : C.text}"/>`;
  }).join('');

  const vertical = [...profile.verticalJp].map((ch, i) => T(ch, { x: 857, y: 138 + i * 19, font: 'jp', size: 13, fill: C.text, anchor: 'middle', attrs: 'opacity=".55"' })).join('');

  const css = `
${heroCss}${chipCss}${typeCss}
.blink{animation:blink 1s steps(2) infinite}@keyframes blink{0%{opacity:1}100%{opacity:0}}
.rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}.rise.b{animation-delay:.12s}
@keyframes rise{from{transform:translateY(74px)}to{transform:translateY(0)}}
.fade{animation:fade 1s ease-out .5s both}@keyframes fade{from{opacity:0}to{opacity:1}}
.ring{animation:spin 50s linear infinite;transform-origin:676px 214px}.ring.r{animation-duration:16s;animation-direction:reverse}
@keyframes spin{to{transform:rotate(360deg)}}
.sun{animation:sun 6s ease-in-out infinite;transform-origin:676px 214px}@keyframes sun{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
.spd{animation:spd 2.6s linear infinite;opacity:.0}
@keyframes spd{0%{transform:translateX(0);opacity:0}15%{opacity:.32}85%{opacity:.32}100%{transform:translateX(-440px);opacity:0}}
.float{animation:flt 6.4s ease-in-out infinite;opacity:0}
@keyframes flt{0%{transform:translateY(16px);opacity:0}25%{opacity:.75}75%{opacity:.75}100%{transform:translateY(-26px);opacity:0}}
.pulse{animation:pulse 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(3.2);opacity:0}}
.scan{animation:scan 7s linear infinite}@keyframes scan{from{transform:translateY(-90px)}to{transform:translateY(410px)}}
.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,-2.5px)}}
`;

  const defs = `
${heroDefs}${panelDefs('hc', W, H, 24)}
<linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d0d15"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
<linearGradient id="hsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.amber}"/><stop offset=".55" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.hot}"/></linearGradient>
<radialGradient id="hglow" cx="676" cy="214" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.orange}" stop-opacity=".30"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>
<pattern id="hdots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2.3" fill="${C.ink}"/></pattern>
<linearGradient id="hfade" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
<mask id="hmask"><circle cx="676" cy="214" r="146" fill="url(#hfade)"/></mask>
<pattern id="hgrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#ffffff" stroke-opacity=".035"/></pattern>
<linearGradient id="hscan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".045"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="hn1"><rect x="30" y="${y1 - nameSize}" width="500" height="${nameSize + 8}"/></clipPath>
<clipPath id="hn2"><rect x="30" y="${y2 - nameSize}" width="500" height="${nameSize + 8}"/></clipPath>
<clipPath id="hpill"><rect x="${pillX + 1}" y="${pillY + 1}" width="${pillW - 2}" height="${pillH - 2}" rx="9"/></clipPath>
<linearGradient id="hname" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>
`;

  const body = `
<g clip-path="url(#hc)">
  <rect width="${W}" height="${H}" fill="url(#hbg)"/>
  <rect width="${W}" height="${H}" fill="url(#hgrid)"/>
  <rect width="${W}" height="${H}" fill="url(#hglow)"/>
  ${speed}
  <g class="sun"><circle cx="676" cy="214" r="146" fill="url(#hsun)"/><rect x="530" y="68" width="292" height="292" fill="url(#hdots)" mask="url(#hmask)"/></g>
  <circle class="ring" cx="676" cy="214" r="162" fill="none" stroke="${C.orange}" stroke-width="2" stroke-dasharray="2 13" stroke-linecap="round" opacity=".8"/>
  <circle class="ring r" cx="676" cy="214" r="176" fill="none" stroke="${C.text}" stroke-width="1.2" stroke-dasharray="70 483" stroke-linecap="round" opacity=".55"/>
  ${floaters}
  <g transform="translate(506,16) scale(.94)">${heroChar()}</g>
  <g transform="translate(474,44) scale(.58)">${mascot()}</g>
  ${vertical}
  <rect x="850" y="112" width="14" height="2" fill="${C.orange}"/>

  <!-- status -->
  <rect x="44" y="40" width="${r2(textWidth(profile.status, { font: 'monoBold', size: 10.5, ls: 1.4 }) + 42)}" height="26" rx="13" fill="${C.panel}" stroke="${C.line}"/>
  <circle class="pulse" cx="60" cy="53" r="4" fill="#3ddc84"/><circle cx="60" cy="53" r="4" fill="#3ddc84"/>
  ${T(profile.status, { x: 72, y: 57, font: 'monoBold', size: 10.5, fill: C.text, ls: 1.4 })}
  ${T(profile.nameJp, { x: 46, y: 100, font: 'jp', size: 13, fill: C.mute, ls: 2 })}

  <!-- name -->
  <g clip-path="url(#hn1)"><g class="rise">${T(profile.first, { x: 42, y: y1, font: 'display', size: nameSize, fill: C.text })}</g></g>
  <g clip-path="url(#hn2)"><g class="rise b">${T(profile.last, { x: 42, y: y2, font: 'display', size: nameSize, fill: 'url(#hname)' })}</g></g>

  <!-- typed role -->
  <g class="fade">
    <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="10" fill="${C.panel}" stroke="${C.line}"/>
    ${T('>', { x: pillX + 14, y: pillY + 22, font: 'monoBold', size: 14, fill: C.orange })}
    <g clip-path="url(#hpill)">${typed}</g>
    ${T(profile.meta, { x: 46, y: pillY + 64, font: 'mono', size: 10.5, fill: C.mute, ls: 1.2 })}
  </g>

  <!-- cta -->
  <g class="fade">
    <rect x="44" y="340" width="${r2(textWidth(profile.site, { font: 'monoBold', size: 12 }) + 56)}" height="34" rx="17" fill="${C.orange}"/>
    ${T(profile.site, { x: 62, y: 361.5, font: 'monoBold', size: 12, fill: C.ink })}
    <g class="nudge">${arrow(r2(textWidth(profile.site, { font: 'monoBold', size: 12 }) + 72), 352, 9, C.ink, 2.2)}</g>
  </g>

  <rect class="scan" width="${W}" height="90" fill="url(#hscan)"/>
  <!-- frame -->
  <path d="M16,34 V16 H34 M${W - 34},16 H${W - 16} V34 M${W - 16},${H - 34} V${H - 16} H${W - 34} M34,${H - 16} H16 V${H - 34}" fill="none" stroke="${C.orange}" stroke-width="2" stroke-linecap="round" opacity=".9"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="none" stroke="${C.line}"/>`;

  write('hero.svg', svg({ w: W, h: H, css, defs, body, title: `${profile.first} ${profile.last} — ${profile.roles[0]}` }));
}

// ---------------------------------------------------------------- stats strip
function buildStats() {
  const H = 112, n = stats.length, cw = W / n;
  let body = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="${C.panel}" stroke="${C.line}"/>`;
  stats.forEach((s, i) => {
    const cx = cw * i + cw / 2;
    if (i) body += `<rect x="${cw * i}" y="26" width="1" height="${H - 52}" fill="${C.line}"/>`;
    body += `<g class="num" style="animation-delay:${r2(i * 0.75)}s">${T(s.value, { x: cx, y: 56, font: 'display', size: 28, fill: 'url(#sg)', anchor: 'middle' })}</g>`;
    body += T(s.label.toUpperCase(), { x: cx, y: 80, font: 'mono', size: 10, fill: C.mute, anchor: 'middle', ls: 1.3 });
    body += `<rect x="${r2(cx - 22)}" y="93" width="44" height="2" rx="1" fill="${C.line}"/><rect class="bar" style="animation-delay:${r2(i * 0.75)}s" x="${r2(cx - 22)}" y="93" width="44" height="2" rx="1" fill="${C.orange}"/>`;
  });
  const css = `
.num{animation:num 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes num{0%,30%,100%{transform:scale(1)}12%{transform:scale(1.1)}}
.bar{animation:bar 3s ease-in-out infinite;transform-box:fill-box;transform-origin:left}
@keyframes bar{0%{transform:scaleX(0)}30%,80%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}`;
  const defs = `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.amber}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>`;
  write('stats.svg', svg({ w: W, h: H, css, defs, body, title: stats.map((s) => `${s.value} ${s.label}`).join(', ') }));
}

// ---------------------------------------------------------------- section headers
function buildHeaders() {
  const H = 56;
  sections.forEach((s, i) => {
    const idx = String(i + 1).padStart(2, '0');
    const tw = textWidth(s.title, { font: 'displayBold', size: 18 });
    const jpX = 84 + tw + 16, jpW = textWidth(s.jp, { font: 'jp', size: 14 });
    const lineX = r2(jpX + jpW + 22), lineEnd = W - 112;
    const eq = Array.from({ length: 9 }, (_, k) =>
      `<rect class="eq" style="animation-delay:-${r2(k * 0.17)}s" x="${W - 96 + k * 8}" y="16" width="4" height="24" rx="2" fill="${k % 3 === 0 ? C.orange : C.dim}"/>`).join('');
    const body = `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${C.panel}" stroke="${C.line}"/>
<path d="M16,.5 H62 L50,${H - 0.5} H16 A15.5,15.5 0 0 1 .5,${H - 16} V16 A15.5,15.5 0 0 1 16,.5Z" fill="${C.orange}"/>
${T(idx, { x: 30, y: 35, font: 'display', size: 17, fill: C.ink, anchor: 'middle' })}
${T(s.title, { x: 84, y: 35, font: 'displayBold', size: 18, fill: C.text })}
${T(s.jp, { x: jpX, y: 34.5, font: 'jp', size: 14, fill: C.mute })}
<rect x="${lineX}" y="27.5" width="${r2(lineEnd - lineX)}" height="1" fill="${C.line}"/>
<clipPath id="lc"><rect x="${lineX}" y="20" width="${r2(lineEnd - lineX)}" height="16"/></clipPath>
<g clip-path="url(#lc)"><rect class="run" x="${lineX - 60}" y="26.5" width="60" height="3" rx="1.5" fill="url(#lg)"/></g>
${eq}`;
    const css = `
.eq{animation:eq 1.3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes eq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
.run{animation:run 3.4s cubic-bezier(.6,0,.4,1) infinite}@keyframes run{from{transform:translateX(0)}to{transform:translateX(${r2(lineEnd - lineX + 60)}px)}}`;
    const defs = `<linearGradient id="lg"><stop offset="0" stop-color="${C.orange}" stop-opacity="0"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>`;
    write(`h-${s.id}.svg`, svg({ w: W, h: H, css, defs, body, title: s.title }));
  });
}

// ---------------------------------------------------------------- flagship banner
function buildFlagship() {
  const H = 268, f = flagship, acc = C.hot;
  const lead = paragraph(f.lead, { x: 32, y: 128, width: 500, lineHeight: 20.5, maxLines: 4, font: 'body', size: 13.6, fill: '#c6c3d4' });
  const nameW = textWidth(f.name, { font: 'display', size: 34 });
  const linkW = textWidth(f.link, { font: 'monoBold', size: 11.5 });
  const chips = chipRow(f.tech, { x: 32 + linkW + 62, y: 218, h: 26, size: 10.5, fg: C.text, bg: C.panel2, stroke: C.line, maxWidth: 400 });
  const gx = 588, gw = 130, gh = 96;
  const facts = f.facts.map((s, i) => {
    const x = gx + (i % 2) * (gw + 12), y = 36 + Math.floor(i / 2) * (gh + 12);
    return `<rect x="${x}" y="${y}" width="${gw}" height="${gh}" rx="14" fill="${C.ink}" fill-opacity=".55" stroke="${C.line}"/>
<g class="num" style="animation-delay:${r2(i * 0.7)}s">${T(s.value, { x: x + 16, y: y + 50, font: 'display', size: 30, fill: 'url(#fg)' })}</g>
${T(s.label.toUpperCase(), { x: x + 16, y: y + 74, font: 'mono', size: 8.6, fill: C.mute, ls: 0.9 })}`;
  }).join('');
  const body = `
<g clip-path="url(#fc)">
  <rect width="${W}" height="${H}" fill="${C.panel}"/>
  <circle class="glow" cx="${W - 120}" cy="20" r="300" fill="url(#fglow)"/>
  <circle class="glow g2" cx="60" cy="${H + 40}" r="220" fill="url(#fglow2)"/>
</g>
<path class="tw" d="M32,45 l5,-5 l5,5 l-5,5Z" fill="${acc}"/>
${T(f.tag.toUpperCase(), { x: 52, y: 49, font: 'monoBold', size: 10.2, fill: acc, ls: 1.5 })}
${T(f.name, { x: 32, y: 96, font: 'display', size: 34, fill: C.text })}
${T(f.jp, { x: 32 + nameW + 16, y: 94, font: 'jp', size: 16, fill: C.dim })}
${lead.svg}
<rect x="32" y="218" width="${r2(linkW + 50)}" height="26" rx="13" fill="${acc}"/>
${T(f.link, { x: 46, y: 235, font: 'monoBold', size: 11.5, fill: C.ink })}
<g class="nudge">${arrow(r2(46 + linkW + 10), 226.5, 8, C.ink, 2)}</g>
${chips.svg}
${facts}
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="22" fill="none" stroke="${C.line}"/>
<rect class="trace" x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="22" fill="none" stroke="${acc}" stroke-width="1.8" pathLength="100" stroke-dasharray="7 93" stroke-linecap="round"/>`;
  const css = `
.trace{animation:trace 9s linear infinite}@keyframes trace{to{stroke-dashoffset:-100}}
.glow{animation:glow 6s ease-in-out infinite}.g2{animation-delay:-3s}@keyframes glow{0%,100%{opacity:.5}50%{opacity:1}}
.num{animation:num 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:left center}@keyframes num{0%,30%,100%{transform:scale(1)}12%{transform:scale(1.08)}}
.tw{animation:tw 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tw{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.25)}}
.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,-2.5px)}}`;
  const defs = `${panelDefs('fc', W, H, 22)}
<radialGradient id="fglow"><stop offset="0" stop-color="${acc}" stop-opacity=".26"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient>
<radialGradient id="fglow2"><stop offset="0" stop-color="${C.orange}" stop-opacity=".16"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>
<linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.amber}"/><stop offset="1" stop-color="${acc}"/></linearGradient>`;
  write('flagship.svg', svg({ w: W, h: H, css, defs, body, title: `${f.name} — ${f.lead}` }));
}

// ---------------------------------------------------------------- framed screenshots
async function buildShots() {
  const CW = 430, BAR = 28, IH = 269, CAP = 62, CH = BAR + IH + CAP;
  for (const [i, s] of shots.entries()) {
    const acc = C[s.accent];
    const buf = await sharp(path.join(ROOT, 'assets', 'shots', s.file)).resize(CW * 2, IH * 2, { fit: 'cover', position: 'top' }).webp({ quality: 74 }).toBuffer();
    const urlW = textWidth(s.url, { font: 'mono', size: 9 });
    const idx = `${String(i + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`;
    const body = `
<g clip-path="url(#sc)">
  <rect width="${CW}" height="${CH}" fill="${C.panel}"/>
  <rect width="${CW}" height="${BAR}" fill="${C.panel2}"/>
  <circle cx="18" cy="14" r="3.6" fill="${C.hot}"/><circle cx="30" cy="14" r="3.6" fill="${C.amber}"/><circle cx="42" cy="14" r="3.6" fill="${C.cyan}"/>
  <rect x="58" y="6.5" width="${r2(urlW + 22)}" height="15" rx="7.5" fill="${C.ink}"/>
  ${T(s.url, { x: 69, y: 17.2, font: 'mono', size: 9, fill: C.mute })}
  <image href="data:image/webp;base64,${buf.toString('base64')}" x="0" y="${BAR}" width="${CW}" height="${IH}" preserveAspectRatio="xMidYMin slice"/>
  <rect class="sheen" x="-120" y="${BAR}" width="90" height="${IH}" fill="url(#sh)"/>
  <rect x="0" y="${BAR + IH}" width="${CW}" height="1" fill="${C.line}"/>
</g>
<path class="tw" d="M18,${BAR + IH + 22} l4.5,-4.5 l4.5,4.5 l-4.5,4.5Z" fill="${acc}"/>
${T(s.title, { x: 36, y: BAR + IH + 26.5, font: 'displayBold', size: 12.6, fill: C.text })}
${T(idx, { x: CW - 18, y: BAR + IH + 26, font: 'mono', size: 9, fill: C.dim, anchor: 'end', ls: 0.6 })}
${T(s.sub, { x: 18, y: BAR + IH + 46.5, font: 'body', size: 11.6, fill: C.mute })}
<rect x=".5" y=".5" width="${CW - 1}" height="${CH - 1}" rx="18" fill="none" stroke="${C.line}"/>
<rect class="trace" x=".75" y=".75" width="${CW - 1.5}" height="${CH - 1.5}" rx="18" fill="none" stroke="${acc}" stroke-width="1.6" pathLength="100" stroke-dasharray="8 92" stroke-linecap="round"/>`;
    const css = `
.trace{animation:trace 8s linear infinite;animation-delay:-${r2(i * 1.3)}s}@keyframes trace{to{stroke-dashoffset:-100}}
.sheen{animation:sheen 7s ease-in-out infinite;animation-delay:${r2(i * 1.1)}s}@keyframes sheen{0%,70%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(${CW + 260}px) skewX(-14deg)}}
.tw{animation:tw 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tw{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.25)}}`;
    const defs = `${panelDefs('sc', CW, CH, 18)}<linearGradient id="sh"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    write(`shot-${s.id}.svg`, svg({ w: CW, h: CH, css, defs, body, title: `${s.title} — ${s.sub}` }));
  }
}

// ---------------------------------------------------------------- project cards
async function buildCards(list, prefix) {
  const CW = 430, CH = 244;
  for (const [i, p] of list.entries()) {
    const acc = C[p.accent];
    const idx = String(i + 1).padStart(2, '0');
    const logo = p.logo
      ? `<rect x="22" y="22" width="54" height="54" rx="14" fill="#fff"/><image href="${await logoData(p.logo)}" x="25" y="25" width="48" height="48" clip-path="url(#lg${i})"/>`
      : `<rect x="22" y="22" width="54" height="54" rx="14" fill="${acc}"/>${T(p.name[0], { x: 49, y: 59, font: 'display', size: 28, fill: C.ink, anchor: 'middle' })}`;
    const desc = paragraph(p.desc, { x: 22, y: 108, width: CW - 46, lineHeight: 19.5, maxLines: 3, font: 'body', size: 13.2, fill: '#c6c3d4' });
    const linkW = textWidth(p.linkLabel, { font: 'monoBold', size: 10.5 });
    const chips = chipRow(p.tech, { x: 22, y: 200, h: 22, size: 10, fg: C.text, bg: C.panel2, stroke: C.line, maxWidth: CW - 44 });
    const body = `
<g clip-path="url(#cc)">
  <rect width="${CW}" height="${CH}" fill="${C.panel}"/>
  <circle class="glow" cx="${CW - 30}" cy="10" r="150" fill="url(#cg)"/>
  ${T(idx, { x: CW - 22, y: 58, font: 'display', size: 34, fill: 'none', anchor: 'end', attrs: `stroke="${acc}" stroke-opacity=".5" stroke-width="1.2"` })}
</g>
<g class="bob">${logo}</g>
${T(p.tag.toUpperCase(), { x: 90, y: 42, font: 'monoBold', size: 9.8, fill: acc, ls: 1.4 })}
${T(p.name, { x: 90, y: 68, font: 'displayBold', size: 19, fill: C.text })}
${desc.svg}
<path d="M22,${178} l5,-5 l5,5 l-5,5Z" fill="${acc}" class="tw"/>
${T(p.metric, { x: 40, y: 182.5, font: 'bodyBold', size: 12.2, fill: C.text })}
${T(p.linkLabel, { x: CW - 38, y: 182.5, font: 'monoBold', size: 10.5, fill: acc, anchor: 'end' })}
<g class="nudge">${arrow(CW - 31, 174, 8, acc)}</g>
${chips.svg}
<rect x=".5" y=".5" width="${CW - 1}" height="${CH - 1}" rx="20" fill="none" stroke="${C.line}"/>
<rect class="trace" x=".75" y=".75" width="${CW - 1.5}" height="${CH - 1.5}" rx="20" fill="none" stroke="${acc}" stroke-width="1.8" pathLength="100" stroke-dasharray="9 91" stroke-linecap="round"/>`;
    const css = `
.trace{animation:trace 7s linear infinite;animation-delay:-${r2(i * 1.15)}s}@keyframes trace{to{stroke-dashoffset:-100}}
.glow{animation:glow 5s ease-in-out infinite;animation-delay:-${r2(i * 0.8)}s}@keyframes glow{0%,100%{opacity:.55}50%{opacity:1}}
.bob{animation:bob 4s ease-in-out infinite;animation-delay:-${r2(i * 0.6)}s}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.tw{animation:tw 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tw{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.25)}}
.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,-2.5px)}}`;
    const defs = `${panelDefs('cc', CW, CH, 20)}<clipPath id="lg${i}"><rect x="25" y="25" width="48" height="48" rx="11"/></clipPath>
<radialGradient id="cg"><stop offset="0" stop-color="${acc}" stop-opacity=".22"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient>`;
    write(`${prefix}-${p.id}.svg`, svg({ w: CW, h: CH, css, defs, body, title: `${p.name} — ${p.desc}` }));
  }
}

// ---------------------------------------------------------------- honors ("battle record")
function buildHonors() {
  const rowH = 64, padY = 14, H = honors.length * rowH + padY * 2, cycle = honors.length * 2.2;
  let rows = '', css = '';
  honors.forEach((h, i) => {
    const y = padY + i * rowH, acc = C[h.accent];
    const a = r2((i / honors.length) * 100), b = r2(((i + 1) / honors.length) * 100);
    const kf = [i === 0 ? '0%{opacity:1}' : `0%{opacity:0}${a}%{opacity:1}`, i === honors.length - 1 ? '100%{opacity:1}' : `${b}%{opacity:0}100%{opacity:0}`].join('');
    css += `@keyframes hr${i}{${kf}}.hr${i}{animation:hr${i} ${cycle}s steps(1) infinite}`;
    rows += `
<g class="hr${i}"><rect x="8" y="${y + 4}" width="${W - 16}" height="${rowH - 8}" rx="12" fill="${acc}" fill-opacity=".09"/>
  <rect x="8" y="${y + 4}" width="4" height="${rowH - 8}" rx="2" fill="${acc}"/>
  <path class="cur" d="M${W - 40},${y + rowH / 2 - 7} l-11,7 l11,7Z" fill="${acc}"/></g>
${i ? `<rect x="28" y="${y}" width="${W - 56}" height="1" fill="${C.line}" opacity=".7"/>` : ''}
<g transform="rotate(-4 ${88} ${y + rowH / 2})">
  <rect x="28" y="${y + 13}" width="120" height="${rowH - 26}" rx="8" fill="${C.ink}" stroke="${acc}" stroke-width="2"/>
  ${T(h.rank, { x: 88, y: y + rowH / 2 + 5.5, font: 'display', size: textWidth(h.rank, { font: 'display', size: 15 }) > 100 ? 11.5 : 15, fill: acc, anchor: 'middle' })}
</g>
${T(h.title, { x: 172, y: y + 28, font: 'bodyBold', size: 15, fill: C.text })}
${T(h.detail, { x: 172, y: y + 47, font: 'body', size: 12.4, fill: C.mute })}
${T(h.field.toUpperCase(), { x: W - 64, y: y + rowH / 2 + 4, font: 'mono', size: 10, fill: C.dim, anchor: 'end', ls: 1.2 })}`;
  });
  css += `.cur{animation:cur .8s ease-in-out infinite}@keyframes cur{0%,100%{transform:translateX(0)}50%{transform:translateX(-5px)}}`;
  const body = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="${C.panel}" stroke="${C.line}"/>${rows}`;
  write('honors.svg', svg({ w: W, h: H, css, body, title: honors.map((h) => `${h.rank}: ${h.title}`).join('; ') }));
}

// ---------------------------------------------------------------- tech stack ("loadout")
function buildStack() {
  const rowH = 50, padY = 16, H = stack.length * rowH + padY * 2, x0 = 176;
  let body = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="${C.panel}" stroke="${C.line}"/><rect x="156" y="${padY + 6}" width="1" height="${H - padY * 2 - 12}" fill="${C.line}"/>`;
  let k = 0;
  stack.forEach((g, gi) => {
    const y = padY + gi * rowH;
    body += T(g.group.toUpperCase(), { x: 26, y: y + 23, font: 'monoBold', size: 10.2, fill: C.orange, ls: 1.4 });
    body += T(g.jp, { x: 26, y: y + 38, font: 'jp', size: 10, fill: C.dim });
    let x = x0;
    for (const [name, slug] of g.items) {
      const tw = textWidth(name, { font: 'bodyBold', size: 12.4 });
      const w = r2(tw + (slug ? 42 : 22));
      body += `<g class="tile" style="animation-delay:${r2(k * 0.13)}s">
  <rect x="${x}" y="${y + 8}" width="${w}" height="34" rx="10" fill="${C.panel2}" stroke="${C.line}"/>
  ${slug ? icon(slug, x + 10, y + 17, 16) : ''}
  ${T(name, { x: x + (slug ? 32 : 11), y: y + 29.5, font: 'bodyBold', size: 12.4, fill: C.text })}</g>`;
      x += w + 6; k++;
    }
    if (x > W - 14) throw new Error(`Stack row "${g.group}" overflows (${x})`);
  });
  const dur = r2(k * 0.13 + 2.4);
  const css = `.tile{animation:tile ${dur}s ease-in-out infinite}@keyframes tile{0%,${r2((0.7 / dur) * 100)}%,100%{transform:translateY(0)}${r2((0.3 / dur) * 100)}%{transform:translateY(-5px)}}`;
  write('stack.svg', svg({ w: W, h: H, css, body, title: 'Tech stack: ' + stack.map((g) => `${g.group}: ${g.items.map((it) => it[0]).join(', ')}`).join(' · ') }));
}

// ---------------------------------------------------------------- open source quest
function buildQuest() {
  const H = 176, q = profile.quest;
  const dots = Array.from({ length: 84 }, (_, i) => {
    const col = i % 14, row = Math.floor(i / 14);
    const on = (i * 7 + row * 3) % 5 === 0;
    return `<circle ${on ? `class="node" style="animation-delay:-${r2((i * 0.37) % 4)}s"` : ''} cx="${r2(520 + col * 17 + (row % 2) * 8)}" cy="${30 + row * 22}" r="${on ? 2.6 : 1.6}" fill="${on ? C.cyan : C.line}"/>`;
  }).join('');
  const desc = paragraph(q.desc, { x: 30, y: 96, width: 440, lineHeight: 19.5, font: 'body', size: 13.4, fill: '#c6c3d4', maxLines: 2 });
  const btnW = r2(textWidth(q.cta, { font: 'monoBold', size: 11.5, ls: 0.8 }) + 52);
  const bub = q.bubble, bw = r2(textWidth(bub, { font: 'monoBold', size: 11 }) + 24);
  const body = `
<g clip-path="url(#qc)">
  <rect width="${W}" height="${H}" fill="${C.panel}"/>
  <rect x="480" width="400" height="${H}" fill="url(#qg)"/>
  ${dots}
</g>
${T(q.label.toUpperCase(), { x: 30, y: 38, font: 'monoBold', size: 10.2, fill: C.cyan, ls: 1.6 })}
${T(q.jp, { x: 30 + textWidth(q.label.toUpperCase(), { font: 'monoBold', size: 10.2, ls: 1.6 }) + 12, y: 38, font: 'jp', size: 12, fill: C.mute })}
${T(q.title, { x: 30, y: 70, font: 'displayBold', size: 21, fill: C.text })}
${desc.svg}
<rect x="30" y="128" width="${btnW}" height="30" rx="15" fill="${C.cyan}"/>
${T(q.cta, { x: 46, y: 147, font: 'monoBold', size: 11.5, fill: C.ink, ls: 0.8 })}
<g class="nudge">${arrow(30 + btnW - 24, 139, 8, C.ink, 2)}</g>
<g transform="translate(726,52) scale(.96)">${mascot()}</g>
<g class="pop"><rect x="${r2(716 - bw)}" y="38" width="${bw}" height="28" rx="14" fill="${C.text}"/><path d="M${r2(716 - 18)},64 l16,10 l-6,-12Z" fill="${C.text}"/>
${T(bub, { x: r2(716 - bw + 12), y: 56, font: 'monoBold', size: 11, fill: C.ink })}</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="none" stroke="${C.line}"/>`;
  const css = `${chipCss}
.node{animation:node 4s ease-in-out infinite}@keyframes node{0%,100%{opacity:.15}50%{opacity:1}}
.pop{animation:pop 5s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 100%}
@keyframes pop{0%,8%{transform:scale(0)}14%,86%{transform:scale(1)}92%,100%{transform:scale(0)}}
.nudge{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,-2.5px)}}`;
  const defs = `${panelDefs('qc', W, H, 20)}<linearGradient id="qg"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".10"/></linearGradient>`;
  write('quest.svg', svg({ w: W, h: H, css, defs, body, title: `${q.title} — ${q.desc}` }));
}

// ---------------------------------------------------------------- social chips
function buildSocials() {
  for (const s of socials) {
    const size = 12.5, h = 38;
    const w = Math.ceil(textWidth(s.label, { font: 'bodyBold', size }) + 50);
    const body = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="19" fill="${C.panel}" stroke="${C.line}"/>
${icon(s.icon, 14, 11, 16, s.color)}
${T(s.label, { x: 38, y: 23.6, font: 'bodyBold', size, fill: C.text })}`;
    write(`social-${s.id}.svg`, svg({ w, h, body, title: s.label }));
  }
}

// ---------------------------------------------------------------- footer
function buildFooter() {
  const H = 150, f = profile.footer;
  const wave = (amp, y, ph) => {
    let d = `M-220,${y}`;
    for (let x = -220; x <= W + 220; x += 110) d += ` q27.5,${-amp} 55,0 t55,0`;
    return `<path class="wv" style="animation-delay:-${ph}s" d="${d} V${H} H-220Z"/>`;
  };
  const body = `
<g clip-path="url(#fc)">
  <rect width="${W}" height="${H}" fill="${C.panel}"/>
  <g fill="${C.orange}" opacity=".10">${wave(12, 104, 0)}</g>
  <g fill="${C.hot}" opacity=".10">${wave(9, 118, 1.7)}</g>
  <g fill="${C.orange}" opacity=".16">${wave(7, 132, 3.1)}</g>
  <g transform="translate(724,30) scale(.9)">${mascot({ mood: 'sleep', wave: false })}</g>
  ${['z', 'z', 'Z'].map((z, i) => `<g class="zz" style="animation-delay:${i * 0.8}s">${T(z, { x: 816 + i * 11, y: 44 - i * 11, font: 'monoBold', size: 11 + i * 3, fill: C.cyan })}</g>`).join('')}
</g>
${T(f.jp, { x: 36, y: 46, font: 'jp', size: 13, fill: C.orange, ls: 2 })}
${T(f.title, { x: 36, y: 80, font: 'displayBold', size: 22, fill: C.text })}
${T(f.sub, { x: 36, y: 106, font: 'body', size: 13.4, fill: C.mute })}
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="none" stroke="${C.line}"/>`;
  const css = `${chipCss}
.wv{animation:wv 7s linear infinite}@keyframes wv{from{transform:translateX(0)}to{transform:translateX(110px)}}
.zz{animation:zz 2.4s ease-in-out infinite;opacity:0}@keyframes zz{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}`;
  write('footer.svg', svg({ w: W, h: H, css, defs: panelDefs('fc', W, H, 20), body, title: `${f.title} ${f.sub}` }));
}

// ---------------------------------------------------------------- run
fs.rmSync(path.join(ROOT, 'assets', 'ui'), { recursive: true, force: true });
buildHero();
buildStats();
buildHeaders();
buildFlagship();
await buildShots();
await buildCards(projects, 'project');
await buildCards(work, 'work');
buildHonors();
buildStack();
buildQuest();
buildSocials();
buildFooter();
const out = fs.readdirSync(path.join(ROOT, 'assets', 'ui'));
console.log(out.map((f) => `${f.padEnd(28)} ${(fs.statSync(path.join(ROOT, 'assets', 'ui', f)).size / 1024).toFixed(1)} KB`).join('\n'));
