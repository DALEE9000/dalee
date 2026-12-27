import { dice, glow, layer, line, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { foliage, garden, oval, poly } from './paint.mjs'

function liberty(p) {
  const g = layer(43, 75), s = p.stone
  const dark = p.ink(0x0b1b39, 0x173b55, 0x0d4855)
  const shade = p.ink(0x136169, 0x277276, 0x15817e)
  const green = p.ink(0x48d6b2, 0x65bab4, 0x4bb8a0)
  const rim = p.ink(0xafffbe, 0xc8e694, 0xc0f2c0)
  for (const [x, y, w, h] of [[3,69,38,6],[9,64,26,5],[12,53,20,12],[10,50,24,4],[13,46,18,4]]) {
    rect(g, s[0], x, y, w, h)
    rect(g, s[2], x + 1, y, w - 7, h - 1)
    rect(g, s[4], x + 1, y, w - 1)
  }
  for (let i = 0; i < 5; i++) rect(g, s[0], 14 + i * 3, 55, 1, 3)
  // Windswept robe, tablet, raised sleeve and seven rays of the crown.
  poly(g, dark, [[12,15],[20,19],[26,18],[31,25],[28,31],[30,46],[13,46],[17,27],[10,20]])
  poly(g, shade, [[12,15],[21,20],[26,19],[28,24],[23,26],[27,44],[15,45],[19,25]])
  poly(g, green, [[14,17],[19,20],[26,20],[19,30],[16,44],[17,29]])
  line(g, rim, 14, 18, 22, 21)
  line(g, dark, 24, 20, 17, 29)
  line(g, rim, 23, 23, 17, 31)
  line(g, green, 22, 29, 24, 42)
  line(g, green, 21, 33, 19, 45)
  poly(g, green, [[26,24],[33,20],[34,26],[28,30]])
  line(g, rim, 27, 24, 33, 20)
  rect(g, dark, 19, 12, 7, 7)
  rect(g, green, 20, 13, 4, 5)
  rect(g, shade, 20, 14, 3)
  for (const [x, y] of [[14,13],[15,9],[18,7],[22,5],[26,7],[29,9],[30,13]])
    line(g, dark, 22, 13, x, y)
  rect(g, green, 18, 12, 9)
  rect(g, rim, 20, 11, 5)
  line(g, dark, 9, 8, 12, 20)
  line(g, green, 10, 8, 13, 19)
  line(g, rim, 11, 8, 14, 19)
  rect(g, dark, 7, 6, 7, 2)
  rect(g, shade, 8, 8, 5, 2)
  rect(g, p.gold, 9, 2, 4, 4)
  rect(g, '#fff4b0', 10, 1, 2, 4)
  return g.canvas
}

function bridge(g, p, w, base, scale) {
  const s = p.stone, deck = base - round(9 * scale)
  const l = round(0.05 * w), r = round(0.315 * w)
  const tall = round(49 * scale), top = deck - tall
  const a = max(4, round(9 * scale))
  for (const [start, end] of [[l - (r - l), l], [l, r], [r, r + (r - l)]]) {
    const limit = min(end, round(w * 0.425))
    for (let x = max(0, start); x <= limit; x++) {
      const d = (2 * x - start - end) / (end - start)
      const y = round(top + tall * (0.89 - 0.82 * d * d))
      if (x % 4 === 0) rect(g, s[0] + 'b0', x, y, 1, deck - y)
      rect(g, s[0], x, y, 1, 2)
      rect(g, x % 6 === 0 && p.lamps ? p.gold : s[3], x, y)
    }
  }
  for (const x of [l, r]) {
    for (let j = -4; j <= 4; j++)
      line(g, s[0] + '9c', x, top + 5, x + j * a * 1.45, deck)
    rect(g, s[0], x - a - 2, deck + 1, 2 * a + 5, base + 9 - deck)
    for (const offset of [-a, 0, a]) {
      rect(g, s[0], x + offset - 2, top, 4, tall + 4)
      rect(g, s[3], x + offset - 2, top, 2, tall)
      for (let j = top; j < deck; j += 5) rect(g, s[2], x + offset - 2, j, 2)
    }
    for (let i = -a; i <= a; i++) {
      const d = Math.abs(Math.abs(i) - a / 2)
      rect(g, s[1], x + i, top + 1, 1, 5 + d * 1.8)
      rect(g, s[3], x + i, top + 1, 1, 4 + d * 1.5)
    }
    rect(g, s[0], x - a - 3, top - 1, 2 * a + 6, 3)
    rect(g, s[4], x - a - 3, top - 1, 2 * a + 6)
  }
  rect(g, s[0], 0, deck, w * 0.43, 4)
  rect(g, s[4], 0, deck, w * 0.43)
  for (let x = 0; x < w * 0.43; x += 5) rect(g, p.lamps ? p.gold : s[2], x, deck + 2, 3)
  rect(g, s[4], l, top - 13, 1, 13)
  return { l, top, deck }
}

export function waterfront(g, p, w, base) {
  const rng = dice(67), k = min(1.35, max(0.62, w / 570), base / 140)
  const { l, top, deck } = bridge(g, p, w, base, k)
  const x = round(w * 0.158), y = base + round(base * 0.155)
  const r = round(w * 0.085)
  oval(g, p.leaf[0], x, y, r, 4)
  garden(g, p, rng, x - r + 3, y, r * 2 - 4, 4)
  const h = round(72 * max(0.85, k)), width = round(43 * h / 75)
  g.drawImage(liberty(p), x - round(width / 2), y - h, width, h)
  rect(g, p.stone[1], x - r, y, 2 * r, 3)
  rect(g, p.stone[3], x - r, y, 2 * r)
  for (let i = 0; i < 10; i++) foliage(g, p, rng, x + (rng() - 0.5) * r * 1.6, y - 1, rng() * 3)
  return (ctx, t) => {
    for (let i = 0; i < 12; i++) {
      const dy = round(sin(i * 0.54 - t * 4))
      rect(ctx, '#f44c4a', l + i + 1, top - 13 + dy, 1, 7)
      for (let j = 1; j < 7; j += 2) rect(ctx, '#fff7d4', l + i + 1, top - 13 + j + dy)
      if (i < 5) rect(ctx, '#193c81', l + i + 1, top - 13 + dy, 1, 4)
    }
    const torch = x - width * 0.25
    glow(ctx, torch, y - h + 3, 7 + sin(t * 4), 8, '#ffb638ab')
    rect(ctx, '#ffffbb', torch, y - h + 2, 1, 2)
    for (let i = 0; i < 8; i++) {
      const u = round((t * (6 + p.busy * 3) + i * 29) % (w * 0.4))
      if (Math.abs(u - x) > width / 3) rect(ctx, i % 2 ? p.white : p.gold, u, deck - 2, 2)
    }
  }
}
