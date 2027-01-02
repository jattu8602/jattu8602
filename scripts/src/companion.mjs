// Jugnu (Hindi for "firefly"), the profile's companion. Drawn in a 240 x 256 box.
//
// He is an original character in the flat, round style of Outlawed's mascot: a firefly with
// headphones whose lantern glows while something is shipping. Moods: 'happy' | 'sleep'.

const P = {
  body: '#7b4fc4', bodyDark: '#5a2f8f', out: '#2e1a52', face: '#f7f1ff', belly: '#e4dcf7',
  wing: '#bfe3d0', wingLine: '#7fc3a1', glow: '#ffc53d', glowLight: '#fff1ba', glowDark: '#e39d12',
  phones: '#f47b2f', phonesDark: '#c2530d', cheek: '#ff9db0', mouth: '#3a1d4f', tongue: '#ff7f9e', eye: '#1b1626',
};

export const jugnuCss = `
.j-float{animation:jfloat 4.2s ease-in-out infinite}@keyframes jfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.j-shadow{animation:jshadow 4.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes jshadow{0%,100%{transform:scaleX(1);opacity:.16}50%{transform:scaleX(.84);opacity:.09}}
.j-wl,.j-wr{animation:jwing .16s ease-in-out infinite alternate;transform-box:fill-box}
.j-wl{transform-origin:100% 80%}.j-wr{transform-origin:0% 80%}
@keyframes jwing{from{transform:rotate(0) scaleX(1)}to{transform:rotate(0) scaleX(.78)}}
.j-halo{animation:jhalo 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes jhalo{0%,100%{transform:scale(.86);opacity:.55}50%{transform:scale(1.08);opacity:1}}
.j-core{animation:jcore 2.6s ease-in-out infinite}@keyframes jcore{0%,100%{opacity:.35}50%{opacity:1}}
.j-blink{animation:jblink 4.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes jblink{0%,43%,49%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}
.j-wave{animation:jwave 1.1s ease-in-out infinite;transform-origin:0 0}@keyframes jwave{0%,100%{transform:rotate(22deg)}50%{transform:rotate(52deg)}}
.j-al{animation:jant 3s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 100%}.j-ar{animation:jant 3s ease-in-out infinite reverse;transform-box:fill-box;transform-origin:0% 100%}
@keyframes jant{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
.j-sleep{animation:jbreath 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes jbreath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.025)}}
.j-sleep .j-halo{animation-duration:3.6s}.j-sleep .j-core{animation-duration:3.6s}`;

export function jugnuDefs(id = 'j') {
  return `<radialGradient id="${id}-halo"><stop offset="0" stop-color="${P.glow}" stop-opacity=".75"/><stop offset=".55" stop-color="${P.glow}" stop-opacity=".22"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>`;
}

export function jugnu({ mood = 'happy', wave = true, id = 'j' } = {}) {
  const asleep = mood === 'sleep';
  const s = `stroke="${P.out}" stroke-width="3" stroke-linejoin="round"`;

  const eyes = asleep
    ? `<path d="M89,93 q12,9 24,0 M127,93 q12,9 24,0" fill="none" stroke="${P.eye}" stroke-width="3.6" stroke-linecap="round"/>`
    : `<g class="j-blink"><circle cx="101" cy="92" r="11.5" fill="${P.eye}"/><circle cx="139" cy="92" r="11.5" fill="${P.eye}"/>
       <circle cx="97.5" cy="88" r="4.2" fill="#fff"/><circle cx="135.5" cy="88" r="4.2" fill="#fff"/><circle cx="105" cy="96.5" r="1.9" fill="#fff"/><circle cx="143" cy="96.5" r="1.9" fill="#fff"/></g>`;
  const mouth = asleep
    ? `<ellipse cx="120" cy="113" rx="4" ry="5" fill="${P.mouth}"/>`
    : `<path d="M108,107 Q120,126 132,107 Z" fill="${P.mouth}" stroke="${P.mouth}" stroke-width="2" stroke-linejoin="round"/><path d="M114,114 Q120,121 126,114 Q120,111 114,114Z" fill="${P.tongue}"/>`;
  // The waving arm pivots at the shoulder. It is drawn over the head so the hand stays visible,
  // and a body-coloured patch then covers its base so it reads as growing out of the body.
  const rightArm = wave && !asleep
    ? `<g transform="translate(159 150)"><g class="j-wave"><ellipse cx="0" cy="-21" rx="10" ry="26" fill="${P.body}" ${s}/></g></g>
  <clipPath id="${id}-sh"><circle cx="160" cy="150" r="15"/></clipPath><ellipse cx="120" cy="166" rx="44.6" ry="40.6" fill="${P.body}" clip-path="url(#${id}-sh)"/>`
    : `<ellipse cx="162" cy="168" rx="9.5" ry="17" transform="rotate(-18 162 168)" fill="${P.body}" ${s}/>`;
  const waving = wave && !asleep;

  return `
<ellipse class="j-shadow" cx="120" cy="249" rx="52" ry="6.5" fill="#1b1626" opacity=".16"/>
<g class="${asleep ? 'j-sleep' : 'j-float'}">
  <g class="j-wl"><ellipse cx="60" cy="132" rx="29" ry="50" transform="rotate(-30 60 132)" fill="${P.wing}" stroke="${P.wingLine}" stroke-width="2.5" opacity=".92"/><path d="M78,150 Q58,128 46,98" fill="none" stroke="${P.wingLine}" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>
  <g class="j-wr"><ellipse cx="180" cy="132" rx="29" ry="50" transform="rotate(30 180 132)" fill="${P.wing}" stroke="${P.wingLine}" stroke-width="2.5" opacity=".92"/><path d="M162,150 Q182,128 194,98" fill="none" stroke="${P.wingLine}" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>

  <circle class="j-halo" cx="120" cy="208" r="70" fill="url(#${id}-halo)"/>
  <ellipse cx="120" cy="206" rx="42" ry="36" fill="${P.glow}" stroke="${P.glowDark}" stroke-width="3"/>
  <ellipse class="j-core" cx="120" cy="212" rx="30" ry="24" fill="${P.glowLight}"/>
  <path d="M82,204 Q120,220 158,204 M92,224 Q120,236 148,224" fill="none" stroke="${P.glowDark}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>

  <ellipse cx="120" cy="166" rx="46" ry="42" fill="${P.body}" ${s}/>
  <ellipse cx="120" cy="175" rx="29" ry="26" fill="${P.belly}"/>
  <ellipse cx="90" cy="206" rx="13" ry="8" fill="${P.bodyDark}" ${s}/><ellipse cx="150" cy="206" rx="13" ry="8" fill="${P.bodyDark}" ${s}/>
  <ellipse cx="78" cy="168" rx="9.5" ry="17" transform="rotate(18 78 168)" fill="${P.body}" ${s}/>
  ${waving ? '' : rightArm}

  <ellipse cx="120" cy="90" rx="62" ry="54" fill="${P.body}" ${s}/>
  <path d="M60,96 C56,18 184,18 180,96" fill="none" stroke="${P.phonesDark}" stroke-width="11" stroke-linecap="round"/>
  <path d="M60,96 C56,18 184,18 180,96" fill="none" stroke="${P.phones}" stroke-width="6.5" stroke-linecap="round"/>
  <g class="j-al"><path d="M102,40 Q94,16 76,13" fill="none" stroke="${P.out}" stroke-width="4.5" stroke-linecap="round"/><circle cx="74" cy="13" r="7.5" fill="${P.glow}" stroke="${P.glowDark}" stroke-width="2.5"/></g>
  <g class="j-ar"><path d="M138,40 Q146,16 164,13" fill="none" stroke="${P.out}" stroke-width="4.5" stroke-linecap="round"/><circle cx="166" cy="13" r="7.5" fill="${P.glow}" stroke="${P.glowDark}" stroke-width="2.5"/></g>
  <rect x="45" y="76" width="21" height="38" rx="10.5" fill="${P.phones}" stroke="${P.phonesDark}" stroke-width="2.8"/>
  <rect x="174" y="76" width="21" height="38" rx="10.5" fill="${P.phones}" stroke="${P.phonesDark}" stroke-width="2.8"/>

  <ellipse cx="120" cy="99" rx="46" ry="36" fill="${P.face}"/>
  ${eyes}
  <ellipse cx="84" cy="108" rx="8.5" ry="5.2" fill="${P.cheek}" opacity=".85"/><ellipse cx="156" cy="108" rx="8.5" ry="5.2" fill="${P.cheek}" opacity=".85"/>
  ${mouth}
  ${waving ? rightArm : ''}
</g>`;
}
