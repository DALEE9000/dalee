import { glow, gradient, layer, max, min, rect, round, smooth } from '../coast/pixels.mjs'
import { route } from './signs.mjs'
import { commuters, station } from './station.mjs'

// Normalized approach and departure. Brake to a stop before opening the
// doors, allow passengers to board, then close and accelerate out.
export function localTrain(t) {
  const phase = (t + 4) % 22
  const position = phase < 6 ? -(((6 - phase) / 6) ** 2) : smooth(14, 22, phase) ** 2
  const doors = smooth(6.6, 7.6, phase) - smooth(12.2, 13.2, phase)
  return { position, doors }
}

const ink = '#0c182c'
const chrome = '#b1c4d2'
const metal = '#697a91'
const lit = '#ffdfa6'

// Each bogie rides with its car. The last sprite row touches the railhead.
function bogie(g, x) {
  rect(g, '#26374f', x - 12, -7, 25, 4)
  for (const wheel of [x - 8, x + 8]) {
    rect(g, '#070c1b', wheel - 4, -6, 9, 4)
    rect(g, '#8496ab', wheel - 3, -7, 7, 6)
    rect(g, '#8496ab', wheel - 2, -1, 5)
    rect(g, '#1d2a41', wheel - 2, -6, 5, 5)
    rect(g, chrome, wheel - 1, -5, 3, 2)
  }
  rect(g, metal, x - 5, -5, 11, 2)
}

function car(g, x, y, open, cab, local) {
  g.save()
  g.translate(x, y)
  rect(g, ink, 0, -26, 121, 21)
  rect(g, ink, 3, -40, 116, 36)
  if (!local) {
    bogie(g, 22)
    bogie(g, 100)
  }
  rect(g, metal, 4, -39, 114, 33)
  rect(g, chrome, 5, -36, 112, 28)
  rect(g, '#eaf6ff', 7, -36, 108, 2)
  rect(g, metal, 12, -41, 30, 2)
  rect(g, metal, 67, -41, 39, 2)
  for (let j = -16; j <= -8; j += 3) rect(g, '#566585', 5, j, 112)
  rect(g, local ? '#174880' : '#943457', 5, -16, 112, 4)
  for (const i of [7, 50, 64, 102]) {
    rect(g, ink, i, -32, 14, 13)
    rect(g, lit, i + 1, -31, 12, 10)
    rect(g, '#fffdd3', i + 1, -31, 12, 2)
    rect(g, '#394961', i + 4, -26, 5, 5)
    rect(g, '#573e40', i + 5, -28, 3, 3)
    rect(g, '#7f635e', i + 10, -30, 1, 10)
  }
  for (const i of [22, 78]) {
    rect(g, ink, i - 1, -34, 22, 27)
    rect(g, lit, i, -32, 20, 24)
    rect(g, '#8c695e', i, -16, 20, 7)
    rect(g, '#f2dbb0', i + 11, -30, 2, 22)
    for (const d of [-1, 1]) {
      const a = i + (d === 1 ? 10 : 0) + d * round(open * 5)
      rect(g, ink, a, -33, 10, 25)
      rect(g, chrome, a + 1, -32, 8, 24)
      rect(g, '#2d424f', a + 2, -30, 6, 12)
      rect(g, '#86aeba', a + 3, -29, 4, 9)
      rect(g, '#f2f6f6', a + 2, -16, 1, 7)
    }
    rect(g, open ? '#ff513a' : '#fed644', i + 8, -36, 4, 2)
  }
  // Small flag beside the door and the line number above the cab lights.
  rect(g, '#fff2d8', 48, -18, 6, 5)
  for (let j = 0; j < 3; j++) rect(g, '#cf3e40', 48, -18 + 2 * j, 6)
  rect(g, '#142866', 48, -18, 3, 3)
  if (cab) {
    rect(g, ink, 103, -35, 15, 28)
    g.save()
    g.translate(110, -27)
    if (!local) g.scale(-1, 1)
    route(g, local ? 6 : 7, 0, 0)
    g.restore()
    rect(g, '#ffffc3', 106, -14, 4, 3)
    rect(g, '#ffffc3', 113, -14, 4, 3)
    glow(g, 118, -12, 26, 11, '#ffdc6a9f')
  }
  g.restore()
}

export function subway(w, h, p) {
  const level = station(w, h, p)
  const { floorY, tunnel, ceiling } = level
  const scale = max(0.64, min(1.45, (floorY - ceiling - 29) / 44))
  const cars = max(3, Math.ceil(w * 0.83 / (122 * scale)))
  const express = layer(122 * cars + 40, 43)
  const k = (level.railY - level.trainTop) / express.canvas.height
  for (let i = 0; i < cars; i++) car(express, i * 122, express.canvas.height, 0, i === cars - 1, false)
  return (g, y, t) => {
    g.save()
    g.translate(0, y)
    g.drawImage(level.street, 0, -level.street.height)
    g.drawImage(level.back, 0, 0)
    const { position, doors } = localTrain(t)
    const length = 122 * cars * scale
    const x = w * 0.94 - length + position * (position < 0 ? w + 40 : length + w * 0.1)
    g.save()
    g.translate(round(x), floorY)
    g.scale(scale, scale)
    for (let i = 0; i < cars; i++)
      car(g, i * 122, 0, doors, i === cars - 1, true)
    g.restore()
    const u = (t / 12 + 0.12) % 1
    const dx = round(w + express.canvas.width * k - (w + express.canvas.width * k + 80) * u)
    g.save()
    g.translate(dx, level.railY)
    g.scale(-k, k)
    g.drawImage(express.canvas, 0, -express.canvas.height)
    g.restore()
    g.drawImage(level.front, 0, 0)
    for (let i = 0; i < w; i += 85) rect(g, '#091328', i, tunnel, 5, h - tunnel)
    commuters(g, w, p, level, t)
    gradient(g, level.trainTop, h, ['#05132700','#03122838','#020916'])
    g.restore()
  }
}
