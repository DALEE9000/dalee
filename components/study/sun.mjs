import {
  abs, clamp, cos, dice, floor, glow, gradient, layer, line, max, min,
  mix, noise, rect, round, sin, texture,
} from '../coast/pixels.mjs'

const turn = Math.PI * 2
const orbit = turn / 24

// Local polar coordinates about the solar centre. The same circle determines
// the photosphere, the corona and the footpoints of every strand.
export function limb(width, height) {
  const x = 1.11 * width
  const rise = min(0.70 * height, 0.93 * width)
  const run = 0.79 * width
  const r = (run * run + rise * rise) / (2 * rise)
  const y = height - rise + r
  return { x, y, r, at: u => y - Math.sqrt(max(0, r * r - (x - u * width) ** 2)) }
}

function planet(g, x, y, r) {
  glow(g, x, y, r * 1.8, r * 1.8, '#5fbaff57')
  const colors = ['#100e33', '#171746', '#1e2556', '#243e73', '#2f6390', '#449eaf',
    '#58d3c5', '#a5f7c8', '#fff2b8']
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      const u = i / r, v = j / r, d = u * u + v * v
      if (d > 1) continue
      const z = Math.sqrt(1 - d)
      const light = u * 0.66 + v * 0.48 - z * 0.56
      const clouds = texture(4 * u, 8 * v + 3 * u - 2 * z + noise(u * 5, v * 6) * 2)
      const ink = (light + 0.3) * 6 + clouds * (light < 0 ? 1.4 : 4) + (d > 0.84 ? 1.4 : 0)
      rect(g, colors[round(clamp(ink / 8) * 8)], x + i, y + j)
    }
  }
  glow(g, x + 0.8 * r, y + 0.55 * r, r, r, '#67ffd435')
}

function galaxy(g, w, h, sun, tall) {
  const rng = dice(970)
  gradient(g, 0, h, ['#08051e', '#171244', '#31215b', '#984168'])
  const image = g.getImageData(0, 0, w, h)
  const stars = []
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      const a = x / w, b = y / h
      const dust = texture(x / 41, y / 26)
      const band = b + 0.97 * a - 0.69 + dust * 0.28
      const cloud = texture(x / 16 + dust, y / 13 + 7)
      const nebula = max(0, 0.63 - abs(band) * 2.7 + cloud * 0.53)
      const d = Math.hypot(x - sun.x, y - sun.y) - sun.r
      const hot = clamp(1 - d / (h * 0.68) + dust * 0.14) ** 2
      const rays = noise(Math.atan2(y - sun.y, x - sun.x) * 110, 12)
      const fire = max(0, 1 - d / 32) ** 2 * (1 + rays * 0.6)
      image.data[i] += nebula * 56 + 125 * hot + 119 * fire
      image.data[i + 1] += nebula * (42 - dust * 38) + 18 * hot + 60 * fire
      image.data[i + 2] += nebula * 109 + 14 * hot + 5 * fire
      if (d > 5 && rng() < 0.005 + nebula ** 2 * 0.12) stars.push([x, y, rng()])
    }
  }
  g.putImageData(image, 0, 0)
  const bright = []
  for (const [x, y, p] of stars) {
    if (p > 0.986) {
      glow(g, x, y, 6, 6, '#7ca3ff9f')
      bright.push([x, y, 200 * p])
    }
    g.globalAlpha = 0.22 + 0.78 * p ** 3
    rect(g, rng() > 0.84 ? '#ffdb99' : '#cfdeff', x, y)
  }
  g.globalAlpha = 1
  const px = round(w * (tall ? 0.21 : 0.18)), py = round(tall ? min(h * 0.2, h - 228) : h * 0.31)
  const r = round(min(w * 0.068, h * 0.106))
  planet(g, px, py, r)
  return (g, t) => {
    for (const [x, y, p] of bright) {
      if (Math.hypot(x - px, y - py) <= r) continue
      const flash = (0.5 + 0.5 * sin(t * orbit * 6 + p)) ** 3
      g.globalAlpha = flash
      rect(g, '#ffe9d4', x - 1, y, 3)
      rect(g, '#f0f9ff', x, y - 2, 1, 5)
    }
    const streak = (t + 2) % 12
    if (streak < 1.7) {
      const x = w * 0.43 - streak * 42, y = h * 0.06 + streak * 24
      g.globalAlpha = sin(Math.PI * streak / 1.7)
      line(g, '#c6dbff55', x + 20, y - 11, x, y)
      line(g, '#eaeaff', x + 4, y - 2, x, y)
      glow(g, x, y, 5, 5, '#abbfffaa')
    }
    g.globalAlpha = 1
  }
}

const heat = [0x81204b, 0xb12341, 0xdf3542, 0xf64d32, 0xff7225, 0xff952b,
  0xffb337, 0xffd453, 0xffec88, 0xfff8ca]

// Cache the foreshortened granulation. Only the small patch of visible
// photosphere needs to change temperature from frame to frame.
function surface(w, h, sun) {
  const g = layer(w, h)
  const pixels = g.createImageData(w, h)
  const colors = new Uint32Array(pixels.data.buffer)
  const inks = heat.map(c => 0xff000000 | ((c & 255) << 16) | (c & 65280) | (c >> 16))
  const cells = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = sun.r - Math.hypot(x - sun.x, y - sun.y)
      if (d < -4) continue
      const u = sun.r * Math.atan2(x - sun.x, sun.y - y)
      const v = Math.sqrt(max(0, d) * 86)
      const grain = noise(x * 0.63, y * 0.63)
      if (d < -0.3 + 3 * grain) continue
      const a = texture(u * 0.044, v * 0.06)
      const b = texture(u * 0.14 + 3 * a, v * 0.28 + 2 * a)
      const bright = 3.2 + 2.6 * a + 3.8 * b + 1.7 * grain + max(0, 6 - d * 0.46)
      cells.push([x + y * w, bright, 6 * a + 3 * b + u * 0.05])
    }
  }
  return (ctx, t) => {
    for (const [index, value, phase] of cells) {
      const flicker = 0.55 * sin(orbit * t * 5 + phase) + 0.33 * cos(orbit * t * 8 - phase)
      colors[index] = inks[max(0, min(9, round(value + flicker)))]
    }
    g.putImageData(pixels, 0, 0)
    ctx.drawImage(g.canvas, 0, 0)
  }
}

// Each bundle is anchored at both ends. Its strands wind around a common
// arch, with a travelling disturbance and brighter knots of flowing plasma.
function arcade(w, h, sun, tall) {
  const rng = dice(1703)
  const strands = [], feet = []
  function bundle(start, end, height, tilt, count, spread, power) {
    // Leave headroom for the pulse when the window is nearly square.
    const lift = min(w * 0.46, h * (w < 1.55 * h ? 0.377 : 0.415)) * height
    const shear = tilt * lift
    for (const u of [start, end]) feet.push([u * w, sun.at(u), power])
    for (let i = 0; i < count; i++) {
      const a = start + (rng() - 0.5) * spread * 0.31
      const b = end + (rng() - 0.5) * spread * 0.48
      const high = lift * (1 + (rng() - 0.54) * spread * 2.8)
      const lean = shear + (rng() - 0.5) * spread * lift * 2
      const winding = (rng() - 0.5) * spread * lift
      const phase = rng() * turn
      const drive = (i % 4 === 0 ? -1 : 1) * (4 + floor(rng() * 6))
      const strength = power * (0.24 + 0.95 * rng() ** 3)
      const path = []
      const n = round(2 * high + (b - a) * w)
      for (let j = 0; j <= n; j++) {
        const s = j / n, arc = sin(s * Math.PI), u = 0.5 - 0.5 * cos(s * Math.PI)
        const x = mix(a, b, u) * w + lean * arc
        const y = mix(sun.at(a), sun.at(b), u) - high * arc
        const twist = phase + s * 11
        const width = arc * winding
        path.push([x + width * cos(twist), y + width * 0.48 * sin(twist), s, arc, noise(14 * s, phase)])
      }
      strands.push({ path, phase, drive, strength })
    }
  }
  const shift = tall ? 0.11 : 0
  bundle(0.395 + shift, 0.571 + shift, 0.29, -0.57, 10, 0.15, 0.74)
  bundle(0.487 + shift, 0.812 + shift * 0.5, tall ? 0.73 : 0.91, tall ? -0.24 : -0.49, 19, 0.16, 0.93)
  bundle(0.502 + shift, 0.796 + shift * 0.5, 0.61, tall ? -0.18 : -0.37, 9, 0.19, 0.78)
  bundle(0.689, 0.887, 0.39, -0.12, 11, 0.21, 0.75)
  bundle(0.913, 1.027, 0.22, -0.29, 8, 0.16, 0.72)

  const g = layer(w, h), image = g.createImageData(w, h)
  const field = new Float32Array(w * h), horizontal = new Float32Array(w * h)
  function emit(x, y, value) {
    const i = floor(x), j = floor(y)
    if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return
    const u = x - i, v = y - j, k = j * w + i
    field[k] += value * (1 - u) * (1 - v)
    field[k + 1] += value * u * (1 - v)
    field[k + w] += value * (1 - u) * v
    field[k + w + 1] += value * u * v
  }
  return (ctx, t, pulse) => {
    field.fill(0)
    const a = t * orbit
    for (const { path, phase, drive, strength } of strands) {
      const amplitude = strength * (0.65 + pulse + 0.32 * sin(3 * a + phase))
      for (const [x, y, s, arc, knot] of path) {
        const wave = s * 17 - drive * a + phase
        const surge = 0.5 + 0.5 * cos(wave + knot * 1.3)
        const dx = arc * (2 * sin(2 * a + s * 8) + 1.3 * cos(wave * 2) - 3 * pulse + knot * 3)
        const dy = arc * (2.7 * cos(3 * a + s * 6) - 6 * pulse + sin(wave) + knot * 4)
        emit(x + dx, y + dy, amplitude * (0.42 + 0.74 * surge + 2.1 * surge ** 9))
      }
    }
    // Separable scattering halo around a one-pixel incandescent core.
    for (let i = 0; i < field.length; i++) {
      const x = i % w
      horizontal[i] = field[i] * 3 + (x > 1 ? 2 * field[i - 1] + field[i - 2] : 0)
        + (x < w - 2 ? 2 * field[i + 1] + field[i + 2] : 0)
    }
    for (let i = 0; i < field.length; i++) {
      const halo = 3 * horizontal[i] + (i >= 2 * w ? 2 * horizontal[i - w] + horizontal[i - 2 * w] : 0)
        + (i < field.length - 2 * w ? 2 * horizontal[i + w] + horizontal[i + 2 * w] : 0)
      const v = field[i] + halo * 0.016
      image.data[4 * i] = v * 360
      image.data[4 * i + 1] = v * v * 36 + v * 29
      image.data[4 * i + 2] = min(39, v * 63) + max(0, v - 2) * 41
      image.data[4 * i + 3] = 255
    }
    g.putImageData(image, 0, 0)
    ctx.globalCompositeOperation = 'lighter'
    ctx.drawImage(g.canvas, 0, 0)
    for (const [x, y, power] of feet) {
      const r = (16 + 3 * sin(a * 4 + x) + pulse * 9) * power
      glow(ctx, x, y, 2 * r, r * 1.5, '#ff761c99')
      glow(ctx, x, y, r, r * 0.67, '#ffdc7ccf')
    }
    ctx.globalCompositeOperation = 'source-over'
  }
}

export function observatory({ w, desk, tall, board }) {
  const left = tall ? 0 : board - 1
  const width = w - left, height = max(1, desk - 24)
  const sun = limb(width, height)
  const space = layer(width, height)
  const starlight = galaxy(space, width, height, sun, tall)
  const disk = surface(width, height, sun)
  const plasma = arcade(width, height, sun, tall)
  return (g, t, pulse) => {
    g.save()
    g.translate(left, 0)
    g.drawImage(space.canvas, 0, 0)
    starlight(g, t)
    disk(g, t)
    plasma(g, t, pulse)
    g.restore()
  }
}
