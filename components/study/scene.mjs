import { layer, max, min, round, sin, smooth } from '../coast/pixels.mjs'
import { observatory } from './sun.mjs'
import { blackboard } from './chalk.mjs'
import { study } from './desk.mjs'

export function layout(width, height) {
  width = max(1, width)
  height = max(1, height)
  const unit = max(width / 780, height / 484, min(width / 366, height / 312))
  const w = max(1, round(width / unit)), h = max(1, round(height / unit))
  const desk = round(h * 0.69)
  const tall = h > w * 1.16
  const board = round(tall ? min(150, w * 0.53) : max(116, w * 0.30))
  const seat = round(tall ? w * 0.31 : board + 8)
  return { w, h, desk, tall, board, seat }
}

// The second flare is stronger. Light reaches the desk as he pauses to
// look up, then the writing resumes while the loops are still cooling.
export function cycle(seconds) {
  const t = seconds % 24
  const phase = t % 12
  const pulse = (0.5 + 0.5 * sin(phase * Math.PI / 6 - 1.1)) ** 6
  const lift = smooth(3.75, 4.85, phase) * (1 - smooth(6.55, 7.4, phase))
  return { t, pulse: pulse * (t < 12 ? 0.67 : 1), lift }
}

export function compose(canvas, width, height) {
  const room = layout(width, height)
  const { w, h } = room
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d', { alpha: false })
  g.imageSmoothingEnabled = false
  const sky = observatory(room)
  const furniture = layer(w, h)
  const diagram = blackboard(furniture, room)
  const work = study(furniture, room)
  return seconds => {
    const { t, pulse, lift } = cycle(seconds)
    sky(g, t, pulse)
    g.drawImage(furniture.canvas, 0, 0)
    diagram(g, t)
    work(g, t, pulse, lift)
  }
}
