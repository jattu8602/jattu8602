// Original characters, drawn by hand as SVG so every part can be animated.
//   hero()   – the developer: messy dark hair, amber eyes, headphones, hoodie.
//   chip()   – "Chip", a tiny microcontroller spirit (a nod to the ESP32 work).
import { C } from './lib.mjs';

const SKIN = '#ffd9bf', SKIN_SH = '#eeb092', SKIN_DK = '#d98f72';
const HAIR = '#15152a', HAIR_MID = '#25254a', HAIR_HI = '#4a4a8c';
const HOOD = '#1b1b2b', HOOD_HI = '#2a2a44', HOOD_DK = '#11111c';

export const heroCss = `
.ch-breathe{animation:chBreathe 5s ease-in-out infinite;transform-origin:180px 400px}
@keyframes chBreathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.ch-head{animation:chHead 7s ease-in-out infinite;transform-origin:180px 280px}
@keyframes chHead{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.4deg)}}
.ch-eye{animation:chBlink 5.5s infinite;transform-box:fill-box;transform-origin:center}
@keyframes chBlink{0%,43%,47%,90%,94%,100%{transform:scaleY(1)}45%,92%{transform:scaleY(.08)}}
.ch-strand{animation:chSway 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.ch-strand.b{animation-duration:2.6s;animation-delay:-.8s}
@keyframes chSway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(9deg)}}
.ch-bang{animation:chBang 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
@keyframes chBang{0%,100%{transform:skewX(-1.5deg)}50%{transform:skewX(2deg)}}
.ch-glow{animation:chGlow 2.4s ease-in-out infinite}
@keyframes chGlow{0%,100%{opacity:.45}50%{opacity:1}}
.ch-shine{animation:chShine 3s ease-in-out infinite}
@keyframes chShine{0%,100%{opacity:1}50%{opacity:.55}}
`;

export const heroDefs = `
<linearGradient id="chIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3420a"/><stop offset=".5" stop-color="${C.orange}"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
<linearGradient id="chHood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${HOOD_HI}"/><stop offset="1" stop-color="${HOOD}"/></linearGradient>
<clipPath id="chEyeL"><path d="M129,210 C131,194 163,192 168,207 C168,224 135,226 129,210Z"/></clipPath>
<clipPath id="chEyeR"><path d="M231,210 C229,194 197,192 192,207 C192,224 225,226 231,210Z"/></clipPath>
<clipPath id="chFace"><path d="M106,165 C106,215 120,248 150,270 C165,281 172,286 180,286 C188,286 195,281 210,270 C240,248 254,215 254,165 C254,110 225,88 180,88 C135,88 106,110 106,165Z"/></clipPath>
`;

// One eye. `m` mirrors the lash shapes for the right eye; highlights stay on the same side.
function eye(cx, side) {
  const L = side === 'L';
  const clip = L ? 'chEyeL' : 'chEyeR';
  const white = L ? 'M129,210 C131,194 163,192 168,207 C168,224 135,226 129,210Z' : 'M231,210 C229,194 197,192 192,207 C192,224 225,226 231,210Z';
  const lash = L
    ? 'M124,207 C128,188 164,184 172,203 L168,207 C161,194 136,195 129,211 Z'
    : 'M236,207 C232,188 196,184 188,203 L192,207 C199,194 224,195 231,211 Z';
  const lower = L ? 'M134,222 Q149,227 164,219' : 'M226,222 Q211,227 196,219';
  return `<g class="ch-eye">
    <path d="${white}" fill="#fff"/>
    <g clip-path="url(#${clip})">
      <rect x="${cx - 24}" y="190" width="48" height="10" fill="#c9c3d6" opacity=".55"/>
      <ellipse cx="${cx}" cy="209" rx="11.5" ry="14" fill="url(#chIris)"/>
      <ellipse cx="${cx}" cy="209" rx="11.5" ry="14" fill="none" stroke="#5a1f06" stroke-width="2"/>
      <ellipse cx="${cx}" cy="208" rx="5" ry="7.5" fill="#230b05"/>
      <ellipse cx="${cx}" cy="218" rx="6" ry="3" fill="#fff3c4" opacity=".55"/>
      <circle class="ch-shine" cx="${cx - 4.5}" cy="202" r="4" fill="#fff"/>
      <circle cx="${cx + 5}" cy="215" r="1.8" fill="#fff"/>
    </g>
    <path d="${lash}" fill="${HAIR}"/>
    <path d="${lower}" fill="none" stroke="${SKIN_DK}" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
}


// Back hair: alternating valleys and tips joined with curves so the clumps read as swept blades.
function backHair() {
  const pts = [[98, 226], [68, 218], [86, 188], [50, 170], [80, 150], [52, 110], [88, 112], [76, 62], [112, 84], [120, 32], [148, 62],
    [174, 12], [196, 54], [234, 22], [238, 70], [282, 50], [268, 100], [306, 102], [280, 142], [310, 168], [280, 186], [294, 218], [264, 226]];
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const nx = -(y1 - y0), ny = x1 - x0;
    const k = i % 2 === 1 ? -0.22 : 0.16; // bulge out towards the tip, hollow on the way back
    d += ` Q${(mx + nx * k).toFixed(1)},${(my + ny * k).toFixed(1)} ${x1},${y1}`;
  }
  return d + ' L262,165 C258,120 225,95 180,95 C135,95 102,120 98,165Z';
}

export function hero() {
  return `<g class="ch-breathe">
  <g transform="translate(0,-14)">
  <!-- hoodie + shoulders -->
  <path d="M22,440 L22,420 C30,356 84,326 146,312 L180,338 L214,312 C276,326 330,356 338,420 L338,440Z" fill="url(#chHood)"/>
  <path d="M214,312 C276,326 330,356 338,420 L338,440 L300,440 C296,372 262,340 214,326Z" fill="${HOOD_DK}" opacity=".55"/>
  <path d="M338,420 C330,356 276,326 214,312" fill="none" stroke="${C.orange}" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
  <!-- hood folded behind the neck -->
  <path d="M112,322 C116,282 244,282 248,322 C236,350 124,350 112,322Z" fill="${HOOD_DK}"/>
  <!-- neck -->
  <path d="M158,262 L158,312 Q180,332 202,312 L202,262Z" fill="${SKIN_SH}"/>
  <path d="M158,276 Q180,296 202,276 L202,262 L158,262Z" fill="${SKIN_DK}" opacity=".55"/>
  <!-- collar -->
  <path d="M146,312 L180,338 L214,312 L224,318 L180,356 L136,318Z" fill="${HOOD_HI}"/>
  <path d="M136,318 L180,356 L224,318" fill="none" stroke="${HOOD_DK}" stroke-width="2"/>
  <!-- drawstrings -->
  <path d="M166,346 C164,366 162,380 164,398" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linecap="round"/>
  <path d="M194,346 C197,366 198,378 196,392" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linecap="round"/>
  <rect x="161" y="396" width="6" height="11" rx="2" fill="${C.amber}"/>
  <rect x="193" y="390" width="6" height="11" rx="2" fill="${C.amber}"/>
  </g>

  <g class="ch-head">
    <!-- back hair -->
    <path d="${backHair()}" fill="${HAIR}" stroke="${HAIR}" stroke-width="5" stroke-linejoin="round"/>
    <!-- loose strands on top -->
    <path class="ch-strand" d="M172,34 C166,14 176,2 190,0 C182,10 182,22 186,34Z" fill="${HAIR}"/>
    <path class="ch-strand b" d="M196,40 C198,22 210,12 224,14 C212,20 208,30 208,42Z" fill="${HAIR}"/>

    <!-- face -->
    <path d="M106,165 C106,215 120,248 150,270 C165,281 172,286 180,286 C188,286 195,281 210,270 C240,248 254,215 254,165 C254,110 225,88 180,88 C135,88 106,110 106,165Z" fill="${SKIN}"/>
    <g clip-path="url(#chFace)">
      <!-- shadow cast by the fringe -->
      <path d="M100,80 H260 V176 L246,188 L234,160 L222,196 L206,158 L192,202 L174,160 L160,194 L146,158 L134,188 L120,162 L108,184 L100,176Z" fill="${SKIN_SH}"/>
      <!-- side shading -->
      <path d="M236,150 C250,200 236,250 196,284 L260,290 L262,150Z" fill="${SKIN_SH}" opacity=".7"/>
      <ellipse cx="131" cy="236" rx="13" ry="6.5" fill="#ff7d7d" opacity=".32"/>
      <ellipse cx="229" cy="236" rx="13" ry="6.5" fill="#ff7d7d" opacity=".32"/>
    </g>

    ${eye(150, 'L')}
    ${eye(210, 'R')}
    <!-- brows -->
    <path d="M126,187 Q146,175 168,184" fill="none" stroke="${HAIR}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M234,185 Q214,174 192,184" fill="none" stroke="${HAIR}" stroke-width="3.6" stroke-linecap="round"/>
    <!-- nose + mouth -->
    <path d="M181,232 L177,243 L183,244" fill="none" stroke="${SKIN_DK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M165,258 Q181,268 198,255" fill="none" stroke="#8a3a2a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M198,255 L201,252" fill="none" stroke="#8a3a2a" stroke-width="2.6" stroke-linecap="round"/>

    <!-- fringe -->
    <g class="ch-bang">
      <path d="M100,172 C98,118 130,80 180,80 C232,80 262,118 260,172 L252,150 L245,184 L233,150 L221,192 L206,148 L192,198 L175,150 L160,190 L147,148 L134,184 L121,152 L109,180Z"
        fill="${HAIR}" stroke="${HAIR}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M118,150 C122,116 146,94 176,90 C150,102 134,122 130,150Z" fill="${HAIR_MID}"/>
      <path d="M200,92 C226,98 244,118 248,146 C238,124 222,108 200,92Z" fill="${HAIR_HI}" opacity=".8"/>
      <path d="M150,112 C162,102 176,98 190,98" fill="none" stroke="${HAIR_HI}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    </g>

    <!-- headphones -->
    <path d="M90,196 C70,44 290,44 270,196" fill="none" stroke="#0c0c16" stroke-width="15" stroke-linecap="round"/>
    <path d="M92,180 C80,56 280,56 268,180" fill="none" stroke="#3a3a58" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <rect x="74" y="172" width="34" height="70" rx="15" fill="#0c0c16"/>
    <rect x="252" y="172" width="34" height="70" rx="15" fill="#0c0c16"/>
    <rect x="80" y="182" width="13" height="50" rx="6.5" fill="${C.cyan}" class="ch-glow"/>
    <rect x="267" y="182" width="13" height="50" rx="6.5" fill="${C.cyan}" class="ch-glow"/>
    <!-- rim light -->
  </g>
</g>`;
}

export const chipCss = `
.cp-float{animation:cpFloat 3.6s ease-in-out infinite}
@keyframes cpFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-9px) rotate(3deg)}}
.cp-eye{animation:chBlinkC 4.2s infinite;transform-box:fill-box;transform-origin:center}
@keyframes chBlinkC{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.1)}}
.cp-led{animation:cpLed 1.1s steps(2) infinite}
@keyframes cpLed{0%{opacity:1}100%{opacity:.15}}
.cp-wave{animation:cpWave 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 100%}
@keyframes cpWave{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(22deg)}}
`;

// Chip is drawn in a 100x100 box. mood: 'happy' | 'sleep'
export function chip({ mood = 'happy', wave = true } = {}) {
  const pins = [22, 40, 58, 76].map((p) =>
    `<rect x="${p - 3}" y="6" width="6" height="12" rx="2" fill="#c9c9d6"/><rect x="${p - 3}" y="82" width="6" height="12" rx="2" fill="#c9c9d6"/>`).join('');
  const sidePins = [36, 62].map((p) => `<rect x="4" y="${p - 3}" width="12" height="6" rx="2" fill="#c9c9d6"/>`).join('');
  const face = mood === 'sleep'
    ? `<path d="M32,50 q7,6 14,0" fill="none" stroke="${C.cyan}" stroke-width="3.5" stroke-linecap="round"/>
       <path d="M56,50 q7,6 14,0" fill="none" stroke="${C.cyan}" stroke-width="3.5" stroke-linecap="round"/>
       <ellipse cx="51" cy="63" rx="3" ry="2.4" fill="${C.cyan}"/>`
    : `<g class="cp-eye"><ellipse cx="38" cy="48" rx="5" ry="7" fill="${C.cyan}"/><ellipse cx="64" cy="48" rx="5" ry="7" fill="${C.cyan}"/></g>
       <circle cx="36.5" cy="45" r="1.6" fill="#fff"/><circle cx="62.5" cy="45" r="1.6" fill="#fff"/>
       <path d="M44,60 q7,7 14,0" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round"/>`;
  return `<g class="cp-float">
    ${pins}${sidePins}
    ${wave ? `<g class="cp-wave"><rect x="84" y="44" width="14" height="6" rx="3" fill="#c9c9d6" transform="rotate(-30 84 47)"/></g>` : `<rect x="84" y="33" width="12" height="6" rx="2" fill="#c9c9d6"/>`}
    <rect x="84" y="59" width="12" height="6" rx="2" fill="#c9c9d6"/>
    <rect x="13" y="15" width="74" height="70" rx="13" fill="#13131f" stroke="${C.orange}" stroke-width="3"/>
    <rect x="21" y="23" width="58" height="54" rx="8" fill="#0a0a12"/>
    <ellipse cx="29" cy="60" rx="5" ry="3" fill="${C.hot}" opacity=".55"/>
    <ellipse cx="73" cy="60" rx="5" ry="3" fill="${C.hot}" opacity=".55"/>
    ${face}
    <circle class="cp-led" cx="74" cy="29" r="2.6" fill="${C.orange}"/>
  </g>`;
}
