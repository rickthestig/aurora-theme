import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Aurora',
  only: 'dark',
  roles: { accent: '#5fe0b0', danger: '#e0646f', success: '#6fcf8e', warning: '#e0b04f', pro: '#c58bf0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#06121a',
        'surface-1': '#0c1b26',
        'surface-2': '#10222f',
        'surface-3': '#142938',
        'text-primary': '#e8f6f2',
        'text-secondary': '#bcd3d0',
        'text-muted': '#93b0ae',
      },
    },
  },
})

const HORIZON = 600

const STARS = Array.from({ length: 90 }, (_, i) => {
  const x = (i * 137.5) % 1600
  const y = (i * 71.3 + (i % 7) * 37) % 480
  const r = 0.5 + (i % 4) * 0.35
  const d = 1 + (i % 6)
  return `<circle class="s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" style="animation-delay:-${d}s"/>`
}).join('')

// One aurora curtain: many tall soft stripes whose tops and feet wander, so it reads as folded light.
function curtain(x0: number, x1: number, fill: string, phase: number, cls: string): string {
  const n = Math.round((x1 - x0) / 14)
  const step = (x1 - x0) / n
  let out = `<g class="a ${cls}">`

  for (let i = 0; i < n; i++) {
    const t = i / n
    const x = x0 + i * step
    const foot = 470 + 70 * Math.sin(t * 5 + phase) + 25 * Math.sin(t * 17 + phase)
    const top = 40 + 120 * (1 + Math.sin(t * 4 + phase * 1.7)) + (i % 3) * 22
    const op = 0.45 + 0.45 * Math.abs(Math.sin(t * 9 + phase))
    out += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${(step * 1.5).toFixed(1)}" height="${(foot - top).toFixed(0)}" fill="${fill}" opacity="${op.toFixed(2)}"/>`
  }

  return `${out}</g>`
}

const CURTAINS = [
  curtain(80, 700, 'url(#gGreen)', 0.4, 'c1'),
  curtain(520, 1250, 'url(#gGreen)', 2.1, 'c2'),
  curtain(950, 1560, 'url(#gGreen)', 4.0, 'c3'),
  curtain(-20, 420, 'url(#gPink)', 1.2, 'c4'),
].join('')

// A flat ice sheet: a broken, low top surface with a darker front edge, drifting and bobbing.
// `rise` makes the top swell toward the middle, for the one big mass at the back.
function sheet(cx: number, y: number, w: number, h: number, dx: number, secs: number, bob: number, tone: number, seed: number, rise = 0): string {
  const n = 12
  const top: string[] = []
  const edge: string[] = []

  for (let k = 0; k <= n; k++) {
    const t = k / n
    const x = cx - w / 2 + w * t
    const taper = Math.sin(Math.PI * t) ** 0.5
    const swell = 1 + rise * Math.sin(Math.PI * t) ** 2
    const bump = 0.55 + 0.45 * Math.sin(k * 1.9 + seed) * Math.cos(k * 0.7 + seed * 2)
    top.push(`${x.toFixed(0)},${(y - h * taper * bump * swell).toFixed(0)}`)
    edge.push(`${x.toFixed(0)},${(y + h * 0.3 * taper * (0.7 + 0.3 * Math.sin(k * 2.3 + seed))).toFixed(0)}`)
  }
  const litFill = `rgb(${Math.round(150 * tone + 40)},${Math.round(205 * tone + 40)},${Math.round(215 * tone + 30)})`
  const edgeFill = `rgb(${Math.round(55 * tone + 20)},${Math.round(105 * tone + 25)},${Math.round(125 * tone + 25)})`
  const lit = `${cx - w / 2},${y} ${top.join(' ')} ${cx + w / 2},${y}`
  const front = `${cx - w / 2},${y} ${edge.join(' ')} ${cx + w / 2},${y}`

  return `<g class="drift" style="--dx:${dx}px;animation-duration:${secs}s"><g class="bob" style="animation-duration:${bob}s">` +
    `<polygon points="${front}" fill="${edgeFill}"/>` +
    `<polygon points="${lit}" fill="${litFill}"/>` +
    `<polyline points="${top.join(' ')}" fill="none" stroke="#f4fffb" stroke-width="1.4" opacity="${(0.5 * tone).toFixed(2)}"/>` +
    `</g></g>`
}

// One big ice mass at the back, its top just under the aurora's feet; sheets drift in front.
const BERGS = [
  sheet(800, 640, 820, 34, 30, 220, 12, 0.7, 1.3, 0.8),
  sheet(300, 690, 240, 14, 60, 160, 9, 0.6, 0.4),
  sheet(1350, 696, 280, 15, -70, 170, 10, 0.6, 2.2),
  sheet(620, 770, 420, 24, -120, 120, 8, 0.8, 3.1),
  sheet(1230, 790, 480, 28, 140, 105, 9, 0.85, 4.5),
  sheet(180, 850, 560, 36, 170, 85, 7, 1, 5.2),
  sheet(900, 880, 700, 42, -200, 75, 7, 1, 6.6),
  sheet(1480, 870, 520, 34, -150, 95, 7, 0.95, 7.4),
].join('')

const RIDGE =
  'M-10 600 L70 560 L150 585 L260 520 L340 560 L450 500 L560 548 L640 520 L760 575 L880 515 L980 552 L1090 498 L1190 548 L1300 520 L1420 570 L1510 530 L1610 575 L1610 600Z'

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<style>
.s{fill:#e2f0ff;opacity:.5;animation:tw 6s ease-in-out infinite}
.a{transform-box:fill-box;transform-origin:50% 100%;mix-blend-mode:screen}
.c1{animation:sw1 22s ease-in-out infinite}
.c2{animation:sw2 30s ease-in-out infinite}
.c3{animation:sw3 38s ease-in-out infinite}
.c4{animation:sw1 27s ease-in-out infinite reverse}
.drift{animation-name:dr;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.bob{transform-box:fill-box;transform-origin:50% 100%;animation-name:bb;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.sh{animation:tw 7s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.2}50%{opacity:.8}}
@keyframes sw1{0%,100%{transform:translateX(-70px) skewX(-6deg) scaleY(.95)}50%{transform:translateX(80px) skewX(7deg) scaleY(1.12)}}
@keyframes sw2{0%,100%{transform:translateX(90px) skewX(5deg) scaleY(1.1)}50%{transform:translateX(-90px) skewX(-8deg) scaleY(.9)}}
@keyframes sw3{0%,100%{transform:translateX(-50px) skewX(4deg) scaleY(.9)}50%{transform:translateX(60px) skewX(-5deg) scaleY(1.15)}}
@keyframes dr{from{transform:translateX(calc(var(--dx) * -1))}to{transform:translateX(var(--dx))}}
@keyframes bb{from{transform:translateY(-3px) rotate(-.6deg)}to{transform:translateY(4px) rotate(.6deg)}}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02060d"/><stop offset=".7" stop-color="#061523"/><stop offset="1" stop-color="#0c2a33"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3a40"/><stop offset=".4" stop-color="#07222c"/><stop offset="1" stop-color="#030c14"/></linearGradient>
<linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3dff9a" stop-opacity="0"/><stop offset=".55" stop-color="#3dff9a" stop-opacity=".35"/><stop offset=".92" stop-color="#8dffc0" stop-opacity=".95"/><stop offset="1" stop-color="#8dffc0" stop-opacity="0"/></linearGradient>
<linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5fb0" stop-opacity="0"/><stop offset=".6" stop-color="#d94fa0" stop-opacity=".3"/><stop offset=".92" stop-color="#ff7fc0" stop-opacity=".8"/><stop offset="1" stop-color="#ff7fc0" stop-opacity="0"/></linearGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb8c0"/><stop offset=".5" stop-color="#2d5360"/><stop offset="1" stop-color="#0a1c26"/></linearGradient>
<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9 4"/></filter>
<filter id="blurR" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14 5"/></filter>
<clipPath id="wclip"><rect x="0" y="${HORIZON}" width="1600" height="300"/></clipPath>
</defs>
<rect width="1600" height="${HORIZON}" fill="url(#sky)"/>
${STARS}
<g filter="url(#soft)">${CURTAINS}</g>
<path d="${RIDGE}" fill="url(#snow)"/>
<path d="M-10 ${HORIZON} H1610 V${HORIZON + 4} H-10Z" fill="#9fe8d8" opacity=".25"/>
<rect y="${HORIZON}" width="1600" height="300" fill="url(#water)"/>
<g clip-path="url(#wclip)" opacity=".4"><g transform="translate(0 ${HORIZON * 2}) scale(1 -1)" filter="url(#blurR)">${CURTAINS}</g></g>
<g opacity=".5"><ellipse class="sh" cx="400" cy="640" rx="260" ry="2" fill="#bff7e5"/><ellipse class="sh" cx="1100" cy="660" rx="320" ry="2" fill="#bff7e5" style="animation-delay:-3s"/><ellipse class="sh" cx="760" cy="700" rx="200" ry="2" fill="#bff7e5" style="animation-delay:-5s"/></g>
${BERGS}
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'aurora', glass: { blur: 18, tint: '#06121a', opacity: 0.5 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Northern lights over an icy lagoon with drifting icebergs" isInteractive />
  })
}
