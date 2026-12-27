import { dice, floor, glow, line, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { garden, oval, poly } from './paint.mjs'

const warm = ['#ffae52', '#ffe29c', '#ffce72', '#fffaaf', '#ffc769']
const cool = ['#bfeafa', '#87c7f9', '#5cd6ed', '#ffe291']

// Different seeds for architecture and occupancy keep the silhouette fixed
// when the office lights go down and the apartment windows come on.
function windows(g, p, x, y, w, h, rng, homes = false, pitch = 3) {
  const occupied = homes ? p.homes : p.offices
  for (let j = 1; j < h - 1; j += pitch) {
    const row = rng()
    for (let i = 1; i < w - 1; i += 2) {
      const lit = rng() * 0.72 + row * 0.28 < occupied
      const colors = homes || row > 0.72 ? warm : cool
      const v = rng()
      const color = lit ? colors[floor(v * colors.length)] : v < 0.36 ? '#06153d50' : '#c0fdff35'
      rect(g, color, x + i, y + j, pitch > 3 ? 1 : 1 + (v > 0.84), pitch > 3 ? 2 : 1)
    }
  }
}

function buildings(g, p, w, base, depth, rng, lights) {
  const scale = min(base / 180, w / 385)
  const glass = p.glass
  for (let x = -8; x < w;) {
    const size = round((7 + rng() * 18) * scale) + 3
    const bulk = 0.32 + 0.68 * sin(Math.PI * x / w) ** 2
    const h = round((12 + rng() ** 1.35 * [49, 87, 57, 27][depth]) * bulk * base / 180)
    const y = base - h
    const lit = round(size * (p.east > 0.5 ? 0.35 : 0.67))
    const tone = floor(rng() * 2)
    const facade = [p.haze, p.far, glass[tone + 2], glass[tone + 1]][depth]
    rect(g, facade, x, y, size, h)
    const a = x + (p.east > 0.5 ? lit : 0)
    rect(g, '#27287348', a, y, size - lit, h)
    rect(g, '#fffac965', x, y, size)
    rect(g, facade, x + 2, y - 2, size * 0.48, 2)
    if (rng() > 0.63) rect(g, facade, x + 4, y - 3 - h / 6, 1, 2 + h / 6)
    if (depth > 0) {
      const band = floor(rng() * 3)
      if (band === 0) for (let j = 3; j < h; j += 3) rect(g, '#c3f7ff44', x, y + j, size)
      if (band === 1) for (let j = 2; j < size; j += 3) rect(g, '#d7fff754', x + j, y, 1, h)
      windows(g, p, x, y, size, h, lights, depth === 3, 3)
    }
    x += size + floor(rng() * 4) - 2
  }
}

// One World Trade Center. The triangles meet halfway up the shaft.
function freedom(g, p, x, floorY, height, r, lights) {
  const y = floorY - height, c = p.glass
  const s = round(r * 0.66), mid = y + round(height * 0.56)
  poly(g, c[3], [[x - r, floorY], [x - s, y], [x + s, y], [x + r, floorY]])
  poly(g, c[4], [[x - r, floorY], [x - s, y], [x + 1, mid]])
  poly(g, c[2], [[x + r, floorY], [x + s, y], [x + 1, mid]])
  poly(g, c[5], [[x - s, y], [x + s, y], [x + 1, mid]])
  for (let j = y + 5; j < floorY; j += 3) {
    const a = s + round((r - s) * (j - y) / height)
    rect(g, '#15245c40', x - a, j, 2 * a)
  }
  windows(g, p, x - s, y + 4, s * 2, height - 4, lights)
  line(g, c[6], x - s, y, x - r, floorY)
  line(g, c[6], x - s, y, x + 1, mid)
  line(g, c[5], x + 1, mid, x + r, floorY)
  line(g, c[4], x + r, floorY, x + s, y)
  rect(g, c[0], x - s, y, 2 * s + 1, 4)
  rect(g, p.white, x - s, y, 2 * s + 1)
  const mast = round(height * 0.23)
  rect(g, p.stone[2], x - 1, y - mast + 4, 3, mast - 4)
  rect(g, p.white, x, y - mast, 1, mast)
  for (let j = 3; j <= 8; j += 2) rect(g, p.stone[4], x - 3, y - j, 7)
  return y - mast
}

function empire(g, p, x, base, h, r, lights) {
  const s = p.stone
  // Limestone piers and the illuminated setbacks below the mooring mast.
  for (const [scale, portion] of [[1, 0.46], [0.79, 0.62], [0.63, 0.82], [0.48, 0.88], [0.32, 0.92]]) {
    const a = round(r * scale), top = base - round(h * portion)
    const bottom = base - round(h * (portion < 0.8 ? portion - 0.28 : portion === 0.82 ? 0 : portion - 0.08))
    const warmSide = p.east > 0.5 ? -a : 0
    rect(g, s[1], x - a, top, a * 2 + 1, bottom - top)
    rect(g, s[3], x + warmSide, top, a + 1, bottom - top)
    for (let i = -a + 1; i < a; i += 3) {
      rect(g, s[0], x + i, top + 3, 1, bottom - top - 3)
      rect(g, s[4], x + i + 1, top + 1, 1, bottom - top - 1)
      for (let j = top + 5; j < bottom; j += 3)
        if (lights() < p.offices) rect(g, '#ffcc84', x + i, j)
    }
    rect(g, s[4], x - a, top, 2 * a + 1)
    if (portion > 0.8) {
      const color = p.lamps > 0.4 ? (portion < 0.88 ? '#419cff' : portion < 0.9 ? '#fffbe1' : '#ff5655') : s[4]
      rect(g, color, x - a + 1, top + 1, a * 2 - 1, 2)
      if (p.lamps) glow(g, x, top, a * 2, 6, color + '59')
    }
  }
  const top = base - h
  rect(g, s[1], x - 2, top + 3, 5, round(h * 0.08))
  rect(g, s[4], x - 1, top, 2, round(h * 0.1))
  rect(g, p.white, x, top - 9, 1, 14)
  rect(g, s[3], x - 2, top, 5, 2)
  return top - 9
}

function chrysler(g, p, x, base, height, r, lights) {
  const y = base - height, s = p.stone
  rect(g, s[2], x - r, y, 2 * r, height)
  for (let i = -r; i < r; i += 3) rect(g, s[0], x + i, y, 2, height)
  windows(g, p, x - r, y, r * 2, height, lights)
  for (let i = 0; i < 5; i++) {
    const a = round(r * (1 - 0.17 * i))
    const cy = y - round(i * r * 0.59)
    for (let j = -a; j <= a; j++) {
      const v = cy - Math.sqrt(a * a - j * j)
      rect(g, j < 0 ? s[2] : s[1], x + j, v, 1, cy - v + 1)
      rect(g, j < 0 ? s[4] : s[2], x + j, v + 1, 1, 2)
      if (j % 3 === 0) rect(g, p.lamps ? p.white : p.edge, x + j, v + 3, 1, 2)
    }
  }
  rect(g, p.white, x, y - 4 * r, 1, 2 * r)
  return y - 4 * r
}

// Planted observation decks wind up the glass towers, following the
// changing width of each floor. A second bank of glazing faces west.
function tower(g, p, x, base, h, r, style, rng, lights) {
  const c = p.glass, top = base - h
  const side = p.east > 0.5 ? -1 : 1
  const interval = max(14, round(r * 1.08), round(h / 8))
  for (let j = 0; j < h; j++) {
    const u = j / h, y = top + j
    const mid = x + round(r * (style === 1 ? 0.32 * sin(u * 5) : 0.12 * sin(u * 7)))
    const w = max(2, round(r * (style === 2 ? 0.57 + 0.43 * u : 0.86 + 0.14 * sin(u * 11))))
    const start = mid - w
    const lit = c[j % 4 === 0 ? 3 : 4], shade = c[j % 4 === 0 ? 1 : 2]
    rect(g, shade, start, y, 2 * w + 1)
    rect(g, lit, side < 0 ? start : mid, y, w)
    const reflection = round((w * (0.3 + u * 4)) % (2 * w))
    rect(g, '#ffffff45', start + reflection, y, min(3, w * 2 - reflection))
    for (let i = 2; i < 2 * w; i += 3) {
      if (j % 4 < 2) rect(g, '#01193759', start + i, y, 2)
      const luck = lights()
      if (luck < p.homes && j % 4 === 1) rect(g, warm[floor(lights() * warm.length)], start + i, y, 2)
    }
    rect(g, c[0], mid - side * w, y)
    rect(g, p.stone[5], mid + side * w, y, 2)
    rect(g, c[6], mid + sin(u * 8 + style) * w * 0.8, y)
    if (j % interval === 0) {
      rect(g, c[0], start - 2, y, 2 * w + 5, 3)
      rect(g, p.stone[4], start - 2, y, 2 * w + 5, 2)
      rect(g, p.teal, start - 1, y + 1, 2 * w)
      garden(g, p, rng, start - 1, y - 1, j ? w + 1 : 2 * w + 2, r > 11 ? 3 : 2)
    }
  }
  rect(g, c[5], x - 2, top - 6, 5, 4)
  rect(g, p.white, x, top - 11, 1, 6)
  return top - 11
}

export function skyline(g, p, w, base) {
  const rng = dice(164), lights = dice(230), beacons = []
  const x = f => round(w * f)
  const k = min(1.35, w / 565, base / 174)
  const a = n => max(3, round(n * k))
  buildings(g, p, w, base, 0, rng, lights)
  buildings(g, p, w, base, 1, rng, lights)
  const distant = (u, h, r, style) => beacons.push([x(u), tower(g, p, x(u), base, round(h * base), a(r), style, rng, lights)])
  distant(0.309, 0.56, 12, 2)
  distant(0.449, 0.46, 14, 1)
  distant(0.691, 0.47, 17, 0)
  beacons.push([x(0.383), empire(g, p, x(0.383), base, round(0.68 * base), a(19), lights)])
  beacons.push([x(0.585), chrysler(g, p, x(0.585), base, round(0.405 * base), a(11), lights)])
  beacons.push([x(0.505), freedom(g, p, x(0.505), base, round(0.52 * base), a(12), lights)])
  buildings(g, p, w, base, 2, rng, lights)
  // A glass conservatory links the twin residential gardens.
  const y = round(base * 0.67)
  rect(g, p.glass[1], x(0.64), y, x(0.09), 6)
  rect(g, p.glass[5], x(0.64), y, x(0.09), 2)
  rect(g, p.teal, x(0.64), y + 4, x(0.09))
  garden(g, p, rng, x(0.64), y, x(0.09), 3)
  distant(0.645, 0.777, 17, 1)
  distant(0.729, 0.416, 12, 2)
  distant(0.264, 0.338, 14, 1)
  distant(0.464, 0.30, 12, 0)
  buildings(g, p, w, base, 3, rng, lights)
  // White ribs of a waterfront terminal.
  const hub = x(0.55), span = a(27)
  oval(g, p.glass[1], hub, base - 4, span, a(8))
  for (let i = -span; i <= span; i += 3)
    line(g, p.white, hub + i * 0.48, base, hub + i, base - a(11) - i * i * 0.012)
  rect(g, p.stone[0], 0, base - 3, w, 5)
  for (let i = 0; i < w; i += 5) rect(g, rng() < 0.4 ? p.gold : p.white, i, base - 1, 2)
  garden(g, p, rng, 0, base - 4, w, a(4))
  return beacons
}
