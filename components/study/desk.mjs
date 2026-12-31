import { cos, dice, floor, glow, gradient, line, min, rect, round, sin } from '../coast/pixels.mjs'
import { oval, poly } from '../city/paint.mjs'
import { reader } from './reader.mjs'

const shadow = '#0b081e', umber = '#52233b', copper = '#de7556'
const brass = '#ffb362', ivory = '#fff2b4'
const covers = ['#793958', '#28606d', '#b35343', '#433b74', '#ae753d', '#314474']

function stack(g, x, y, w, n, seed) {
  const rng = dice(seed)
  oval(g, '#300f2ba0', x + w / 2 - 4, y, w * 0.61, 2)
  for (let j = 0; j < n; j++) {
    const h = 6 + floor(rng() * 6)
    const left = x + round(rng() * 7) - 3, width = w - round(rng() * 9)
    const ink = covers[(seed + j) % covers.length]
    y -= h
    rect(g, shadow, left - 1, y, width + 2, h + 1)
    rect(g, ink, left, y, width, h - 1)
    rect(g, '#ffbe895c', left + 1, y, width - 2)
    if (j % 3 === 1) {
      rect(g, '#e4a770', left + 3, y + 1, width - 4, h - 3)
      for (let i = 2; i < h - 2; i += 2) rect(g, '#83414285', left + 4, y + i, rng() * (width - 6))
      rect(g, '#df4146', left + width - 8, y + 2, 3, h + 1)
    } else {
      for (const m of [2, 4, width - 5]) rect(g, '#efb76f', left + m, y + 1, 1, h - 3)
      for (let i = 9; i < width - 9; i += 3) rect(g, '#f1c585ba', left + i, y + round(h / 2) - 1, 1 + rng(), 1 + rng())
    }
    rect(g, '#170e2899', left, y + h - 2, width)
    rect(g, '#230f2b73', left, y + 1, 2, h - 2)
    rect(g, '#ffb8548f', left + width - 1, y + 1, 1, h - 2)
  }
  return y
}

function shelf(g, x, width, y, height) {
  const rng = dice(998)
  rect(g, shadow, x + 4, y, width - 8, height)
  for (let u = x + 8; u < x + width - 15;) {
    const w = 4 + floor(7 * rng())
    const h = round(height * (0.57 + 0.36 * rng()))
    const top = y + height - h
    rect(g, covers[floor(rng() * covers.length)], u, top, w, h)
    rect(g, '#290c3177', u, top, 2, h)
    rect(g, '#ffc68873', u + w - 1, top, 1, h)
    for (const v of [top + 3, top + 6, top + h - 6]) rect(g, brass, u + 1, v, w - 2)
    for (let i = 0; i < 6; i++) rect(g, '#ffd598b8', u + w / 2 - 1, top + 10 + i * 3, 2, rng() * 2)
    u += w + 1
  }
  rect(g, '#0f092a73', x, y, width, height)
}

function desk(g, { w, h, seat, desk }) {
  const rng = dice(241)
  const end = h - desk
  gradient(g, -32, -23, ['#ffc071', '#782939', '#2b112c', '#0e0c26'])
  gradient(g, -23, 13, ['#762b44', '#c75c4d', '#8d3949', '#41203a'])
  glow(g, seat + 74, -3, 119, 31, '#ffbb5bd6')
  glow(g, w - 76, -22, 117, 22, '#ff9d54b3')
  for (let i = 0; i < w / 2; i++) {
    rect(g, rng() < 0.5 ? '#4c203751' : '#ffb05956', rng() * w, rng() * 33 - 22, rng() * 20)
  }
  for (let x = 5; x < w; x += 39) line(g, '#501e3399', x, -23, x + (x - seat) * 0.09, 12)
  gradient(g, 12, end, ['#311329', '#120c25', '#07061a'])
  rect(g, copper, 0, 12, w, 2)
  rect(g, umber, 0, 14, w, 7)
  rect(g, shadow, 0, 21, w, 4)
  for (const x of [-8, seat + 92]) {
    const width = x < 0 ? seat - 58 : w - x + 5
    if (width < 30) continue
    const edge = x + width
    rect(g, '#421932', x, 25, width, end - 25)
    if (x > 0 && width > 94) {
      for (let y = 28; y < end; y += 65) shelf(g, x, width, y, 60)
      continue
    }
    for (let y = 27; y < end; y += 33) {
      rect(g, shadow, x + 3, y, width - 6, 31)
      rect(g, '#30122b', x + 5, y + 1, width - 10, 28)
      rect(g, '#703146', x + 6, y + 1, width - 12)
      rect(g, '#1a0c27', x + 9, y + 5, width - 18, 20)
      rect(g, '#4c2135', x + 10, y + 6, width - 20, 19)
      const pull = (x + edge) / 2
      oval(g, shadow, pull, y + 16, 7, 4)
      rect(g, '#9b4751', pull - 5, y + 13, 11, 4)
      rect(g, '#e0865e', pull - 4, y + 13, 9)
    }
  }
  gradient(g, 18, end, ['#06032000', '#06031c61', '#06031cee'])
}

// Loose sheets of graph paper, a folded corner and a fountain pen.
function notes(g, x) {
  const rng = dice(93)
  poly(g, '#51223b', [[x - 27, -12], [x + 15, -18], [x + 32, 7], [x - 21, 10]])
  poly(g, '#e98b61', [[x - 26, -13], [x + 13, -19], [x + 32, 5], [x - 19, 8]])
  poly(g, '#ffc980', [[x - 17, -17], [x + 33, -13], [x + 23, 9], [x - 23, 5]])
  for (let i = 0; i < 3; i++) {
    const u = x - 16 - i
    for (let j = 0; j < 7; j++) rect(g, '#97525b', u + j * 4, i * 3 - 14 + j * 0.3, 1 + rng() * 2)
  }
  for (let i = 0; i < 23; i++) {
    rect(g, '#593558', x - 16 + i, 3 * cos(0.55 * i) - 2 + i * 0.12)
    rect(g, '#b65b47', x - 16 + i, 3 * sin(0.55 * i) - 2 + i * 0.12)
  }
  poly(g, ivory, [[x + 18, 8], [x + 21, 3], [x + 25, 4]])
  for (let i = 0; i < 3; i++) line(g, i === 1 ? '#53435f' : shadow, x + 4, 5 + i, x + 31, -8 + i)
  rect(g, brass, x + 22, -4, 2, 3)
  line(g, ivory, x + 1, 8, x + 4, 6)
}

function lamp(g, x) {
  glow(g, x - 12, -33, 69, 58, '#ff96474d')
  oval(g, umber, x + 2, -8, 19, 4)
  oval(g, shadow, x, -11, 14, 3)
  oval(g, '#bb6744', x, -12, 12, 2)
  oval(g, brass, x, -13, 9, 1)
  rect(g, umber, x - 3, -59, 7, 46)
  rect(g, copper, x - 2, -59, 4, 46)
  rect(g, ivory, x - 1, -59, 1, 44)
  for (const y of [-48, -19]) {
    rect(g, umber, x - 4, y, 9, 4)
    rect(g, brass, x - 3, y, 7, 2)
    rect(g, ivory, x - 2, y, 3)
  }
  rect(g, '#753643', x - 12, -58, 1, 17)
  oval(g, brass, x - 12, -41, 1, 2)
  rect(g, umber, x - 24, -64, 49, 5)
  poly(g, '#102938', [[x - 22, -55], [x - 21, -66], [x - 16, -71],
    [x + 15, -71], [x + 21, -66], [x + 23, -55]])
  poly(g, '#0b806c', [[x - 20, -57], [x - 19, -66], [x - 15, -70],
    [x + 13, -70], [x + 18, -66], [x + 20, -57]])
  rect(g, '#5bc88e', x - 17, -68, 32, 2)
  rect(g, '#b2ffbf', x - 14, -68, 9)
  rect(g, '#18aa78', x - 16, -65, 4, 6)
  rect(g, '#79e899', x - 20, -59, 40, 3)
  rect(g, brass, x - 22, -56, 45, 2)
  rect(g, ivory, x - 20, -55, 41, 2)
  glow(g, x, -53, 40, 19, '#ffed878b')
  glow(g, x - 9, -13, 50, 32, '#ffd9755e')
}

function manuscript(g, x) {
  const rng = dice(90)
  for (const side of [-1, 1]) {
    const d = side * 33
    poly(g, umber, [[x, -12], [x + d, -13], [x + d + side * 7, 7], [x, 8]])
    poly(g, '#f39f60', [[x, -14], [x + d, -15], [x + d + side * 6, 4], [x, 6]])
    poly(g, ivory, [[x, -14], [x + d * 0.25, -17], [x + d, -16],
      [x + d + side * 5, 2], [x + 9 * side, 2], [x, 5]])
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4; j++) {
        const a = x + side * (5 + j * 6 + i * 0.6)
        rect(g, i === 0 ? '#bc6548' : '#835059ba', a, -13 + i * 3, side * (1 + rng() * 4))
      }
    }
  }
  rect(g, '#c46a41', x, -14, 1, 19)
  rect(g, '#bd3741', x + 2, 1, 3, 10)
  oval(g, '#b03b46', x + 3, 10, 1)
}

function coffee(g, x) {
  oval(g, umber, x + 1, 0, 16, 3)
  oval(g, '#5c3650', x, -2, 13, 2)
  oval(g, '#e89066', x, -3, 12, 2)
  oval(g, '#f7bb80', x + 9, -11, 5, 5)
  oval(g, umber, x + 9, -11, 3, 3)
  rect(g, '#ac5950', x - 8, -18, 17, 15)
  rect(g, '#f9bc7d', x - 7, -18, 10, 15)
  rect(g, '#e0895d', x + 3, -18, 3, 14)
  rect(g, ivory, x - 4, -12, 4)
  rect(g, ivory, x - 2, -12, 1, 4)
  rect(g, ivory, x, -12, 1, 4)
  rect(g, ivory, x - 7, -17, 2, 11)
  oval(g, ivory, x, -18, 8, 2)
  oval(g, '#743338', x, -18, 6, 1)
  return (ctx, t) => {
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 22; i++) {
        const phase = t * Math.PI / 2 + j * 4 - i * 0.34
        ctx.globalAlpha = (0.27 + 0.23 * sin(phase)) * (1 - i / 23)
        rect(ctx, '#fff2cb', x - 3 + 5 * j + 2 * cos(phase) + i * 0.18, -22 - i, 2)
      }
    }
    ctx.globalAlpha = 1
  }
}

function cat(g, x, y, t) {
  const a = t * Math.PI / 3
  for (let i = 0; i < 38; i++) {
    const s = i / 37
    const u = x + 12 + 21 * sin(s * 2.4) - 9 * s * cos(a + s)
    const v = y - 3 + 26 * s * s
    oval(g, shadow, u, v, 3)
    if (i % 7 > 3) rect(g, '#3b2843', u - 2, v, 4)
  }
  const head = y - 26 + round(sin(a * 2))
  oval(g, shadow, x + 1, y - 10, 20, 11)
  oval(g, '#241735', x + 6, y - 12, 14, 10)
  oval(g, shadow, x + 4, y - 8, 14, 10)
  oval(g, shadow, x - 9, y - 17, 9, 12)
  for (const u of [x - 20, x - 7]) {
    poly(g, shadow, [[u, head - 14], [u + 9, head - 5], [u + 1, head + 1]])
    line(g, copper, u, head - 14, u + 6, head - 8)
  }
  oval(g, shadow, x - 10, head, 11, 9)
  line(g, copper, x - 19, head - 6, x - 15, head - 9)
  line(g, copper, x - 14, head - 9, x - 6, head - 9)
  rect(g, '#a84443', x - 17, head + 7, 15, 2)
  rect(g, brass, x - 15, head + 8, 3, 3)
  if (t % 8 < 7.73) {
    rect(g, '#ffe885', x - 18, head - 1, 2, 3)
    rect(g, '#ffe885', x - 10, head - 1, 2, 3)
  }
  oval(g, '#483048', x - 14, head + 4, 2, 1)
  rect(g, '#955568', x - 14, head + 2, 2)
  line(g, '#402343', x - 15, head + 10, x - 16, y - 4)
  line(g, copper, x - 4, y - 20, x + 7, y - 22)
  line(g, '#ef9e58', x + 7, y - 22, x + 14, y - 20)
  oval(g, '#392440', x - 17, y - 2, 5, 2)
  oval(g, '#392440', x - 5, y - 2, 5, 2)
}

export function study(g, room) {
  const { w, seat, desk: y } = room
  g.save()
  g.translate(0, y)
  desk(g, room)
  stack(g, -8, 3, min(57, seat - 28), 5, 12)
  if (seat > 125) stack(g, 41, -7, 50, 3, 2)
  lamp(g, seat + 89)
  manuscript(g, seat + 51)
  const mug = min(seat + 125, w - 17)
  const steam = coffee(g, mug)
  const perch = w - mug > 84
  const high = perch ? stack(g, w - 76, 5, 68, 3, 5) : 0
  if (w - mug > 155) stack(g, w - 137, -7, 55, 5, 1)
  if (w - mug > 218) notes(g, round((mug + w - 143) / 2))
  g.restore()
  return (ctx, t, pulse, lift) => {
    ctx.save()
    ctx.translate(0, y)
    steam(ctx, t)
    if (perch) cat(ctx, w - 48, high, t)
    reader(ctx, seat, t, lift)
    ctx.globalAlpha = pulse
    glow(ctx, w * 0.74, -24, w * 0.42, 49, '#ff873d62')
    glow(ctx, seat + 36, -85, 53, 61, '#ff85463e')
    ctx.restore()
  }
}
