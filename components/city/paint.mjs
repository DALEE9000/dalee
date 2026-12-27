import { floor, line, max, min, rect, round } from '../coast/pixels.mjs'

// Horizontal scan lines keep curved roofs, leaves and sloped façades on
// the same pixel grid as the tiny windows, even at non-integer CSS scales.
export function oval(g, color, x, y, rx, ry = rx) {
  const r = max(1, round(ry))
  for (let j = -r; j <= r; j++) {
    const dx = round(rx * Math.sqrt(1 - (j / (r + 0.15)) ** 2))
    rect(g, color, x - dx, y + j, dx * 2 + 1)
  }
}

export function poly(g, color, points) {
  const rows = points.map(p => round(p[1]))
  for (let y = min(...rows); y < max(...rows); y++) {
    const hits = []
    for (let a = 0, b = points.length - 1; a < points.length; b = a++) {
      if ((rows[a] > y) === (rows[b] > y)) continue
      const f = (y - rows[a]) / (rows[b] - rows[a])
      hits.push(round(points[a][0] + (points[b][0] - points[a][0]) * f))
    }
    hits.sort((a, b) => a - b)
    for (let i = 0; i < hits.length; i += 2)
      rect(g, color, hits[i], y, hits[i + 1] - hits[i] + 1)
  }
}

// A dark mass, lit clumps and a broken rim of individual leaves.
export function foliage(g, p, rng, x, y, r, shade = 0) {
  const c = p.leaf
  oval(g, c[shade], x, y, r, r * 0.72)
  for (let i = 0; i < 4 + r * 0.8; i++) {
    const u = rng() * 2 - 1
    const v = (rng() - 0.8) * Math.sqrt(1 - u * u)
    const a = x + u * r, b = y + v * r
    const s = max(1, r * (0.12 + rng() * 0.27))
    const index = min(4, shade + floor(1.5 - v * 2.6 + u * (p.east - 0.5)))
    oval(g, c[index], a, b, s, s * 0.78)
    for (let j = 0; j < s * 1.3; j++)
      rect(g, c[index + 1], a + (rng() * 2 - 1) * s, b - rng() * s, 1 + rng())
  }
}

export function tree(g, p, rng, x, y, r) {
  const top = y - r * 1.75
  rect(g, p.edge, x - 1, top, max(1, r * 0.28), r * 1.8)
  line(g, p.edge, x, top + r, x + r * 0.65, top)
  foliage(g, p, rng, x, top, r)
  foliage(g, p, rng, x - r * 0.55, top + r * 0.26, r * 0.56)
}

export function garden(g, p, rng, x, y, width, height) {
  for (let i = 0; i < width; i += max(2, round(height * 0.8))) {
    const r = height * (0.38 + rng() * 0.55)
    foliage(g, p, rng, x + i, y - r * 0.37, r, rng() < 0.4 ? 1 : 0)
    if (rng() < 0.34) rect(g, p.leaf[2], x + i, y, 1, height * rng() * 2)
  }
}
