import { cos, dice, glow, gradient, layer, line, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { garden, oval, tree } from './paint.mjs'
import { lettering, route } from './signs.mjs'

const dark = '#090f23'
const jade = '#07505a'
const brass = '#e7ae50'
const white = '#fff2cc'

function lamp(g, x, y, size) {
  rect(g, '#e4a557', x - size, y + 1, size * 2, 2)
  rect(g, '#fffeda', x - size, y, size * 2, 2)
  glow(g, x, y + 3, size * 1.8, 13, '#ffe68477')
}

function girder(g, x, y, h, w) {
  rect(g, dark, x - w - 1, y, 2 * w + 2, h)
  rect(g, jade, x - w, y, w, h)
  rect(g, '#339086', x - w, y, 1, h)
  rect(g, '#14716b', x + w - 2, y, 1, h)
  for (let i = 2; i < h; i += 7) rect(g, '#9dc1a3', x - w + 1, y + i)
  for (const edge of [y, y + h - 5]) {
    rect(g, dark, x - w - 2, edge, w * 2 + 4, 5)
    rect(g, '#14716b', x - w - 1, edge, w + 2, 4)
    rect(g, brass, x - w - 1, edge + 2, w * 2 + 2)
  }
}

function person(g, x, y, k, style, step = 0) {
  const coat = ['#e7543c','#027d87','#e8ad32','#56488a','#ffebba','#22728e'][style % 6]
  const skin = ['#edac75','#a65b44','#f8c48a','#a75b37'][style % 4]
  g.save()
  g.translate(round(x), round(y))
  g.scale(k, k)
  oval(g, '#0d123a65', 0, 0, 4, 1)
  for (const d of [-1, 1]) {
    const foot = round(d * (1 + 1.6 * step))
    line(g, '#171634', d, -6, foot, -1)
    line(g, '#1d2342', d - 1, -6, foot - 1, -1)
    rect(g, '#ebe1ce', foot - 1, -1, 3)
  }
  rect(g, coat, -2, -11, 5, 6)
  rect(g, '#ffffff55', -2, -10, 1, 5)
  rect(g, skin, -1, -14, 3, 4)
  rect(g, dark, -2, -15, 4, 2)
  rect(g, dark, -2, -14, 1, style % 3 === 0 ? 6 : 3)
  if (style % 2) rect(g, '#2f2943', -3, -10, 3, 5)
  line(g, skin, 0, -8, 1 - step * 2, -6)
  g.restore()
}

function park(g, w, p, rng) {
  const entry = round(w * 0.15)
  rect(g, p.leaf[1], 0, -18, w, 18)
  garden(g, p, rng, 0, -16, w, 9)
  for (let i = 0; i < w; i += 27) {
    if (i > 0.67 * w) break
    if (Math.abs(i - entry) > 38) tree(g, p, rng, i, -13, 7 + rng() * 7)
  }
  rect(g, p.stone[1], 0, -12, w, 12)
  rect(g, p.stone[3], 0, -12, w, 6)
  for (let i = 0; i < w; i += 12) line(g, p.stone[2], i, -12, i - 4, -7)
  for (let x = 16; x < w; x += 71) {
    if (Math.abs(x - entry) < 38) continue
    rect(g, p.edge, x, -36, 2, 27)
    rect(g, p.edge, x - 4, -36, 10, 2)
    rect(g, p.white, x - 3, -34, 8, 2)
    if (p.lamps) glow(g, x, -32, 13, 18, '#ffe99090')
    rect(g, p.edge, x + 9, -14, 2, 5)
    rect(g, p.edge, x + 23, -14, 2, 5)
    rect(g, p.gold, x + 7, -15, 20, 2)
    rect(g, p.stone[2], x + 8, -19, 18, 3)
  }
  for (const x of [entry - 25, entry + 25]) {
    girder(g, x, -36, 29, 2)
    oval(g, '#43fba5', x, -39, 4)
    rect(g, white, x - 3, -38, 7, 2)
    glow(g, x, -39, 10, 11, '#8fffb572')
  }
  rect(g, dark, entry - 23, -33, 46, 14)
  rect(g, '#cad9ce', entry - 23, -32, 46)
  lettering(g, 'SUBWAY', entry, -29)
}

function stairs(g, x, y, width, height, direction) {
  g.save()
  g.translate(round(x), y)
  g.scale(direction, 1)
  const count = round(height / 3)
  for (let i = 0; i < count; i++) {
    const a = round(i * width / count)
    const b = round(i * height / count)
    rect(g, dark, a, b, 14, height - b)
    rect(g, '#587b83', a, b, 13, 3)
    rect(g, white, a, b, 13)
    if (i % 3 === 0) rect(g, '#265456', a, b - 9, 2, 10)
  }
  line(g, dark, 0, -10, width, height - 10)
  line(g, brass, 0, -11, width, height - 11)
  line(g, '#0a2440', 13, 5, width + 13, height + 5)
  g.restore()
}

function mosaic(g, x, y, k) {
  const r = 44 * k
  rect(g, '#173641', x - r, y, 2 * r, 24 * k)
  rect(g, brass, x - r + 1, y + 1, 2 * r - 2, 24 * k - 2)
  rect(g, jade, x - r + 2, y + 2, 2 * r - 4, 24 * k - 4)
  lettering(g, 'GRAND CENTRAL', x, y + 4 * k, k)
  lettering(g, '42 ST', x, y + 13 * k, k, '#ffdc85')
  for (const d of [-1, 1]) {
    const u = x + d * 27 * k
    line(g, brass, u - 7 * k, y + 16 * k, u + 7 * k, y + 16 * k)
    oval(g, brass, u, y + 16 * k, 2 * k)
  }
}

function clock(g, x, y, minute) {
  glow(g, x, y, 25, 25, '#ffbe4777')
  oval(g, dark, x, y, 14)
  oval(g, brass, x, y, 13)
  oval(g, white, x, y, 11)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    rect(g, jade, x + sin(a) * 10, y - cos(a) * 10)
  }
  for (const [period, r] of [[720, 6], [60, 9]]) {
    const angle = minute / period * Math.PI * 2
    line(g, dark, x, y, x + sin(angle) * r, y - cos(angle) * r)
  }
  oval(g, brass, x, y, 1)
}

function concourse(g, w, y, bottom, rng, minute) {
  const h = bottom - y, x = round(w / 2)
  gradient(g, y, bottom, ['#15314c','#1f766f','#69ad91','#598080'])
  for (let j = 0; j < w * h / 180; j++) rect(g, '#f5d784ac', rng() * w, y + rng() * h * 0.55)
  const k = w >= 380 && h >= 65 ? 2 : 1
  const space = h - 24 * k - 16
  const sign = y + max(2, round(space * (space > 44 ? 0.75 : 0.42)))
  if (space > 44) clock(g, x, sign - 19, minute)
  mosaic(g, x, sign, k)
  for (const d of [-1, 1]) {
    const u = x + d * round(w * 0.293)
    girder(g, u, y, h, 4)
    for (let j = 0; j < w * 0.08; j++) {
      const b = round(h * 0.42 * Math.sqrt(1 - (j / (w * 0.08)) ** 2))
      rect(g, '#0e2f46', u - d * j, y, 1, h * 0.42 - b)
      rect(g, brass, u - d * j, y + h * 0.42 - b, 1, 2)
    }
    for (let i = 0; i < (w > 440 ? 4 : 2); i++) {
      const gx = u - d * (13 + i * 13)
      rect(g, dark, gx - 3, bottom - 13, 7, 13)
      rect(g, '#98abab', gx - 2, bottom - 12, 3, 12)
      rect(g, '#1afaae', gx - 2, bottom - 11, 4, 2)
      rect(g, '#71cfca96', gx + 4, bottom - 9, 6, 7)
    }
    lamp(g, u - d * 23, y + 2, 13)
    if (space <= 44 && Math.abs(u - x) > 44 * k + 42 && h >= 59)
      clock(g, round((u + x + d * 44 * k) / 2), y + round(h * 0.45), minute)
  }
  const run = min(round(w * 0.2) - 12, round(h * 1.3))
  stairs(g, 0, y, run, h, 1)
  stairs(g, w - 1, y, run, h, -1)
  rect(g, '#a4b6ae', 0, bottom, w, 4)
  rect(g, white, 0, bottom, w)
}

function track(g, w, y) {
  // The far rail peeks out between the trucks. The near rail carries the wheels.
  rect(g, '#101829', 0, y - 2, w, 12)
  rect(g, '#72879e', 0, y - 2, w)
  for (let x = 0; x < w; x += 11) {
    rect(g, '#744f45', x, y + 3, 7, 4)
    rect(g, '#bd8b6b', x, y + 3, 7)
    rect(g, '#513d42', x, y + 6, 7)
    rect(g, '#aea496', x + 3, y + 4, 2)
  }
  rect(g, '#465875', 0, y, w, 3)
  rect(g, '#d7ecff', 0, y, w)
  rect(g, '#8198b1', 0, y + 2, w)
  for (let x = 14; x < w; x += 42) rect(g, '#ffedbf', x, y, 14)
}

// Static tile, ironwork and lighting are separate from the platform edge.
// The passing local is sandwiched between them, behind waiting passengers.
export function station(w, h, p) {
  const street = layer(w, 72), back = layer(w, h), front = layer(w, h)
  const rng = dice(1326)
  street.translate(0, 72)
  park(street, w, p, rng)
  const mezz = round(h * 0.302), ceiling = mezz + 14, floorY = round(h * 0.679)
  const tunnel = floorY + 18
  rect(back, dark, 0, 0, w, h)
  for (const y of [1, 4, 8, mezz + 6, mezz + 9, tunnel - 4, tunnel])
    rect(back, y % 2 ? '#284754' : '#795048', 0, y, w, 2)
  concourse(back, w, 11, mezz, rng, p.minute)
  // Staggered glazed tiles, green and gold frieze, and tile number plates.
  for (let j = ceiling; j < floorY; j += 4)
    for (let i = (j - ceiling) % 8 ? -4 : 0; i < w; i += 8)
      rect(back, rng() > 0.46 ? '#a2b8ae' : '#c5caba', i, j, 8, 4)
  rect(back, jade, 0, ceiling + 9, w, 9)
  rect(back, brass, 0, ceiling + 10, w)
  rect(back, '#023238', 0, ceiling + 16, w, 2)
  rect(back, '#48656d', 0, floorY - 20, w, 20)
  const center = round(w / 2)
  const span = round(w / (w > 460 ? 5 : 3))
  for (let x = round(span / 2); x < w; x += span) {
    if (Math.abs(x - center) > 64) {
      rect(back, dark, x - 10, ceiling + 6, 20, 14)
      lettering(back, '42', x, ceiling + 9)
    }
    // Longer portrait views have space for a tiled strip map above the train.
    if (floorY - ceiling > 116) {
      const y = ceiling + 44, r = round(span * 0.35)
      rect(back, jade, x - r, y - 9, 2 * r, 19)
      rect(back, white, x - r + 1, y - 8, 2 * r - 2, 17)
      rect(back, '#964298', x - 3, y - 7, 3, 15)
      rect(back, '#00855a', x - r + 4, y - 1, 2 * r - 8, 3)
      for (let i = -2; i <= 2; i++) {
        const u = x - 2 + i * round((r - 7) / 2)
        oval(back, dark, u, y, 2)
        oval(back, white, u, y, 1)
      }
    }
    rect(back, '#30505d', x - 11, floorY - 44, 22, 35)
    rect(back, '#ffac5a', x - 9, floorY - 42, 18, 29)
    oval(back, '#ffed9b', x - 3, floorY - 34, 4)
    for (let i = -9; i < 8; i += 3) rect(back, '#1e6477', x + i, floorY - 19, 3, -4 - rng() * 12)
  }
  for (let x = 0; x <= w + 1; x += span) {
    girder(front, x, ceiling, floorY - ceiling, 5)
    rect(front, dark, x - 14, ceiling, 28, 5)
    lamp(front, x + span / 2, ceiling + 1, round(span / 4))
    const offset = Math.abs(x - center) < 59 ? 33 : 16
    rect(front, '#071b26', x - 5, ceiling + offset, 11, 20)
    lettering(front, '4', x, ceiling + offset + 2)
    lettering(front, '2', x, ceiling + offset + 11)
    glow(front, x + span / 2, ceiling + 14, span * 0.65, floorY - ceiling, '#fffbc33a')
  }
  for (const u of [-38,38]) rect(front, dark, center + u, ceiling, 2, 11)
  rect(front, '#050b19', center - 52, ceiling + 9, 104, 21)
  rect(front, white, center - 51, ceiling + 10, 102)
  lettering(front, 'UPTOWN', center - 30, ceiling + 16)
  for (let i = 0; i < 3; i++) route(front, i + 4, center + 1 + 18 * i, ceiling + 20)
  rect(front, '#58637c', 0, floorY, w, 12)
  rect(front, '#aeb5ad', 0, floorY, w, 4)
  rect(front, '#f6b433', 0, floorY + 6, w, 4)
  for (let i = 0; i < w; i += 3) rect(front, '#93592a', i, floorY + 7)
  for (let x = 0; x < w; x += 42) {
    rect(back, '#2c3347', x, tunnel + 3, 7, h)
    lamp(back, x + 21, tunnel + 4, 6)
  }
  const trainTop = tunnel + 8
  const railY = trainTop + min(43, round((h - trainTop) * 0.6))
  track(back, w, railY)
  return {
    street: street.canvas, back: back.canvas, front: front.canvas,
    mezz, floorY, tunnel, ceiling, trainTop, railY,
  }
}

export function commuters(g, w, p, level, t) {
  for (const [y, count, speed] of [[-9, 4, 7], [level.mezz, 5, 8], [level.floorY + 3, 7, 2]]) {
    const n = round((0.31 + p.busy) * count * w / 390)
    for (let i = 0; i < n; i++) {
      const direction = i % 2 ? -1 : 1
      const standing = speed < 4 && i % 3 !== 0
      const x = ((i * 87 + w * 0.368 + (standing ? 0 : t * speed * direction)) % (w + 20) + w + 20) % (w + 20) - 10
      if (y === level.mezz && (x < w * 0.2 || x > w * 0.8)) continue
      person(g, x, y, speed < 4 ? 1.45 : 1, i + speed, standing ? 0 : cos(t * 6 + i))
    }
  }
}
