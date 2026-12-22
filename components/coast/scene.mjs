import { dice, glow, line, max, min, round, sin } from './pixels.mjs'
import { sky } from './sky.mjs'
import { ocean } from './ocean.mjs'
import { headlands } from './headlands.mjs'

function precipitation(w, h, y) {
  const rng = dice(345)
  const drops = Array.from({ length: round((w * h) / 430) }, () => [rng() * w, rng() * h, rng()])
  return (g, t, { rain, wind }) => {
    if (!rain) return
    // Low, localised intracloud light instead of a screen-wide flash.
    const time = (t + 12) % 17
    if (wind > 0.1 && time < 2) {
      const x = w * (0.3 + 0.43 * (Math.floor((t + 4) / 17) % 2))
      const flash = sin((time * Math.PI) / 2) ** 4
      g.globalAlpha = flash * wind
      glow(g, x, y * 0.79, y * 0.92, y * 0.64, '#d0caff81')
      if (time > 0.72 && time < 1.28) {
        g.globalAlpha *= 0.56
        let bx = x
        for (let j = 0; j < 6; j++) {
          const nx = bx + [3, -5, 2, -7, 3, -4][j]
          line(g, '#e7dbf9', bx, y * (0.54 + j * 0.075), nx, y * (0.615 + j * 0.075))
          if (j === 2) {
            line(g, '#bfb2df', bx, y * 0.69, bx + 6, y * 0.8)
            line(g, '#bfb2df', bx + 6, y * 0.8, bx + 4, y * 0.84)
          }
          bx = nx
        }
      }
      g.globalAlpha = 1
    }
    for (let i = 0; i < drops.length; i++) {
      const [x0, y0, p] = drops[i]
      const y = (y0 + t * (0.38 + p * 0.56) * h) % h
      const x = (x0 - y * (0.17 + 0.6 * wind) + w * 4) % w
      g.globalAlpha = rain * (0.1 + p * 0.24)
      const size = 1 + round(2 * p + wind * 2)
      line(g, '#cbcdec', x, y, x - (0.17 + wind * 0.6) * size, y + size)
    }
    g.globalAlpha = 1
  }
}

export function compose(canvas, width, height) {
  const unit = max(2, min(width, height) / 278, width / 680, height / 465)
  const w = (canvas.width = max(1, round(width / unit)))
  const h = (canvas.height = max(1, round(height / unit)))
  const horizon = round(h * 0.29)
  const g = canvas.getContext('2d', { alpha: false })
  g.imageSmoothingEnabled = false
  const air = sky(w, horizon)
  const water = ocean(w, h - horizon)
  const land = headlands(w, h, horizon)
  const rain = precipitation(w, h, horizon)
  return (t, state) => {
    air(g, t, state)
    water(g, horizon, t, state)
    land(g, t, state)
    rain(g, t, state)
  }
}
