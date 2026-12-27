import { glow, layer, max, min, rect, round, sin } from '../coast/pixels.mjs'
import { sky } from '../coast/sky.mjs'
import { inks } from './lighting.mjs'
import { skyline } from './skyline.mjs'
import { waterfront } from './harbor.mjs'
import { energy } from './energy.mjs'
import { flightPaths, flights } from './flight.mjs'
import { river, transit } from './transit.mjs'
import { subway } from './subway.mjs'

export function frameSize(width, height) {
  const unit = max(width / 780, height / 520, min(width / 260, height / 330, 2.4))
  const w = max(1, round(width / unit)), h = max(1, round(height / unit))
  return { w, h, base: round(h * 0.527), rail: round(h * 0.705) }
}

// Static pixel work is cached between minute boundaries. Transport advances
// by elapsed distance so timetable changes don't teleport a train or plane.
export function compose(canvas, width, height) {
  // The sticky canvas is 180lvh. The last 80lvh are below the street.
  const { w, h, base, rail } = frameSize(width, height / 1.8)
  const below = round(h * 0.8)
  canvas.width = w
  canvas.height = h + below
  const g = canvas.getContext('2d', { alpha: false })
  g.imageSmoothingEnabled = false
  const atmosphere = sky(w, base)
  const city = layer(w, base + 6)
  const bank = layer(w, base + round(base * 0.18) + 8)
  let lighting, p, towers, paths, power, shore, water, trains, station
  let last = 0, railDistance = 0, airDistance = 0
  return (t, state) => {
    const { light } = state
    const revision = light.revision ?? light.minute
    if (lighting !== revision) {
      lighting = revision
      p = inks(light)
      city.clearRect(0, 0, w, city.canvas.height)
      bank.clearRect(0, 0, w, bank.canvas.height)
      towers = skyline(city, p, w, base)
      paths = flightPaths(towers)
      power = energy(w, base, p)
      shore = waterfront(bank, p, w, base)
      water = river(w, base, rail, p, light, city.canvas)
      trains = transit(w, h, base, rail, p)
      station = subway(w, below, p)
    }
    railDistance += (t - last) / p.trains
    airDistance += (t - last) / p.flights
    last = t
    // Raise both arcs above the spires, keeping rise and set in the channels.
    atmosphere(g, t, { ...state, light: { ...light, sunV: light.sunV - 0.107, moonV: light.moonV - 0.09 } })
    g.drawImage(city.canvas, 0, 0)
    water(g, t)
    for (const [x, y] of towers) {
      if (sin(2.65 * t + x) < 0.06) continue
      if (p.lamps) glow(g, x, y, 4, 4, '#fe3855ad')
      rect(g, '#ff4e44', x, y)
    }
    flights(g, p, w, base, t, airDistance, paths)
    power(g, t)
    g.drawImage(bank.canvas, 0, 0)
    shore(g, t)
    trains(g, t, railDistance)
    station(g, h, t)
  }
}
