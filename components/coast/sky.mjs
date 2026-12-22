import {
  abs,
  clamp,
  cos,
  dice,
  floor,
  glow,
  gradient,
  layer,
  line,
  max,
  min,
  noise,
  rect,
  round,
  sin,
  smooth,
  texture,
} from './pixels.mjs'

import { sunlight } from '../splash/lunar.mjs'

// Each ramp is night, twilight, and full daylight. Interpolate the inks once
// per clock change so the same billows keep their outlines through sunrise.
const fairInks = [
  [0xb6c9fc, 0x8397d9, 0x586ab4, 0x38478a, 0x232e6b, 0x191f51, 0x131740, 0x10122f],
  [0xffbf9e, 0xed9293, 0xc07798, 0x9569a0, 0x685794, 0x4c4581, 0x323469, 0x22254f],
  [0xfff5d9, 0xffebd9, 0xe8ecff, 0xbfd8fb, 0x9eb7ea, 0x8392ce, 0x676eb5, 0x465594],
]
const frontInks = [
  [0x7a8bc0, 0x536299, 0x3e497f, 0x2b335f, 0x202650, 0x191b3c, 0x12152e, 0x0d0e23],
  [0x8c83aa, 0x706f99, 0x565882, 0x444771, 0x34365d, 0x25274d, 0x191c39, 0x14162d],
  [0xdbe2f6, 0xadc5e3, 0x879cbf, 0x697fa8, 0x526493, 0x414974, 0x2c345d, 0x202545],
]
const clearSky = [
  [0x06051e, 0x0d0d33, 0x191a4d, 0x222e69, 0x344685, 0x4b6eaa, 0x87a0ca],
  [0x0b0925, 0x1b1946, 0x393974, 0x7563a1, 0xb776a0, 0xf28e92, 0xffd09f],
  [0x192768, 0x274a9e, 0x376dc5, 0x509cde, 0x78c8ef, 0xb0e4fb, 0xffeacc],
]
const stormSky = [
  [0x080a20, 0x111739, 0x232e5b, 0x424b72, 0x6c80aa],
  [0x090e24, 0x191e44, 0x434872, 0x737b9c, 0xe099a8],
  [0x1f2756, 0x364777, 0x637dab, 0x8cabc3, 0xcbd9e0],
]

function palette([dark, low, high], { night, twilight, daylight }) {
  return dark.map((color, i) => {
    const channel = (shift) =>
      round(
        ((color >> shift) & 255) * night +
          ((low[i] >> shift) & 255) * twilight +
          ((high[i] >> shift) & 255) * daylight
      )
    return [channel(16), channel(8), channel(0)]
  })
}

function bank(w, h, cover) {
  const g = layer(w + 64, h)
  const pixels = g.createImageData(w + 64, h)
  const shades = new Uint8Array((w + 64) * h)
  for (let y = 0; y < h; y++) {
    const v = y / h
    for (let x = 0; x < w + 64; x++) {
      const a = (x - 32) / w,
        side = abs(a - 0.59)
      const u = (x / h) * 2.8,
        z = v * 3.5
      const billow = texture(u + 8, z + 12)
      const filaments = texture(u * 2, z * 8 + 42)
      const density = cover
        ? 0.73 - v + billow * 0.65 + filaments * 0.14
        : min(0.85 - v, v - 0.85 + 0.99 * side) + billow * 0.44 + filaments * 0.075
      if (density < 0 || v > 0.965) continue
      const rim = clamp(density * 9)
      const shade = cover ? 3.5 - v * 3 : 4.4 - v * 5 - (1 - min(1, side * 2))
      const index = floor(shade + rim * 3.8 + filaments * 1.8 + billow * 1.1)
      const i = y * (w + 64) + x
      shades[i] = max(0, min(7, index))
      pixels.data[i * 4 + 3] = 255 * smooth(0.975, 0.78, v) * (cover ? 0.96 : 0.92)
    }
  }
  return (light) => {
    const colors = palette(cover ? frontInks : fairInks, light)
    for (let i = 0; i < shades.length; i++) {
      if (!pixels.data[i * 4 + 3]) continue
      const rgb = colors[shades[i]]
      pixels.data[i * 4] = rgb[0]
      pixels.data[i * 4 + 1] = rgb[1]
      pixels.data[i * 4 + 2] = rgb[2]
    }
    g.putImageData(pixels, 0, 0)
    return g.canvas
  }
}

function moon(g, x, y, r, light) {
  const { moon, moonLight, moonshine } = light
  if (!moonshine) return
  g.globalAlpha = moonshine
  glow(g, x, y, r * 5, r * 5, '#aabaff68')
  glow(g, x, y, r * 1.75, r * 1.75, '#ffdfc69a')
  const rng = dice(54)
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy) / (r + 0.4)
      if (d > 1) continue
      const mare = texture(dx * 0.22, dy * 0.22) + rng() * 0.12
      const lit = sunlight(dx / (r + 0.4), dy / (r + 0.4), moon)
      g.globalAlpha = moonLight * (lit ? 1 : 0.72)
      const col = !lit ? '#31366b' : d > 0.91 ? '#efcebb' : mare > 0.3 ? '#ffdab6' : '#fff2d2'
      rect(g, col, x + dx, y + dy)
    }
  g.globalAlpha = 1
}

function sun(g, x, y, r, light) {
  if (!light.sunlight) return
  g.globalAlpha = light.sunlight
  glow(g, x, y, r * 4.5, r * 4.5, '#fff2b84a')
  glow(g, x, y, r * 1.9, r * 1.9, '#ffe6b673')
  for (let dy = -r; dy <= r; dy++) {
    const span = floor(Math.sqrt((r + 0.35) ** 2 - dy * dy))
    rect(g, '#fffce0', x - span, y + dy, span * 2 + 1)
    g.globalAlpha = light.sunlight * light.warmth * clamp(0.13 + (0.55 * dy) / r)
    if (dy > -r * 0.4) rect(g, '#ffbb5e', x - span, y + dy, span * 2 + 1)
    g.globalAlpha = light.sunlight
  }
  g.globalAlpha = 1
}

// A flattened rotating storm canopy. The spiral bands tighten towards the
// eyewall. The foreground cloud base and the rain shafts stay below it.
function cyclone() {
  const r = 176,
    g = layer(2 * r, 2 * r)
  const ink = [
    '#121430',
    '#1d2145',
    '#2a2c50',
    '#373961',
    '#484e76',
    '#596891',
    '#7786a9',
    '#969cc2',
    '#bdafce',
    '#e2bdd0',
  ]
  for (let y = -r; y < r; y++)
    for (let x = -r; x < r; x++) {
      const d = Math.hypot(x, y) / r
      if (d > 1 || d < 0.052) continue
      const theta = Math.atan2(y, x)
      const eddy = texture(x / 13 + 5, y / 13 + 8)
      const radius = d + eddy * (0.026 + 0.1 * d)
      const band = 3 * theta - 12 * Math.log(radius + 0.11) + eddy * 0.9
      // Break up the regular spiral with smaller cells carried along each arm.
      const curl = radius * 5.8
      const cells = texture((x * cos(curl) - y * sin(curl)) / 8, (y * cos(curl) + x * sin(curl)) / 8)
      const mass = 0.38 * cos(band) + 0.15 * sin(2 * band) + 0.7 * eddy + 0.52 * cells
      const wall = smooth(0.064, 0.113, radius) * smooth(0.22, 0.113, radius)
      const coverage = 1.07 - radius * 1.15 + mass * 0.65
      if (coverage < 0.04) continue
      g.globalAlpha = smooth(0.062, 0.105, radius) * smooth(0.03, 0.34, coverage) * smooth(1, 0.74, d)
      const value = 3.1 + 4.7 * mass + 3 * wall + 1.9 * radius
      rect(g, ink[min(9, max(0, floor(value)))], x + r, y + r)
    }
  return g.canvas
}

export function sky(w, h) {
  const base = layer(w, h),
    starfield = layer(w, h),
    gloom = layer(w, h)
  const rng = dice(304)
  const radius = max(5, round(min(w * 0.047, h * 0.117)))
  const stars = []
  for (let i = 0; i < (w * h) / 97; i++) {
    const x = rng() * w,
      y = rng() * h * 0.75
    const b = rng() * (1 - y / h)
    rect(starfield, b > 0.72 ? '#fff8dc' : b > 0.37 ? '#b6ccffab' : '#beb8ec4e', x, y)
    if (b > 0.82) {
      glow(starfield, x, y, 3, 3, '#aacbff4c')
      stars.push([x, y, rng() * 12])
    }
  }
  const paintFair = bank(w, h, false),
    paintFront = bank(w, h, true)
  const veil = layer(w + 64, h)
  for (let x = 0; x < w + 64; x++) {
    const curtain = clamp(0.34 + noise(x / 18, 12) + noise(x / 4, 7) * 0.24 + rng() * 0.14)
    line(veil, 'rgba(23,28,60,' + curtain * 0.7 + ')', x, h * 0.42, x - 9, h)
  }

  // Let the brightest pixels burn through fair-weather wisps. The full
  // storm deck still passes in front of both discs.
  const opening = layer(w, h)
  function breakInClouds(x, y, r, opacity) {
    if (!opacity) return
    opening.globalAlpha = opacity
    const mask = opening.createRadialGradient(x, y, r * 0.87, x, y, r * 2.55)
    mask.addColorStop(0, '#ffffffdf')
    mask.addColorStop(1, '#ffffff00')
    rect(opening, mask, x - 3 * r, y - 3 * r, 6 * r, 6 * r)
    glow(opening, x, y, 3.5 * r, 3.5 * r, '#ffffff60')
    opening.globalAlpha = 1
  }

  let bands, fair, front, lastMinute, lastMoon
  function relight(light) {
    const { east, night, daylight, twilight, warmth, nightDepth, nightX, sunU, sunV, moonU, moonV } = light
    const sx = round(sunU * w),
      sy = round(sunV * h)
    const ramp = (inks) => palette(inks, light).map((c) => 'rgb(' + c.join(',') + ')')
    gradient(base, 0, h, ramp(clearSky))
    base.globalAlpha = night * (1 - nightDepth * 0.74)
    glow(base, (w * nightX) / 100, h, w * 0.54, h * 0.74, '#fa8baca8')
    base.globalAlpha = twilight * (east ? 0.85 : 0.5)
    glow(base, east ? w : 0, h, w * 0.87, h, '#485edbd9')
    base.globalAlpha = twilight + daylight * warmth
    glow(base, sx, h, w * 0.52, h * 0.76, east ? '#ffe6aacc' : '#ff885bc9')
    base.globalAlpha = daylight
    glow(base, sx, sy, w * 0.42, h * 0.95, '#cff7ff72')
    base.globalAlpha = night + twilight * 0.85
    base.drawImage(starfield.canvas, 0, 0)
    base.globalAlpha = 1
    const mx = round(moonU * w),
      my = round(moonV * h)
    const sunRadius = round((radius * light.sunSize) / 18)
    moon(base, mx, my, radius, light)
    sun(base, sx, sy, sunRadius, light)
    opening.clearRect(0, 0, w, h)
    breakInClouds(sx, sy, sunRadius, light.sunlight)
    if (light.moonshine) breakInClouds(mx, my, radius, light.moonLight)
    opening.globalCompositeOperation = 'source-in'
    opening.drawImage(base.canvas, 0, 0)
    opening.globalCompositeOperation = 'source-over'
    gradient(gloom, 0, h, ramp(stormSky))
    fair = paintFair(light)
    front = paintFront(light)
    lastMinute = light.minute
    lastMoon = light.moon.fraction
  }

  return function draw(g, t, { cover, rain, wind, light }) {
    if (lastMinute !== light.minute || lastMoon !== light.moon.fraction) relight(light)
    g.drawImage(base.canvas, 0, 0)
    for (const [x, y, phase] of stars) {
      if (light.moonshine && Math.hypot(x - w * light.moonU, y - h * light.moonV) < radius + 2) continue
      g.globalAlpha = (1 - light.daylight) * (0.45 + 0.38 * sin(t * 1.5 + phase))
      rect(g, '#e6dcff', x - 1, y, 3, 1)
      rect(g, '#e6dcff', x, y - 1, 1, 3)
    }
    g.globalAlpha = 1
    g.drawImage(fair, round(-32 + 23 * cos(t * 0.037)), 0)
    g.drawImage(opening.canvas, 0, 0)
    if (cover > 0) {
      g.globalAlpha = cover
      g.drawImage(gloom.canvas, 0, 0)
      g.drawImage(front, round(-32 + 28 * cos(t * 0.058)), 0)
      // A diffuse patch of light travels behind the cloud deck.
      g.globalAlpha = cover * light.daylight * 0.56
      glow(g, w * light.sunU, h * light.sunV, w * 0.34, h * 0.65, '#dbeeff9c')
      g.globalAlpha = cover * light.twilight * 0.87
      glow(g, w * light.sunU, h * light.sunV, w * 0.34, h * 0.65, light.east ? '#ffe5bd9c' : '#ffc49fa1')
      g.globalAlpha = cover * light.night * (1 - 0.7 * light.nightDepth)
      glow(g, (w * light.nightX) / 100, h, w * 0.44, h * 0.6, '#db99bd83')
      g.globalAlpha = cover * light.moonshine * 0.54
      glow(g, w * light.moonU, h * light.moonV, w * 0.31, h * 0.68, '#c5dbff8f')
    }
    if (wind > 0) {
      bands ??= cyclone()
      g.globalAlpha = wind
      glow(g, w * 0.51, h * 0.32, w * 0.15, h * 0.36, '#aecbf5de')
      g.globalAlpha = wind * light.twilight
      glow(g, w * 0.51, h * 0.32, w * 0.15, h * 0.36, '#fbc3cede')
      g.globalAlpha = wind
      g.save()
      g.translate(w * 0.51, h * 0.32)
      g.scale(max(w * 0.51, h * 1.76) / 176, (h * 0.91) / 176)
      g.rotate(-t * 0.038)
      g.drawImage(bands, -176, -176)
      g.restore()
      g.globalAlpha = wind * light.night * 0.25
      rect(g, '#0b103c', 0, 0, w, h)
      g.globalAlpha = wind * light.daylight * 0.45
      glow(g, w * light.sunU, h * light.sunV, w * 0.55, h * 0.92, '#d1eaffad')
      g.globalAlpha = wind * 0.24
      g.drawImage(fair, round(-32 + 30 * sin(t * 0.085)), 0)
    }
    if (rain > 0) {
      g.globalAlpha = rain * (0.57 + 0.38 * wind)
      g.drawImage(veil.canvas, round(-32 + 26 * cos(t * 0.18)), 0)
    }
    g.globalAlpha = 1
  }
}
