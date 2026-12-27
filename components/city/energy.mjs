import { cos, dice, glow, layer, line, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { garden, oval, poly } from './paint.mjs'

function coolingTower(g, p, x, y, h, r) {
  const s = p.stone
  for (let j = 0; j < h; j++) {
    const u = j / h
    const a = round(r * Math.sqrt(0.34 + 1.24 * (u - 0.24) ** 2))
    for (let i = -a; i <= a; i++) {
      const f = i / a * (p.east > 0.5 ? 1 : -1)
      const shade = f < -0.88 ? 3 : f < -0.23 ? 4 : f < 0.11 ? 3 : f < 0.43 ? 2 : 1
      rect(g, s[shade], x + i, y - h + j)
    }
    if (j % 7 === 0) rect(g, '#294f6e29', x - a, y - h + j, 2 * a)
  }
  const lip = round(r * 0.67)
  rect(g, s[1], x - lip, y - h, 2 * lip + 1, 2)
  rect(g, s[4], x - lip, y - h, 2 * lip + 1)
  rect(g, p.teal, x - lip, y - h + 4, 2 * lip)
  for (let i = -r; i < r; i += 3) line(g, s[0], x + i, y, x + i + 1, y - 3)
}

function reactor(g, p, x, y, r) {
  const s = p.stone
  for (let i = -r; i <= r; i++) {
    const h = round(r * 0.92 + Math.sqrt(r * r - i * i))
    rect(g, s[i < -r * 0.68 ? 3 : i < 0 ? 4 : i < r * 0.45 ? 3 : 2], x + i, y - h, 1, h)
    rect(g, s[5], x + i, y - h)
  }
  rect(g, p.glass[1], x - r - 1, y - r, 2 * r + 3, 3)
  rect(g, p.teal, x - r, y - r, 2 * r)
  rect(g, p.stone[0], x, y - r * 2 - 3, 1, 4)
}

function rotor(g, p, x, y, r, angle) {
  for (let i = 0; i < 3; i++) {
    const a = angle + Math.PI * 2 / 3 * i
    const dx = cos(a) * r, dy = sin(a) * r
    const fin = (u, v) => [x + u * dx - v * dy, y + u * dy + v * dx]
    poly(g, p.stone[2], [fin(0, 0), fin(0.34, 0.08), fin(1, 0), fin(0.2, -0.04)])
    line(g, p.white, x, y, x + dx, y + dy)
    line(g, p.white, ...fin(0.18, -0.04), ...fin(0.52, -0.02))
    line(g, '#fa7050', ...fin(0.93, 0), ...fin(1, 0))
  }
  oval(g, p.stone[5], x, y, 2)
  rect(g, p.glass[1], x, y, 2, 2)
}

export function energy(w, base, p) {
  const g = layer(w, base + 20), rng = dice(411)
  const k = min(w / 530, base / 172)
  const quay = base + 6
  const turbines = [[0.766, 50, 19], [0.929, 62, 22], [0.986, 40, 14]].map(([f, h, r]) => {
    const x = round(w * f), y = round(base - h * max(0.95, k))
    poly(g, p.stone[2], [[x, y],[x + 3, quay],[x - 2, quay]])
    line(g, p.white, x, y, x - 1, quay)
    return [x, y, round(r * max(0.65, k))]
  })
  const towers = [[0.815, 0.88], [0.872, 1.05]].map(([f, scale]) => {
    const x = round(w * f), h = round(41 * max(k, 0.86) * scale), r = round(14 * max(0.62, k) * scale)
    coolingTower(g, p, x, quay, h, r)
    return [x, quay - h, r]
  })
  rect(g, p.stone[2], w * 0.74, quay - 5, w * 0.26, 5)
  for (const f of [0.8, 0.86, 0.95]) {
    const x = w * f
    rect(g, p.stone[4], x, quay - 10, 16, 8)
    rect(g, p.glass[1], x, quay - 8, 16, 4)
    for (let j = 0; j < 15; j += 3) rect(g, p.lamps ? p.gold : p.glass[4], x + j, quay - 7, 2, 2)
  }
  reactor(g, p, round(w * 0.779), quay, round(11 * k))
  reactor(g, p, round(w * 0.91), quay, round(12 * k))
  rect(g, p.edge, w * 0.73, quay, w * 0.27, 4)
  rect(g, p.stone[3], w * 0.73, quay, w * 0.27)
  garden(g, p, rng, w * 0.73, quay - 1, w * 0.27, 4)
  return (ctx, t) => {
    // Condensing water drifts and disperses before reaching the rotor tips.
    for (const [x, y, r] of towers) {
      for (let j = 0; j < 12; j++) {
        const u = (j / 12 + t / 6) % 1
        const cx = x - r * (u * u + 0.28 * sin(3 * j + u * 3))
        ctx.globalAlpha = 0.56 * (1 - u) ** 1.6
        oval(ctx, p.stone[5], cx, y - u * r * 3, r * (0.4 + 0.65 * u), r * (0.28 + u * 0.41))
      }
    }
    ctx.globalAlpha = 1
    ctx.drawImage(g.canvas, 0, 0)
    for (const [x, y, r] of turbines) {
      rotor(ctx, p, x, y, r, x + t * (0.73 + 3.7 / r))
      if (p.lamps && sin(t * 2) > 0.55) glow(ctx, x, y, 4, 4, '#ff4343bf')
    }
  }
}
