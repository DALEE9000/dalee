import { cos, dice, glow, gradient, line, max, min, rect, round, sin, texture } from '../coast/pixels.mjs'
import { oval, poly } from '../city/paint.mjs'

const chalk = '#e1e6d0', blue = '#64ece1', gold = '#ffc579', pink = '#ff8d8b'
const wood = '#542639', trim = '#ac5650', shadow = '#130e24'

// Pen strokes on a 7 x 9 grid, including room for the integral and indices.
const marks = {
  '∇': '00804700', '·': '34', '=': '0353 0555', '×': '1256 5216',
  '0': '104051553707160310', '2': '011040515233061757',
  'B': '0050414233144455564707 1017', 'A': '073057 1444',
  'H': '0007 0343 5057', 'V': '002760', 'd': '5057 541403061747',
  '∫': '706051493c2d0d', 'Φ': '3038 125263655616050312',
  '₁': '071619 0929', '₂': '061626270929', 'ᵥ': '072a47',
  '∂': '102041525636160503233354', 't': '20263756 0252',
  'u': '020617273652 5257', '(': '30120527', ')': '00221507',
  '|': '1018', ' ': '',
}
const width = { '∇': 11, '·': 6, '∫': 9, 'Φ': 9, '₁': 5, '₂': 5, 'ᵥ': 6, '(': 5, ')': 5, '|': 4, ' ': 3 }
function write(g, str, cx, y, ink = chalk) {
  let x = round(cx - [...str].reduce((n, c) => n + (width[c] ?? 8), 0) / 2)
  for (const c of str) {
    for (const path of marks[c].split(' ')) {
      let a, b
      for (let i = 0; i < path.length; i += 2) {
        const j = parseInt(path[i + 1], 16)
        const u = x + Number(path[i]) + (j < 4 ? 1 : 0), v = y + j - (c === '∫' ? 3 : 0)
        if (i) line(g, ink, a, b, u, v)
        else rect(g, ink, u, v)
        a = u
        b = v
      }
    }
    x += width[c] ?? 8
  }
}

// Two linked, untwisted flux tubes. Break the rear stroke at each crossing
// so the over/under order also reads in the reduced-motion frame.
function link(g, cx, cy, radius) {
  const tracks = []
  for (const side of [-1, 1]) {
    const ink = side < 0 ? blue : gold
    const points = []
    for (let i = 0; i < 144; i++) {
      const a = (i / 144) * Math.PI * 2
      const x = cx + radius * (0.57 * side + cos(a))
      const y = cy + radius * (0.62 * sin(a) - 0.27 * cos(a) - 0.15 * side)
      const front = sin(a) * side > 0
      points.push({ x, y, front })
    }
    tracks.push({ ink, points })
    write(g, side < 0 ? 'Φ₁' : 'Φ₂', cx + side * (radius * 1.56 + 9), cy - side * 11 - 4, ink)
  }
  for (const pass of [false, true]) {
    for (const { ink, points } of tracks) {
      for (const { x, y, front } of points) {
        if (front === pass) rect(g, '#132438', x - 1, y - 2, 3, 5)
      }
      for (const { x, y, front } of points) {
        if (front !== pass) continue
        rect(g, ink + '76', x, y + 1)
        rect(g, ink, x, y)
      }
    }
  }
  return (ctx, t) => {
    for (const { ink, points } of tracks) {
      const { x, y, front } = points[round(t * 24) % points.length]
      if (!front && Math.abs(x - cx) < 3) continue
      glow(ctx, x, y, 7, 7, ink + '9e')
      rect(ctx, '#fffcea', x - 1, y, 3)
      rect(ctx, '#fffcea', x, y - 1, 1, 3)
    }
  }
}

// Cross-section of an arcade over two opposite polarities.
function sketch(g, x, y, size) {
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i <= 80; i++) {
      const a = i * Math.PI / 80
      rect(g, j % 2 ? '#8bb6bf' : pink, x + size * ((17 + j * 4) * cos(a) - 7 * sin(a)), y - (11 + j * 5) * sin(a))
    }
  }
  line(g, '#afcdc8', x - 38 * size, y, x + 35 * size, y)
  rect(g, gold, x - 23 * size - 2, y + 4, 5)
  rect(g, gold, x - 23 * size, y + 2, 1, 5)
  rect(g, blue, x + 23 * size - 2, y + 4, 5)
}

function induction(g, x, y, space) {
  write(g, '∂B', x - 33, y - 6)
  line(g, chalk, x - 42, y + 3, x - 26, y + 3)
  write(g, '∂t', x - 33, y + 5)
  write(g, '= ∇×(u×B)', x + 11, y)
  if (space >= 54) sketch(g, x, y + 47, 1)
}

function ivy(g, board) {
  const rng = dice(51)
  for (const [x, len] of [[3, 88], [13, 50], [board - 16, 48], [board - 9, 75]]) {
    if (board < 144 && x > 3) continue
    for (let y = -5, side = 1; y < len; y += 7, side *= -1) {
      const u = round(x + 3 * sin(x + y / 11))
      line(g, '#17454a', u, y, x + 3 * sin(x + (y + 7) / 11), y + 7)
      const d = side * round(5 + rng() * 5)
      poly(g, '#07172e', [[u, y], [u + d, y + 2], [u + d, y + 13], [u, y + 7]])
      poly(g, rng() > 0.5 ? '#0c5552' : '#193c50',
        [[u, y], [u + d, y + 2], [u + d, y + 10], [u + side, y + 6]])
      line(g, '#32836b', u + side, y + 1, u + d, y + 8)
      rect(g, '#67aa7c', u + d - 2 * side, y + 2, 2)
    }
  }
}

export function blackboard(g, { desk, board, tall }) {
  const top = tall ? desk - 215 : 0, bottom = desk - 37
  const cx = round(board / 2) - 3
  const rng = dice(28)
  const panel = g.createLinearGradient(0, 0, board, bottom)
  panel.addColorStop(0, '#0a142d')
  panel.addColorStop(0.65, '#153244')
  panel.addColorStop(1, '#513249')
  rect(g, panel, 0, top, board, bottom - top)
  for (let i = 0; i < board * 3; i++) {
    const x = rng() * board, y = top + rng() * (bottom - top)
    rect(g, '#99cfde0a', x, y, 1 + rng() * 15, 1 + rng() * 3)
    if (texture(x / 30, y / 36) > 0.18) rect(g, '#d8edce47', x, y)
  }
  rect(g, shadow, board - 7, top, 9, bottom - top + 14)
  rect(g, wood, board - 6, top, 4, bottom - top + 10)
  rect(g, '#ff9566', board, top, 1, bottom - top + 14)
  for (let j = top; j < bottom; j += 35) {
    rect(g, trim, board - 6, j, 4)
    rect(g, '#efae72', board - 5, j + 2)
  }
  if (tall) {
    rect(g, shadow, 0, top - 4, board + 3, 7)
    rect(g, trim, 0, top - 3, board + 2, 2)
    rect(g, '#ffb474', 0, top - 4, board + 3)
  }
  rect(g, shadow, 0, bottom, board + 2, desk - bottom)
  gradient(g, desk - 30, desk, ['#391933', shadow])
  rect(g, wood, 0, bottom, board + 3, 7)
  rect(g, trim, 0, bottom, board + 3, 2)
  rect(g, '#dd8a68', 0, bottom, board + 3)
  for (const [x, ink] of [[9, chalk], [24, pink], [32, blue]]) rect(g, ink, x, bottom - 2, 6, 2)
  rect(g, '#281826', board - 37, bottom - 6, 17, 6)
  rect(g, '#be785d', board - 37, bottom - 6, 17, 3)
  const y = top + (tall ? 9 : 15)
  write(g, 'B=∇×A', cx - 24, y)
  write(g, '∇·B=0', cx + 25, y)
  write(g, 'H = ∫ᵥ A·B dV', cx, y + 18)
  const r = min(tall ? 17 : 23, max(13, round((board - 40) / 3.8)))
  const cy = y + 35 + r
  const trace = link(g, cx, cy, r)
  const result = cy + r + 2
  write(g, '|H| = 2Φ₁Φ₂', cx, result, '#fbe9bd')
  line(g, '#ffc578a6', cx - 34, result + 12, cx + 35, result + 11)
  if (tall) sketch(g, round(board * 0.2), bottom - 42, min(0.66, board / 210))
  else if (bottom - result > 41) induction(g, cx - 5, result + 25, bottom - result - 25)
  for (let i = 0; i < 85; i++) {
    const x = 5 + rng() * (board - 15)
    oval(g, '#1430441a', x, top + rng() * (bottom - top), 2, 1)
  }
  if (!tall && board > 130) ivy(g, board)
  return trace
}
