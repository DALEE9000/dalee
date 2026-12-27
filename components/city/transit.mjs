import { cos, dice, floor, glow, gradient, layer, line, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { garden, poly, tree } from './paint.mjs'

function ferry(g, p, x, y, t) {
  g.save()
  g.translate(x, y)
  const orange = p.ink(0xaf4423, 0xff7426, 0xff7224)
  for (let i = 0; i < 28; i++) {
    const u = (t * 9 + i * 7.3) % 30
    rect(g, '#bfffff93', 18 + u, floor((0.7 + sin(2.9 * i)) * (1 + u / 10)), 2 + u * 0.15)
  }
  rect(g, '#102a47', -17, -3, 35, 4)
  rect(g, orange, -21, -5, 41, 3)
  rect(g, p.white, -18, -9, 34, 4)
  rect(g, orange, -16, -13, 28, 4)
  rect(g, p.white, -17, -14, 30)
  rect(g, p.edge, -15, -12, 25, 2)
  rect(g, p.white, -11, -17, 9, 3)
  rect(g, p.edge, -10, -16, 7)
  rect(g, p.edge, -5, -20, 1, 4)
  rect(g, '#ff533b', -5, -20)
  for (let i = -16; i < 15; i += 3) {
    rect(g, p.lamps ? '#ffd26d' : p.glass[1], i, -8, 2, 2)
    rect(g, i % 2 ? p.gold : p.white, i, -12, 1, 2)
  }
  rect(g, p.white, -19, 0, 41)
  g.restore()
}

// The skyline is reflected once per lighting change. Ripple each scan line
// separately so the towers stay opposite their reflections.
export function river(w, y, rail, p, light, city) {
  const h = rail - y + 58, mirror = layer(w + 20, h), rng = dice(125)
  gradient(mirror, 0, h, p.river)
  mirror.save()
  mirror.globalAlpha = 0.32
  mirror.translate(10, 2)
  mirror.scale(1, -0.69)
  mirror.drawImage(city, 0, -y)
  mirror.restore()
  const ripples = Array.from({ length: round(w * h / 48) }, () => [rng() * w, rng(), rng() * 16])
  const path = light.daylight + light.twilight > 0.1 ? light.sunU : light.moonU
  return (g, t) => {
    for (let i = 0; i < h; i++) {
      const v = i / h
      const dx = (1.6 + 4 * v) * (sin(i * 2.01 + t * 2) + sin(i * 0.41 - t * 2.8))
      g.drawImage(mirror.canvas, 10 + round(dx), i, w, 1, 0, y + i, w, 1)
    }
    for (const [u, v, phase] of ripples) {
      const x = (u + t * (1.65 + 4 * v)) % w
      const row = y + v * h + sin(t + phase)
      const flare = Math.abs(x - path * w) < (4 + v * 27) * (1 + 0.5 * sin(phase))
      g.globalAlpha = 0.24 + 0.62 * (0.5 + 0.5 * cos(t * 2.4 + phase)) ** 3
      rect(g, flare ? p.white : phase < 8 ? '#1d296578' : p.glass[5], x, row, 1 + v * 8)
    }
    g.globalAlpha = 1
  }
}

function panels(g, p, x, y, size) {
  const dx = round(size * 0.36), h = round(size * 0.56)
  const blue = p.ink(0x182859, 0x43367d, 0x1359ac)
  const edge = p.ink(0x3c66ae, 0xb4a8de, 0x98ddff)
  rect(g, p.edge, x + size * 0.6, y, 3, h + 7)
  for (let j = 0; j <= h; j++) {
    const u = x + dx - round(j * dx / h)
    const c = j % 5 === 0 ? edge : j % 5 === 1 ? p.glass[0] : blue
    rect(g, c, u, y + j, size)
    for (let i = 0; i < size; i += 7) rect(g, edge, u + i, y + j)
    rect(g, '#e4fff747', u + size * 0.46 - j * 0.26, y + j, size * 0.18)
    rect(g, p.stone[4], u, y + j)
    rect(g, p.stone[1], u + size, y + j, 2)
  }
  rect(g, p.edge, x, y + h, size + 2, 3)
  rect(g, edge, x, y + h, size + 1)
  rect(g, p.white, x + dx, y, size)
}

function train(p, length, n) {
  const g = layer(length * n + 13, 19)
  for (let car = 0; car < n; car++) {
    const x = car * length
    rect(g, p.edge, x, 6, length, 10)
    rect(g, p.stone[1], x + 2, 2, length - 2, 13)
    rect(g, p.white, x + 1, 2, length - 2, 11)
    rect(g, p.stone[3], x + 3, 1, length - 6)
    rect(g, p.glass[0], x + 2, 5, length - 4, 5)
    rect(g, p.glass[2], x + 2, 11, length - 4, 2)
    rect(g, p.teal, x + 2, 12, length - 3)
    for (let i = 4; i < length - 6; i += 6) {
      rect(g, p.lamps ? '#ffdb85' : p.glass[3], x + i, 6, 4, 3)
      rect(g, p.lamps ? '#fff6cc' : p.glass[5], x + i, 6, 4)
      if (i % 4 === 2) rect(g, p.edge, x + i + 1, 8, 2)
    }
    for (const u of [x + 4, x + length - 9]) {
      rect(g, p.edge, u, 15, 6, 2)
      rect(g, p.gold, u, 4, 4, 10)
      rect(g, p.glass[1], u + 1, 5, 2, 4)
    }
  }
  const x = length * n - 1
  poly(g, p.white, [[x - 4,2],[x + 3,3],[x + 12,11],[x + 12,14],[x - 4,14]])
  poly(g, p.edge, [[x - 3,4],[x + 2,4],[x + 9,10],[x - 2,10]])
  line(g, p.glass[4], x + 1, 5, x + 6, 9)
  rect(g, p.teal, x - 5, 12, 16)
  rect(g, p.edge, x, 14, 12, 2)
  rect(g, '#fffeb0', x + 10, 11, 3, 2)
  rect(g, '#ff4931', 0, 11, 2, 2)
  return g.canvas
}

export function transit(w, h, base, rail, p) {
  const lower = layer(w, h), trees = layer(w, h), rng = dice(172)
  const spacing = round(max(47, min(93, w / 7)))
  for (let x = round(spacing * 0.4); x < w + spacing; x += spacing) {
    const s = p.stone
    rect(lower, s[0], x - 5, rail + 8, 12, h - rail)
    rect(lower, s[2], x - 4, rail + 8, 6, h - rail)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        line(lower, side === 1 ? s[1] : s[3], x + side * i, rail + 27, x + side * (i + 21), rail + 8)
    }
  }
  rect(lower, p.edge, 0, rail, w, 10)
  rect(lower, p.stone[4], 0, rail + 1, w, 3)
  rect(lower, p.glass[2], 0, rail + 5, w, 3)
  rect(lower, p.teal, 0, rail + 5, w)
  for (let x = 0; x < w; x += 6) {
    rect(lower, p.stone[1], x, rail + 2, 1, 2)
    if (x % 30 === 0) rect(lower, p.gold, x, rail + 7, 3)
  }
  const pv = max(24, min(48, round(w * 0.085)))
  // Near bank, with a broad lawn between groves, and photovoltaic canopies.
  const lawn = rail + 49
  rect(trees, p.leaf[1], 0, rail + 41, w, h - rail)
  gradient(trees, lawn, h, [p.leaf[2], p.leaf[3], p.leaf[1]])
  for (let i = 0; i < w * 3; i++)
    rect(trees, p.leaf[i % 4], rng() * w, lawn + rng() * (h - lawn), 1 + rng() * 6)
  if (h - lawn > 64) {
    const path = round((lawn + h - 19) / 2)
    for (let i = 0; i < w; i++) {
      const y = path + round(sin(i * 0.035) * 7)
      rect(trees, p.stone[2], i, y, 1, 10)
      rect(trees, p.stone[3], i, y, 1, 8)
    }
    for (let i = 0; i < w; i += 37)
      tree(trees, p, rng, i, h - 24, 12 + rng() * 8)
  }
  for (let x = -10; x < w + 15; x += 8) {
    const size = 7 + rng() * 6 + 7 * Math.cos(x / w * Math.PI) ** 4
    tree(trees, p, rng, x, rail + 54, size)
  }
  garden(trees, p, rng, 0, lawn + 6, w, 9)
  const row = min(round(pv * 0.56) + 6, round((h - rail - 33 - pv * 0.56) / 2))
  for (let j = 0; j < 3; j++) {
    const start = w - round(0.264 * w) - j * 11
    const y = rail + 11 + j * row
    for (let x = start; x < w; x += pv + 3) panels(trees, p, x, y, pv)
    garden(trees, p, rng, start - 7, y + pv * 0.63 + 6, w - start, 4)
  }
  for (const side of [0, 1]) {
    for (let i = 0; i < 9; i++) {
      const u = rng() * (side ? 0.068 : 0.23)
      const x = w * (side ? 1 - u : u)
      tree(trees, p, rng, x, rail + 60 + u * 70, 10 + rng() * 15)
    }
    tree(trees, p, rng, side * w, rail + 59, 37)
  }
  garden(trees, p, rng, 0, lawn + 13, w * 0.3, 15)
  const petals = [p.white, p.gold, p.ink(0xa35e89, 0xeb8071, 0xf08089)]
  for (let i = 0; i < w / 4; i++) {
    const x = rng() * w * 0.28, y = lawn + rng() * 12
    rect(trees, p.leaf[2], x, y, 1, 4)
    rect(trees, petals[i % petals.length], x, y, 2, 2)
  }
  gradient(trees, rail + 32, h, ['#0b193100', '#021b2a22', '#06132377'])
  const express = train(p, round(min(54, max(32, w / 11))), w < 400 ? 4 : 5)
  return (g, t, travel) => {
    const fx = round(w + 64 - (w * 0.57 + t * (w + 140) / 39) % (w + 140))
    ferry(g, p, fx, round(base + (rail - base) * 0.52 + sin(t * 2)), t)
    g.drawImage(lower.canvas, 0, 0)
    const x = round((travel + 0.46) % 1 * (w + express.width + 45)) - express.width - 15
    g.drawImage(express, x, rail - 17)
    if (p.lamps) glow(g, x + express.width, rail - 5, 12, 5, '#fff59f96')
    g.drawImage(trees.canvas, 0, 0)
  }
}
