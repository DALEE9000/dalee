import {
  abs,
  cos,
  dice,
  floor,
  glow,
  layer,
  line,
  max,
  min,
  noise,
  rect,
  round,
  sin,
  texture,
} from './pixels.mjs'

function coast(g, w, y, side, width, rise, base, rim, seed, trees) {
  const rng = dice(seed)
  for (let j = 0; j < width; j++) {
    const x = side > 0 ? j : w - 1 - j,
      u = j / width
    const shape = (1 - u) * (0.84 + 0.22 * sin(7 * u + seed) + 0.4 * texture(u * 4, seed))
    const top = round(y - rise * shape)
    rect(g, base, x, top, 1, y - top + 1)
    if (rng() < 0.42) rect(g, rim, x, top, 1, 1 + rng() * rise * 0.2)
    if (trees && u < 0.84 && rng() < 0.35) {
      const size = round((0.15 + rng() * 0.54) * rise * (1 - u))
      rect(g, base, x, top - size, 1, size + 2)
      for (let k = 2; k < size; k++) {
        const a = floor(k * 0.17 + 0.6)
        if (k % 4 !== 0) rect(g, base, x - a, top - size + k, 1 + 2 * a)
      }
    }
  }
}

// Draw on an integer grid so the tower bands, lantern and roof keep their
// proportions even on narrow phones.
function lightHouse(g, x, y, k) {
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  const dark = '#171633',
    roof = '#af5265'
  rect(g, dark, -13, -6, 11, 6)
  rect(g, '#8c7d98', -11, -5, 8, 5)
  rect(g, dark, -13, -7, 11, 2)
  rect(g, roof, -12, -8, 9, 2)
  rect(g, '#ffbf76', -9, -4, 2, 2)
  rect(g, '#ffcf81', -6, -4, 1, 2)
  for (let j = 0; j < 19; j++) {
    const half = 4 - floor(j / 7)
    const stripe = j > 6 && j < 12
    rect(g, dark, -half - 1, -j, 2 * half + 3)
    rect(g, stripe ? '#763e63' : '#8784b1', -half, -j, half * 2 + 1)
    rect(g, stripe ? '#e7635f' : '#ffdbb3', 0, -j, half + 1)
    rect(g, stripe ? '#f5906b' : '#fff1ce', half, -j)
  }
  rect(g, dark, -1, -3, 2, 4)
  rect(g, dark, 1, -15, 1, 2)
  rect(g, dark, -1, -10, 1, 2)
  rect(g, dark, -5, -20, 11, 2)
  rect(g, dark, -3, -25, 7, 5)
  rect(g, '#ffa75e', -2, -24, 5, 4)
  rect(g, '#fff7b5', -1, -24, 3, 3)
  rect(g, dark, -4, -26, 9)
  rect(g, dark, -2, -27, 5)
  rect(g, dark, 0, -30, 1, 4)
  rect(g, '#fc9562', 0, -30)
  g.restore()
}

function rocks(g, x, y, r, rng) {
  const tilt = rng() * 0.45 - 0.25
  for (let i = -r; i <= r; i++) {
    const z = i / r
    const a = round(r * (0.19 + (0.52 - abs(z) * 0.44) + tilt * z + noise(i * 0.12, y) * 0.18))
    const b = round(r * 0.09 * (1 - abs(z)))
    rect(g, '#15132e', x + i, y - a, 1, a + b)
    rect(g, i > 0 ? '#373358' : '#292448', x + i, y - a, 1, max(1, round(a * (0.13 + rng() * 0.18))))
    if (rng() < 0.5) rect(g, '#655077', x + i, y - a, 1, 1 + rng() * 2)
  }
}

export function headlands(w, h, horizon) {
  const cliffs = layer(w, h),
    dunes = layer(w, h),
    rng = dice(87)
  const span = min(w * 0.35, horizon * 1.26)
  coast(cliffs, w, horizon, -1, span, 0.167 * horizon, '#584874', '#8d658e', 6, false)
  coast(cliffs, w, horizon, -1, span * 0.68, 0.116 * horizon, '#302f58', '#604778', 8, true)
  coast(cliffs, w, horizon, 1, span * 1.16, 0.195 * horizon, '#594873', '#86648b', 3, false)
  coast(cliffs, w, horizon + 1, 1, span * 0.73, 0.17 * horizon, '#34315b', '#53517c', 4, true)

  const k = max(1, round(min(w / 315, horizon / 74)))
  const x = round(max(15 * k, w * 0.081)),
    foot = horizon - round(horizon * 0.087)
  lightHouse(cliffs, x, foot, k)
  const length = max(x + 12 * k, min(w * 0.23, horizon * 1.15))
  for (let i = 0; i < length; i++) {
    const drop = round(max(0, i - x - 4 * k) * 0.31)
    const top = min(horizon + 3, foot + drop + round(noise(i / 8, 2) * 4))
    rect(cliffs, '#181832', i, top, 1, horizon + 4 - top)
    rect(cliffs, '#403557', i, top, 1, 1 + rng() * 3)
    if (rng() > 0.5) rect(cliffs, '#69517b', i, top)
  }
  for (let i = 0; i < 16; i++)
    rocks(cliffs, round(rng() * length), horizon + 4 + round(rng() * 2), round(1 + rng() * 4) * k, rng)
  for (let i = 0; i < 20; i++) {
    const side = i % 2 === 0 ? 0 : 1
    const a = round(rng() * min(h * 0.2, w * 0.22))
    rocks(
      dunes,
      side ? w - a : a,
      round(h * (side ? 0.94 : 0.87) + rng() * h * 0.085),
      round(h * (0.016 + rng() * 0.07)),
      rng
    )
  }
  // Sea oats along the dune crest frame the swash instead of covering it.
  const blades = []
  for (const sign of [-1, 1]) {
    for (let i = 0; i < w * 0.22; i++) {
      const u = rng(),
        x = round(w * (sign > 0 ? u * 0.17 : 1 - u * 0.17))
      const size = h * (0.045 + 0.24 * rng()) * (1 - u) ** 1.55 * (sign === 1 ? 1 : 0.74)
      blades.push({ x, size, sign, lean: 0.18 + rng() * 0.6, p: rng() * 7, seed: rng() < 0.21 })
    }
  }
  return (g, t, { wind, cover, light }) => {
    g.drawImage(cliffs.canvas, 0, 0)
    const beacon = 1 - 0.91 * light.daylight * (1 - cover)
    const flash = (0.5 + 0.5 * cos(t * 0.84)) ** 8 * beacon
    g.globalAlpha = beacon
    glow(g, x, foot - 22 * k, (6 + 14 * flash) * k, (6 + 10 * flash) * k, '#ff985e99')
    g.globalAlpha = 1
    if (flash > 0.02) {
      g.globalAlpha = 0.22 * flash
      rect(g, '#fff2a8', x - 12 * k, foot - 22 * k, 24 * k)
      g.globalAlpha = 0.62 * flash
      for (let i = 0; i < 12; i++) {
        const sway = sin(i * 27 + t * 1.6)
        rect(g, '#ffce8a', x + round(sway * (1 + i * 0.4)), horizon + 7 + i * 2, 3 + 2 * sway)
      }
      g.globalAlpha = 1
    }
    // A moored observing buoy heels with the swell and carries a yellow light.
    const bx = round(w * 0.91 + sin(0.6 * t) * 1.4)
    const by = horizon + round(h * 0.064 + sin(t * 1.27) * (1 + wind * 2))
    const lean = round(sin(t * 1.27 + 0.6) * (1 + 2 * wind))
    line(g, '#1b2246', bx, by - 3, bx + lean, by - 11)
    line(g, '#272341', bx - 3, by - 3, bx + lean, by - 8)
    line(g, '#272341', bx + 3, by - 3, bx + lean, by - 8)
    rect(g, '#1c2548', bx - 5, by - 3, 11, 3)
    rect(g, '#ff9c40', bx - 4, by - 3, 9, 2)
    rect(g, '#ffe393', bx - 3, by - 3, 5)
    rect(g, '#161c37', bx + lean - 2, by - 9, 5, 2)
    rect(g, '#93bdd1', bx + lean - 2, by - 9, 4)
    rect(g, '#eb793e', bx + lean - 1, by - 12, 3, 2)
    if (sin(t * 1.67) > 0.74) {
      glow(g, bx + lean, by - 12, 6, 6, '#ffc55e9c')
      rect(g, '#fff6b7', bx + lean - 1, by - 12, 3)
    }
    rect(g, '#b2dae1', bx - 6 + lean, by, 8)
    rect(g, '#f8c169bb', bx - 2, by + 2, 3 + lean)
    g.drawImage(dunes.canvas, 0, 0)
    for (const b of blades) {
      const bend = b.size * (b.sign * b.lean - wind * 0.7 + (0.04 + 0.08 * wind) * sin(t * 1.3 + b.p))
      const color = b.seed ? '#231f3d' : '#12132c'
      g.fillStyle = color
      for (let j = 0; j < b.size; j++) {
        const a = j / b.size
        const px = round(b.x + bend * a * a)
        if (b.seed && a > 0.78 && j % 3 !== 0) g.fillRect(px - 1, h - 1 - j, 4, 1)
        else g.fillRect(px, h - 1 - j, a < 0.44 ? 3 : 2, 1)
      }
    }
    if (cover) {
      g.globalAlpha = 0.14 * cover
      rect(g, '#111331', 0, 0, w, h)
      g.globalAlpha = 1
    }
  }
}
