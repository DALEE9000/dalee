// All geometry is in whole sprite pixels. The scene is composed at a low
// resolution and the browser scales the completed frame with nearest sampling.
export const { sin, cos, abs, round, floor, min, max } = Math
export const clamp = (x) => max(0, min(1, x))
export const mix = (a, b, t) => a + (b - a) * t
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function dice(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const rng = dice(1979)
const table = Float32Array.from({ length: 65536 }, () => rng() - 0.5)
export function noise(x, y) {
  const ix = floor(x),
    iy = floor(y),
    i = (iy * 256 + ix) & 65535
  const u = x - ix,
    v = y - iy
  const f = u * u * (3 - 2 * u)
  return mix(
    mix(table[i], table[(i + 1) & 65535], f),
    mix(table[(i + 256) & 65535], table[(i + 257) & 65535], f),
    v * v * (3 - 2 * v)
  )
}

export function texture(x, y) {
  return (
    noise(x, y) + 0.5 * noise(x * 2.1, y * 2.1) + 0.24 * noise(x * 4.25, y * 4.25) + 0.11 * noise(x * 9, y * 9)
  )
}

export function layer(w, h) {
  const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  return g
}

export function rect(g, color, x, y, w = 1, h = 1) {
  g.fillStyle = color
  g.fillRect(round(x), round(y), round(w), round(h))
}

export function line(g, color, x, y, u, v) {
  const n = max(1, round(max(abs(x - u), abs(y - v))))
  for (let i = 0; i <= n; i++) rect(g, color, mix(x, u, i / n), mix(y, v, i / n))
}

export function gradient(g, y, end, colors) {
  const paint = g.createLinearGradient(0, y, 0, end)
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
  rect(g, paint, 0, y, g.canvas.width, end - y)
}

export function glow(g, x, y, rx, ry, color) {
  g.save()
  g.translate(x, y)
  g.scale(rx, ry)
  const light = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, color)
  light.addColorStop(1, color.slice(0, 7) + '00')
  g.fillStyle = light
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}
