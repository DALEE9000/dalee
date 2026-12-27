import { cos, glow, line, max, min, rect, round, sin, smooth } from '../coast/pixels.mjs'
import { oval, poly } from './paint.mjs'

function airliner(g, p, x, y, direction, scale, t) {
  g.save()
  g.translate(x, y)
  g.scale(direction * scale, scale)
  for (let i = 0; i < 72; i++) {
    g.globalAlpha = 0.56 * (1 - i / 72) ** 2
    rect(g, p.stone[4], -i - 16, 2 + i * 0.06, 1, i < 14 ? 1 : 2)
    rect(g, p.stone[4], -i - 16, 5 + i * 0.06)
  }
  g.globalAlpha = 1
  const offset = direction > 0 ? 3 : 0
  poly(g, p.stone[2], [[-6,0],[-10,-6],[0,0]])
  poly(g, p.stone[4], [[-14,-2],[-19,-8],[-16,-8],[-10,-2]])
  line(g, '#e94b3a', -17, -7, -13, -3)
  rect(g, p.edge, -12, 0, 24 + offset, 3)
  rect(g, p.white, -14, -2, 25 + offset, 4)
  rect(g, p.stone[4], 10 + offset, -1, 5, 3)
  rect(g, p.edge, 10 + offset, -1, 3)
  for (let i = -9; i < 9 + offset; i += 2) rect(g, p.glass[1], i, -1)
  rect(g, p.teal, -11, 1, 20)
  poly(g, p.stone[3], [[-3,0],[3,0],[-6,7],[-10,7]])
  line(g, p.white, 2, 1, -6, 6)
  rect(g, p.glass[1], -4, 3, 5, 2)
  rect(g, '#ff3f26', -10, 6, 2)
  if (sin(5 * t) > 0.85) glow(g, -9, 6, 5, 4, '#ff6f3bd9')
  if (p.lamps) glow(g, 14, 0, 5, 4, '#ffecaaaf')
  g.restore()
}

export function launch(t) {
  const time = t % 42
  const ascent = max(0, time - 4.5) / 9
  return {
    time,
    altitude: ascent * ascent,
    thrust: smooth(2.6, 4.6, time),
    trail: 1 - smooth(13.5, 23, time),
    docked: time < 4.5 || time >= 39,
  }
}

// The vehicle pitches east after clearing the gantry. Exhaust stays on its
// old trajectory and disperses into the breeze long after it leaves frame.
function spaceport(g, p, w, base, t) {
  const { time, altitude, thrust, trail } = launch(t)
  const x = round(w * 0.216), y = base - round(base * 0.194)
  const r = w < 400 ? 3 : 4, h = r * 8
  const path = v => round(x + min(w * 0.107, 58) * v * v)
  const exit = round(y - altitude * base)
  for (let j = y + 3; j < base; j += 8) {
    line(g, p.stone[1], x - 7, j, x + 7, j + 8)
    line(g, p.stone[2], x + 7, j, x - 7, j + 8)
    rect(g, p.stone[0], x - 7, j, 15)
  }
  rect(g, p.stone[1], x - 8, y, 2, base - y)
  rect(g, p.stone[2], x + 6, y, 2, base - y)
  rect(g, p.edge, x - r - 8, y, r * 2 + 14, 4)
  rect(g, p.stone[2], x - r - 8, y - h, 4, h)
  for (let j = 0; j < h; j += 5) {
    rect(g, p.stone[0], x - r - 8, y - j, 4)
    line(g, p.stone[4], x - r - 8, y - j, x - r - 5, y - j - 4)
  }
  rect(g, p.gold, x - r - 8, y - h, 3)
  rect(g, p.stone[3], x - r - 7, y - h + 6, time < 3 || time > 39 ? 8 : 4, 2)
  if (thrust && trail) {
    const color = p.stone[4]
    for (let j = 0; j < 62; j++) {
      const v = j / 62
      if (v > altitude || v * base > y + 10) break
      const age = max(0, time - 4.5 - Math.sqrt(v) * 9)
      const spread = min(14, 2 + age * 1.2)
      g.globalAlpha = (0.72 - 0.38 * v) * trail * (1 - smooth(4, 14, age))
      oval(g, color, path(v) - age * 1.2 + sin(age + j * 7) * spread * 0.5,
        y - v * base, spread, 3 + age * 0.55)
    }
    for (let j = 0; j < 15; j++) {
      const v = (j * 0.34 + t * 0.34) % 1
      g.globalAlpha = 0.82 * thrust * (1 - smooth(6, 11, time)) * (1 - v)
      oval(g, j % 3 ? color : p.white, x + (j % 2 ? -1 : 1) * v * 26, y - v * 4, 3 + v * 8, 3 + v * 4)
    }
    g.globalAlpha = 1
  }
  if (exit < -32 && time < 39) return
  const pad = time >= 39
  const bx = pad ? x : path(altitude), by = pad ? y : exit
  const lean = pad ? 0 : min(0.52, 2 * altitude * (path(1) - x) / base)
  if (pad) g.globalAlpha = smooth(39, 41, time)
  if (!pad && thrust) {
    const length = round(thrust * (15 + sin(t * 39) * 3))
    glow(g, bx, by + 4, 21 * thrust, 25 * thrust, '#ff9225e3')
    for (let j = length; j >= 0; j--) {
      const width = round(r * (1 - j / max(1, length)))
      rect(g, '#ff7c25', bx - j * lean - width - 1, by + j, 2 * width + 3)
      rect(g, j > length * 0.65 ? '#ffd23b' : '#fffdd3', bx - j * lean - width, by + j, 2 * width + 1)
    }
  }
  for (let i = 0; i < h; i++) {
    const radius = min(r, round((h - i) / 2.5))
    const a = round(bx + lean * i)
    const band = i < 3 || i === h - 8 || i === h - 9
    rect(g, band ? p.edge : '#f9f8ed', a - radius, by - i, 2 * radius + 1)
    if (!band) rect(g, '#87a1bb', a + radius - 1, by - i, 2)
    if (i < 6) rect(g, p.edge, a - r - 1, by - i, 1)
    if (i === 13 || i === 15) rect(g, '#ff4e3e', a - 2, by - i, 4)
    if (i === 16) rect(g, '#2966c2', a - 2, by - i, 2)
  }
  g.globalAlpha = 1
}

// Both routes stay level, entirely in the open sky above the highest beacon.
export function flightPaths(towers) {
  const sky = min(...towers.map(([, y]) => y))
  if (sky < 14) return []
  const scale = min(0.64, sky / 44)
  return [
    { y: round(sky * 0.26), scale, direction: 1, speed: 0.62, start: 0.18 },
    { y: round(sky * 0.56), scale: scale * 0.7, direction: -1, speed: 0.4, start: 0.16 },
  ]
}

export function flights(g, p, w, base, t, distance, paths) {
  for (const { y, scale, direction, speed, start } of paths) {
    const u = (distance * speed + start) % 1
    const x = round((w + 90) * u) - 22
    airliner(g, p, direction > 0 ? x : w - x, y, direction, scale, t + direction)
  }
  spaceport(g, p, w, base, t)
  for (let i = 0; i < 5; i++) {
    const x = round((t * 3.4 + 14 * i + w * 0.72) % (w + 30)) - 15
    const y = round(base * 0.45 - sin(i * 0.95) * 6 + cos(i + t) * 2)
    const beat = round(sin(t * 6 + i))
    rect(g, p.stone[0], x, y)
    rect(g, p.stone[0], x - 2, y - beat, 2)
    rect(g, p.stone[0], x + 1, y - beat, 2)
  }
}
