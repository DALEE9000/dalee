import {
  abs,
  clamp,
  cos,
  dice,
  floor,
  gradient,
  layer,
  max,
  min,
  mix,
  noise,
  rect as fill,
  round,
  sin,
  texture,
} from './pixels.mjs'

// Write short runs directly into a reusable image. The water needs tens
// of thousands of pixels but only one canvas upload per frame.
const inks = new Map()
function ink(hex) {
  if (!inks.has(hex)) {
    const rgb = parseInt(hex.slice(1, 7), 16)
    const alpha = hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1
    inks.set(hex, { r: rgb >> 16, g: (rgb >> 8) & 255, b: rgb & 255, alpha })
  }
  return inks.get(hex)
}

const cool = ['#94b8ef', '#d2eaff', '#fffbe1'].map(ink)
const warm = ['#c195b9', '#efb3b9', '#ffebc7'].map(ink)
function reflections(warmth) {
  return cool.map(({ r, g, b }, i) => ({
    r: mix(r, warm[i].r, warmth),
    g: mix(g, warm[i].g, warmth),
    b: mix(b, warm[i].b, warmth),
    alpha: 1,
  }))
}

function rect(image, color, x, y, w = 1, h = 1) {
  const { data, width, height } = image
  const { r, g, b, alpha } = typeof color === 'string' ? ink(color) : color
  x = round(x)
  y = round(y)
  const endX = min(width, x + round(w)),
    endY = min(height, y + h)
  for (let j = max(0, y); j < endY; j++) {
    for (let i = max(0, x); i < endX; i++) {
      const p = 4 * (width * j + i)
      data[p] += (r - data[p]) * alpha
      data[p + 1] += (g - data[p + 1]) * alpha
      data[p + 2] += (b - data[p + 2]) * alpha
    }
  }
}

function beach(w, h, daylight) {
  const sand = layer(w, h),
    rng = dice(430)
  gradient(
    sand,
    0,
    h,
    daylight
      ? ['#bd8895', '#cb9c98', '#ffdfb2', '#e2ab93', '#ad8290', '#725880', '#383154']
      : ['#855e89', '#996d8c', '#b48394', '#855c81', '#67496f', '#453557', '#221e40']
  )
  const image = sand.getImageData(0, 0, w, h)
  for (let i = 0; i < (w * h) / 5; i++) {
    const x = rng() * w,
      y = rng() * h
    const v = texture(x / 44, y / 7) + rng() * 0.32
    rect(image, v > 0.32 ? '#f7bb9a27' : '#2c244530', x, y, 1 + floor(rng() * 4))
  }
  return image.data
}

function depthColors(h, colors) {
  const g = layer(1, h)
  gradient(g, 0, h, colors)
  return g.getImageData(0, 0, 1, h).data
}

// Water coordinates start at the horizon. As a wave approaches the viewer,
// its apparent spacing, crest height and the size of its ripples all grow.
export function ocean(w, h) {
  const rng = dice(102)
  const noon = depthColors(h, ['#26529a', '#236eb5', '#238fc5', '#26a5c5', '#50b9c6', '#89d7dc', '#c1d6db'])
  const dusk = depthColors(h, ['#3d437f', '#435d97', '#316ca1', '#257f9f', '#298fa5', '#6ea3b1', '#8292b1'])
  const night = depthColors(h, ['#192155', '#1c336d', '#1d4383', '#20578b', '#2b6993', '#4d7fa1', '#687aa0'])
  const greyRows = depthColors(h, ['#252d51', '#25395b', '#254561', '#285771', '#3b7186', '#6c899f', '#4e6486'])
  const sandLow = beach(w, h, false),
    sandHigh = beach(w, h, true)
  const shorePixels = new Uint8ClampedArray(sandLow.length)
  const sand = new Uint32Array(shorePixels.buffer)
  let sandLight, lastWarmth, solarColors
  const rows = new Uint8ClampedArray(h * 4)
  const colors = new Uint32Array(rows.buffer)
  const g = new ImageData(w, h)
  const pixels = new Uint32Array(g.data.buffer)
  const shore = Float32Array.from({ length: w }, (_, x) => {
    const u = x / w
    return h * (0.51 + 0.24 * u + 0.055 * sin(u * 9) + 0.018 * texture(x / 28, 8))
  })
  const glints = []
  for (let i = 0; i < (w * h) / 19; i++) {
    const u = rng(),
      z = rng() ** 1.65
    glints.push({ u, y: z * h, z, width: 1 + floor(rng() * (4 + z * 11)), p: rng() * 30 })
  }
  const waves = []
  for (let i = 0; i < 14; i++) {
    const crest = new Float32Array(w + 96)
    const foam = new Float32Array(w + 96)
    for (let x = 0; x < crest.length; x++) {
      crest[x] = texture(x / 41, i * 2.15) + 0.12 * sin(x / 10 + i)
      foam[x] = texture(x / 18, i * 1.65) + 0.4 * noise(x / 2, i)
    }
    waves.push({ crest, foam })
  }
  return (ctx, horizon, t, { cover, wind, light }) => {
    const { daylight, twilight, sunU, moonU, sunlight, moonshine, warmth } = light
    if (sandLight !== daylight) {
      for (let i = 0; i < shorePixels.length; i++) shorePixels[i] = mix(sandLow[i], sandHigh[i], daylight)
      sandLight = daylight
    }
    for (let i = 0; i < rows.length; i++) {
      const clear = noon[i] * daylight + dusk[i] * twilight + night[i] * light.night
      rows[i] = mix(clear, greyRows[i], cover * (0.98 - daylight * 0.34))
    }
    for (let y = 0; y < h; y++) pixels.fill(colors[y], y * w, (y + 1) * w)
    // The two tracks can briefly coexist as the moon sets at dawn.
    const sunStrength = (0.94 * sunlight + 0.28 * twilight) * (1 - cover)
    const moonStrength = moonshine * (1 - cover)
    if (lastWarmth !== warmth) {
      solarColors = reflections(warmth)
      lastWarmth = warmth
    }
    for (const l of glints) {
      const a = sin(l.p + t * 1.2)
      const spread = 0.06 + l.z * 0.25
      const sun = sunStrength * clamp(1 - abs(l.u - sunU) / (spread + warmth * 0.035))
      const moon = moonStrength * clamp(1 - abs(l.u - moonU) / spread)
      const intensity = a + max(sun, moon) * 1.92
      const track = sun > moon ? solarColors : cool
      const color =
        intensity > 2.25
          ? track[2]
          : intensity > 1.55
            ? track[1]
            : intensity > 1
              ? track[0]
              : intensity > 0.72
                ? '#98cedb87'
                : intensity > 0
                  ? '#94b3de45'
                  : '#182f624f'
      rect(g, color, l.u * w + a * 2, l.y + cos(t + l.p) * l.z * 2, max(1, l.width * (0.9 + 0.4 * a)))
    }
    for (let i = 0; i < waves.length; i++) {
      const { crest, foam } = waves[i]
      const progress = ((i + t * 0.205) % waves.length) / waves.length
      const d = progress * progress
      const height = (0.55 + d * 5.5) * (1 + wind * 1.6)
      const shift = round(46 + 42 * sin(i * 5 + t * 0.17))
      const arrival = sin(t * 0.75 + i * 12)
      for (let x = 0; x < w; x++) {
        const j = x + shift
        const y = round(d * h + height * (crest[j] * 1.35 + 0.45 * sin(t * 0.6 + x * 0.034 + i)))
        if (y < 0 || y > shore[x] + h * 0.09) continue
        const v = foam[j] + 0.14 * arrival
        const face = round(height * (1 + 0.5 * crest[j]))
        rect(g, '#142a5647', x, y, 1, face + 1)
        if (v < -0.16) continue
        rect(g, '#8cdded77', x, y - 1)
        if (v > 0.08) rect(g, '#17396691', x, y + 1, 1, max(1, face - 1))
        if (v > 0.32 - d * 0.17 - wind * 0.1) {
          const lip = max(1, round(face * (v + 0.08)))
          rect(g, '#62accb', x, y - lip, 1, lip)
          rect(g, '#c5e6e9', x, y - lip, 1, 1 + floor(lip * 0.3))
          if (v > 0.46) rect(g, '#f3e8eb', x, y - lip - 1)
        }
      }
    }
    // Swash and backwash. Each stretch of beach has a slightly different
    // phase, leaving a darker wet strip and a lace edge of receding foam.
    const period = t * 0.94
    for (let x = 0; x < w; x++) {
      const advance = sin(period + x * 0.025) + 0.38 * cos(1.74 * period - x * 0.052)
      const edge = round(shore[x] + h * (0.037 * advance + 0.013 * noise(x * 0.28, t * 0.48)))
      const edge2 = round(shore[x] + h * 0.07)
      const rim = round(h * (0.026 + 0.012 * sin(period + x * 0.17)))
      for (let p = edge * w + x; p < pixels.length; p += w) pixels[p] = sand[p]
      rect(g, '#29214f67', x, edge, 1, edge2 - edge)
      rect(g, '#39234c94', x, edge, 1, 2)
      rect(g, '#f9adab69', x, edge2)
      rect(g, '#91c6d6', x, edge - rim, 1, rim)
      rect(g, '#e0deec', x, edge - 2, 1, 2)
      for (let i = 1; i <= rim * 2; i += 2) {
        const lace = noise(x * 0.26 - i * 0.13, i * 0.53 + period)
        if (lace > 0.03) rect(g, lace > 0.21 ? '#fcf1e9' : '#bad9e6', x, edge - i)
      }
    }
    ctx.putImageData(g, 0, horizon)
    if (cover || light.night) {
      ctx.globalAlpha = cover * (0.28 - 0.1 * daylight) + light.night * (0.36 - 0.14 * cover)
      fill(ctx, '#0e1034', 0, horizon, w, h)
      ctx.globalAlpha = 1
    }
  }
}
