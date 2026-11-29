import { FLOWER_FRAMES } from './flower'
import { LOGO_DOTS, LOGO_SIZE } from './logo'

// 0 resting, 1 thinking (juggling), 2 working (typing), 3 asleep, 4 pleased, 5 on a long job (building)
export type Mood = 0 | 1 | 2 | 3 | 4 | 5

const WHITE = '#f4f1ff'
const VIOLET = '#9d5cff'
const BLUE = '#2233ff'

const rnd = (i: number, s: number) => {
  const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453
  return v - Math.floor(v)
}

// Each animation is started where it would be at `now`, so a redraw (a new
// document) carries on instead of starting over.
const phase = (now: number, dur: number, offset = 0) => `animation-duration:${dur.toFixed(2)}s;animation-delay:${(-((now + offset) % dur)).toFixed(2)}s`

// Frame animation: one frame shown at a time, each started where it would be at `now`
const frames = (now: number, period: number, list: string[][], classes: string[], kind = 'fr') =>
  list
    .map(
      (layers, k) =>
        `<g class="fr ${kind}" style="${phase(now, period, period - (k * period) / list.length)}">${layers.map((l, i) => `<text class="${classes[i] ?? ''}">${l}</text>`).join('')}</g>`,
    )
    .join('')

// The lotus turns on its stem; its petals repeat every 72 degrees, so the loop has no seam
const TURN = 7.2
const flower = (now: number) => frames(now, TURN, FLOWER_FRAMES, ['f0', 'f1', 'f2'])

// The old browser logo as glowing blue dots; each band twinkles on its own beat
const BANDS: [string, number, number][] = [['#1d33d6', 2.4, 7], ['#4b6bff', 3.4, 5], ['#7fb0ff', 4.2, 6], ['#dbe9ff', 4.8, 4]]
const logo = (now: number) =>
  `<defs>${LOGO_DOTS.map((d, i) => `<path id="lg${i}" d="${d}"/>`).join('')}</defs>` +
  `<g class="bob" style="${phase(now, 6, 2)}">` +
  BANDS.map(([c, w, dur], i) => `<use href="#lg${i}" fill="none" stroke="${c}" stroke-width="${w + 4}" stroke-linecap="round" opacity="0.22"/><use class="tw" href="#lg${i}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" style="${phase(now, dur, i * 1.3)}"/>`).join('') +
  `</g>`

// ASCII petals leave the flower and ride the wind to the right, always
const GLYPHS = ["'", ',', '.', '*', '`', "'", '*']
const COLORS = [WHITE, VIOLET, '#c9a8ff', BLUE, WHITE]
const stream = (now: number) =>
  Array.from({ length: 30 }, (_, i) => {
    const x = 180 + rnd(i, 1) * 360
    const y = 300 + rnd(i, 2) * 300
    const dur = 8 + rnd(i, 4) * 9
    const dx = 2500 - x + rnd(i, 5) * 200
    const dy = -120 + rnd(i, 6) * 300
    const w = 20 + rnd(i, 7) * 50
    const g = GLYPHS[Math.floor(rnd(i, 9) * GLYPHS.length)] ?? '*'
    const c = COLORS[Math.floor(rnd(i, 10) * COLORS.length)] ?? WHITE
    const size = (15 + rnd(i, 11) * 13).toFixed(0)
    const vars = `--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--w:${w.toFixed(0)}px;${phase(now, dur, rnd(i, 8) * dur)}`
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="fl" style="${vars}"><text class="flip" fill="${c}" font-size="${size}" style="${phase(now, 1.4 + rnd(i, 12) * 2, rnd(i, 13) * 3)}">${g}</text></g></g>`
  }).join('')

// Clawd, alone on the right: the pixel crab of Claude Code, in violet, with a life per mood
const P = 6
const BODY = '#a77ef0'
const BODY_D = '#8d63dc'
const DARK = '#140b24'
const r = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" fill="${fill}"/>`
const legs = [2, 4, 7, 9].map(x => r(x, 6, 1, 2, BODY_D)).join('')
const arm = (x: number, y: number) => r(x, y, 1, 2, BODY)
let GAZE = ''
let JUMP = 'jump'
let JUMP_STYLE = ''
const slits = (up = 0) => `<g class="gaze" style="${GAZE}">${r(3, 2 - up, 1, 2, DARK) + r(8, 2 - up, 1, 2, DARK)}</g>`
const shell = (h = 6) => r(0, 0, 12, h, BODY) + r(0, h - 1, 12, 1, BODY_D)

const clawd = (mood: Mood, now: number) => {
  let motion = 'idle'
  let dur = 17
  let inner = ''
  if (mood === 0) {
    // resting: breathes, blinks, glances aside, now and then bounces with little lines over its head
    inner =
      shell() + legs + arm(-1, 2) + `<g class="wave" style="${phase(now, 17, 3)}">${arm(12, 2)}</g>` +
      `<g class="look" style="${phase(now, 17)}">${slits()}</g>` +
      `<g class="blink" style="${phase(now, 5.3)}">${r(2, 2, 3, 2, BODY)}${r(7, 2, 3, 2, BODY)}${r(2, 3, 2, 1, DARK)}${r(8, 3, 2, 1, DARK)}</g>` +
      `<g class="lines" style="${phase(now, 17)}">${[-1, 0, 1].map(d => `<line x1="${6 * P + d * 2.5 * P}" y1="-12" x2="${6 * P + d * 3.8 * P}" y2="-28" stroke="#d9c9ff" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`
  }
  if (mood === 1) {
    // thinking: juggles three balls, eyes follow them
    const ball = (i: number, c: string) => `<g class="ball" style="${phase(now, 1.8, i * 0.6)}">${r(1, -3, 2, 2, c)}</g>`
    inner =
      shell() + legs + arm(-1, 3) + arm(12, 3) + `<g class="look2" style="${phase(now, 1.8)}">${slits(1)}</g>` +
      ball(0, '#f4f1ff') + ball(1, '#9d5cff') + ball(2, '#2233ff')
    motion = 'ponder'
    dur = 2.4
  }
  if (mood === 2) {
    // working: a terminal above, a keyboard in front, arms typing
    const rows: [string, number, number][] = [['#3ddc84', 5, -7], ['#2233ff', 8, -5], ['#ffd98a', 3, -3]]
    inner =
      r(-1, -9, 14, 8, '#0c0a16') + r(-1, -9, 14, 1, '#25203a') +
      rows.map(([c, w, y], i) => `<g class="grow" style="${phase(now, 3.6, i * 1.1)}">${r(0, y, w, 1, c)}</g>`).join('') +
      `<g class="caret" style="${phase(now, 0.9)}">${r(9, -3, 1, 1, '#f4f1ff')}</g>` +
      shell() + legs + slits() + `<g class="type1" style="${phase(now, 0.36)}">${arm(-1, 3)}</g><g class="type2" style="${phase(now, 0.36, 0.18)}">${arm(12, 3)}</g>` +
      r(-1, 5, 14, 2, '#5a6a80') + [0, 2, 4, 6, 8, 10, 12].map(x => `<g class="key" style="${phase(now, 0.7, x * 0.1)}">${r(x, 5, 1, 1, '#a9b6c8')}</g>`).join('')
    motion = 'jiggle'
    dur = 0.36
  }
  if (mood === 5) {
    // a long job: hard hat, swinging hammer, sparks
    inner =
      shell() + legs + arm(-1, 3) + slits() +
      r(-1, -1, 14, 1, '#b393ff') + r(0, -2, 12, 2, '#cdb3ff') + r(1, -3, 10, 1, '#cdb3ff') + r(5, -3, 2, 2, '#f4f1ff') +
      `<g class="hammer" style="${phase(now, 0.8)}">${arm(12, 3)}${r(13, -2, 1, 5, '#6b5a80')}${r(12, -3, 3, 2, '#9aa3b2')}</g>` +
      `<g class="sparks" style="${phase(now, 0.8)}">${r(15, 4, 1, 1, '#ffd98a')}${r(16, 3, 1, 1, '#fff4c2')}${r(14, 5, 1, 1, '#ffd98a')}</g>` +
      `<g class="sweat" style="${phase(now, 2.4)}">${r(-2, 0, 1, 1, '#8fd0ff')}</g>`
    motion = 'jiggle'
    dur = 0.8
  }
  if (mood === 4) {
    // pleased: floats up and down, arms up, sparkles twinkle
    const star = (x: number, y: number, d: number) => `<g class="star" style="${phase(now, 1.4, d)}">${r(x, y - 1, 1, 3, '#ffd98a')}${r(x - 1, y, 3, 1, '#ffd98a')}</g>`
    inner =
      shell() + legs + `<g class="cheer" style="${phase(now, 0.7)}">${arm(-1, 1)}</g><g class="cheer" style="${phase(now, 0.7, 0.35)}">${arm(12, 1)}</g>` +
      r(3, 3, 1, 1, DARK) + r(4, 2, 1, 1, DARK) + r(7, 2, 1, 1, DARK) + r(8, 3, 1, 1, DARK) + star(-3, -1, 0) + star(14, 5, 0.5) + star(6, -3, 0.9)
    motion = 'float'
    dur = 1.6
  }
  if (mood === 3) {
    // asleep: flattened, breathing, Z z drifting up
    inner =
      r(0, 3, 12, 3, BODY) + r(0, 5, 12, 1, BODY_D) + r(2, 4, 2, 1, DARK) + r(8, 4, 2, 1, DARK) +
      `<text class="z1" x="${9 * P}" y="${2 * P}" fill="${VIOLET}" font-size="14" style="${phase(now, 3)}">z</text><text class="z2" x="${10.5 * P}" y="0" fill="${WHITE}" font-size="20" style="${phase(now, 3, 1.5)}">Z</text>`
    motion = 'breathe'
    dur = 4
  }
  return `<g transform="translate(-150 -120) scale(1.2)"><g class="${JUMP}" style="${JUMP_STYLE}"><g class="${motion}" style="${phase(now, dur)}">${inner}</g></g></g>`
}

// A press on the bare backdrop: where (0 to 1 of the window) and when (seconds on the scene clock)
export type Press = { x: number; y: number; at: number; n: number }

const PETAL_GLYPHS = ['*', 'o', '+', '~', '*', '.', 'o', '+']
// Petals blown out around the press: big characters that spin away and fade
const burst = (p: Press | undefined, now: number) => {
  if (p === undefined || now - p.at > 1.6) {
    return ''
  }
  const age = Math.max(0, now - p.at)
  const parts = Array.from({ length: 14 }, (_, j) => {
    const a = (j / 14) * Math.PI * 2 + rnd(j, p.n) * 0.4
    const d = 130 + rnd(j, p.n + 1) * 150
    const dx = (Math.cos(a) * d).toFixed(0)
    const dy = (Math.sin(a) * d).toFixed(0)
    const g = PETAL_GLYPHS[j % PETAL_GLYPHS.length] ?? '*'
    const c = COLORS[j % COLORS.length] ?? WHITE
    return `<text class="bp" font-size="${48 + (j % 3) * 10}" fill="${c}" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${(-age).toFixed(2)}s">${g}</text>`
  }).join('')
  return `<svg x="${(p.x * 100).toFixed(1)}%" y="${(p.y * 100).toFixed(1)}%" overflow="visible">${parts}</svg>`
}

const STYLE = `
text { font-family: ui-monospace, Menlo, monospace; font-size: 13px; font-weight: 700; white-space: pre; }
.f0 { fill: ${BLUE}; font-size: 10px; } .f1 { fill: ${VIOLET}; font-size: 10px; } .f2 { fill: ${WHITE}; font-size: 10px; }
.fr { opacity: 0; animation-name: fr; animation-timing-function: step-end; animation-iteration-count: infinite; }
.fl { transform-box: fill-box; transform-origin: center; animation-name: flow; animation-timing-function: linear; animation-iteration-count: infinite; opacity: 0; }
.flip { transform-box: fill-box; transform-origin: center; animation-name: flip; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.bp { transform-box: fill-box; transform-origin: center; animation: pop 1.5s ease-out forwards; opacity: 0; }
.bob, .tw, .idle, .ponder, .jiggle, .float, .breathe, .look, .look2, .blink, .wave, .lines, .ball, .grow, .caret, .type1, .type2, .key, .hammer, .sparks, .sweat, .star, .cheer, .z1, .z2 { animation-iteration-count: infinite; }
.bob { animation-name: bob; animation-timing-function: ease-in-out; }
.tw { animation-name: tw; animation-timing-function: ease-in-out; }
.idle { animation-name: idle; }
.ponder { transform-box: fill-box; transform-origin: 50% 100%; animation-name: ponder; animation-timing-function: ease-in-out; }
.jiggle { animation-name: jiggle; animation-timing-function: steps(2); }
.float { animation-name: float; animation-timing-function: ease-in-out; }
.breathe { transform-box: fill-box; transform-origin: 50% 100%; animation-name: breathe; animation-timing-function: ease-in-out; }
.look { animation-name: look; }
.look2 { animation-name: look2; animation-timing-function: steps(1); }
.blink { animation-name: blink; animation-timing-function: step-end; opacity: 0; }
.wave { transform-box: fill-box; transform-origin: 0 100%; animation-name: wave; }
.lines { opacity: 0; animation-name: lines; }
.ball { animation-name: ball; animation-timing-function: ease-in-out; }
.grow { transform-box: fill-box; transform-origin: 0 50%; animation-name: grow; animation-timing-function: steps(6); }
.caret { animation-name: caret; animation-timing-function: step-end; }
.type1, .type2 { animation-name: type; animation-timing-function: steps(2); }
.key { animation-name: key; animation-timing-function: step-end; }
.hammer { transform-box: fill-box; transform-origin: 0 100%; animation-name: hammer; animation-timing-function: ease-in; }
.sparks { opacity: 0; animation-name: sparks; }
.sweat { animation-name: sweat; }
.star { transform-box: fill-box; transform-origin: center; animation-name: star; animation-timing-function: ease-in-out; }
.cheer { transform-box: fill-box; transform-origin: 50% 100%; animation-name: cheer; animation-timing-function: ease-in-out; }
.z1, .z2 { animation-name: zz; animation-timing-function: ease-out; }
.flare { opacity: 0; animation: flare 1.3s ease-out both; }
.jumpOnce { animation: jumpOnce .6s cubic-bezier(.25,.1,.3,1.5) both; }
@keyframes flare { 0% { opacity: 0; transform: scale(.9); } 12% { opacity: .85; transform: scale(1.12); } 100% { opacity: 0; transform: scale(1); } }
@keyframes jumpOnce { 0% { transform: translateY(0); } 30% { transform: translateY(-22px); } 100% { transform: translateY(0); } }
@keyframes fr { 0% { opacity: 1; } ${(100 / FLOWER_FRAMES.length).toFixed(3)}% { opacity: 0; } 100% { opacity: 0; } }
@keyframes flow {
  0% { transform: translate(0, 0); opacity: 0; }
  6% { opacity: 1; }
  25% { transform: translate(calc(var(--dx) * 0.25), calc(var(--dy) * 0.25 - var(--w))); }
  50% { transform: translate(calc(var(--dx) * 0.5), calc(var(--dy) * 0.5 + var(--w))); }
  75% { transform: translate(calc(var(--dx) * 0.75), calc(var(--dy) * 0.75 - var(--w))); }
  92% { opacity: 0.9; }
  100% { transform: translate(var(--dx), var(--dy)); opacity: 0; }
}
@keyframes flip { 0%, 100% { transform: scaleX(1) rotate(-15deg); } 50% { transform: scaleX(-1) rotate(20deg); } }
@keyframes pop { 0% { transform: translate(0, 0) rotate(0deg) scale(.5); opacity: 1; } 60% { opacity: .9; } 100% { transform: translate(var(--dx), var(--dy)) rotate(200deg); opacity: 0; } }
@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes tw { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
@keyframes idle {
  0%, 30%, 100% { transform: translateY(0); } 15% { transform: translateY(-3px); }
  45% { transform: translateY(0); } 48% { transform: translateY(-12px); } 51% { transform: translateY(0); } 54% { transform: translateY(-6px); } 57% { transform: translateY(0); }
}
@keyframes ponder { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
@keyframes jiggle { 0% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-16px); } }
@keyframes breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.03, 0.94); } }
@keyframes look { 0%, 60%, 100% { transform: translateX(0); } 64%, 74% { transform: translateX(-6px); } 78%, 88% { transform: translateX(6px); } }
@keyframes look2 { 0% { transform: translateX(-3px); } 33% { transform: translateX(3px); } 66% { transform: translateX(0); } }
@keyframes blink { 0% { opacity: 0; } 94% { opacity: 1; } 97% { opacity: 0; } }
@keyframes wave { 0%, 20%, 34%, 100% { transform: rotate(0deg); } 22%, 26%, 30% { transform: rotate(-35deg); } 24%, 28%, 32% { transform: rotate(10deg); } }
@keyframes lines { 0%, 44% { opacity: 0; } 48%, 56% { opacity: 1; } 60%, 100% { opacity: 0; } }
@keyframes ball { 0% { transform: translate(0, 0); } 25% { transform: translate(21px, -24px); } 50% { transform: translate(42px, 0); } 75% { transform: translate(21px, -6px); } 100% { transform: translate(0, 0); } }
@keyframes grow { 0% { transform: scaleX(0.05); } 70%, 100% { transform: scaleX(1); } }
@keyframes caret { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
@keyframes type { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes key { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
@keyframes hammer { 0%, 55% { transform: rotate(-25deg); } 62%, 78% { transform: rotate(35deg); } 100% { transform: rotate(-25deg); } }
@keyframes sparks { 0%, 58% { opacity: 0; } 62%, 72% { opacity: 1; } 80%, 100% { opacity: 0; } }
@keyframes sweat { 0%, 30% { opacity: 0; transform: translateY(0); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(30px); } }
@keyframes star { 0%, 100% { transform: scale(0.6); opacity: 0.5; } 50% { transform: scale(1.2); opacity: 1; } }
@keyframes cheer { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-18deg); } }
@keyframes zz { 0% { opacity: 0; transform: translate(0, 0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(8px, -16px); } }
`

// The flower fills the strip between the side menu (about 290 px) and the chat column (about 720 px),
// so it shows with the menu open or shut; its own drawing is centred at (380, 470), drawn here at 0.95,
// centred 504 px in and 62% down
const FLOWER_AT = 'translate(143 -446) scale(0.95)'

export const scene = (mood: Mood, now: number, press?: Press) => {
  const age = press === undefined ? 99 : Math.max(0, now - press.at)
  const fresh = age < 1.3
  // the eyes turn toward the press, up when it is high on the screen
  GAZE = fresh && press !== undefined ? `transform:translate(${press.x > 0.85 ? -4 : -8}px,${press.y < 0.33 ? -5 : press.y < 0.6 ? -2 : 0}px)` : ''
  JUMP = fresh ? 'jumpOnce' : 'jump'
  JUMP_STYLE = fresh ? `animation-delay:${(-age).toFixed(2)}s` : ''
  return (
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">` +
  `<style>${STYLE}</style>` +
  `<defs><radialGradient id="mist" cx="28%" cy="62%" r="80%"><stop offset="0" stop-color="#1d1330"/><stop offset="0.6" stop-color="#0d0918"/><stop offset="1" stop-color="#05030a"/></radialGradient>` +
  `<radialGradient id="flare" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4f1ff" stop-opacity="0.55"/><stop offset="0.5" stop-color="${VIOLET}" stop-opacity="0.3"/><stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/></radialGradient><radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${VIOLET}" stop-opacity="0.16"/><stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/></radialGradient></defs>` +
  `<rect width="100%" height="100%" fill="url(#mist)"/>` +
  // the logo on top, past the side menu
  `<svg x="0" y="0" overflow="visible"><g transform="translate(${505 - LOGO_SIZE / 2} 76)">${logo(now)}</g></svg>` +
  `<svg x="0" y="62%" overflow="visible"><g transform="${FLOWER_AT}"><ellipse cx="380" cy="440" rx="340" ry="260" fill="url(#glow)"/><g class="lotus">${flower(now)}</g>${fresh ? `<ellipse class="flare" cx="380" cy="470" rx="300" ry="280" fill="url(#flare)" style="transform-box:fill-box;transform-origin:center;animation-delay:${(-age).toFixed(2)}s"/>` : ''}${stream(now)}</g></svg>` +
  // Claude keeps to the bottom right corner, in the window's own pixels
  `<svg x="100%" y="100%" overflow="visible">${clawd(mood, now)}</svg>` +
  burst(press, now) +
  `</svg>`
  )
}
