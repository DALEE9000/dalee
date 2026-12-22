import test from 'node:test'
import assert from 'node:assert/strict'
import { weatherCycle } from '../components/coast/coast.mjs'
import { coastalLight } from '../components/coast/lighting.mjs'
import { lunarPhase } from '../components/splash/lunar.mjs'
import { solarPhase } from '../components/splash/solar.mjs'

const moon = lunarPhase({ moon_phase: 'full-moon' })

test('coastal lighting follows the splash at local rise, set and across midnight', () => {
  const astro = { sunrise: '07:12 AM', sunset: '04:31 PM', moonrise: '11:07 PM', moonset: '09:20 AM' }
  const forecast = { astro, moon, hour: null }
  const at = (h, m = 0) => coastalLight(forecast, new Date(2026, 11, 22, h, m))
  assert.deepEqual(
    [at(7, 12), at(12), at(16, 31), at(0)].map((s) => s.phase),
    ['dawn', 'day', 'dusk', 'night']
  )
  assert.equal(at(22).moonshine, 0)
  assert.equal(at(0).moonshine, 1)
  assert.ok(at(9).sunU < at(12).sunU && at(12).sunU < at(15).sunU)
  assert.ok(at(23, 50).moonU < at(0).moonU)
  for (let m = 0; m < 1440; m++) {
    const light = at(0, m)
    assert.equal(light.minute, m)
    assert.equal(light.phase, solarPhase(m, astro).phase)
    assert.ok(Math.abs(light.night + light.twilight + light.daylight - 1) < 1e-9)
    for (const n of [light.night, light.twilight, light.daylight, light.moonshine]) assert.ok(n >= 0 && n <= 1)
  }
})

test('offline fallback, local previews and one-minute tour preserve the lunar phase', () => {
  const now = new Date(2026, 2, 9, 12, 23)
  const dark = lunarPhase({ moon_phase: 'new-moon' })
  assert.equal(coastalLight({ moon }, now).minute, 743)
  assert.equal(coastalLight({ moon: dark, hour: 0 }, now).moonshine, 0)
  assert.equal(coastalLight({ moon, hour: 0 }, now).moonshine, 1)
  assert.equal(coastalLight({ moon, hour: 6.25 }, now).minute, 375)
  const tour = (t) => coastalLight({ moon, hour: 6 }, now, t)
  assert.deepEqual(
    [0, 15, 30, 45].map((t) => tour(t).phase),
    ['dawn', 'day', 'dusk', 'night']
  )
  assert.deepEqual(tour(60), tour(0))
})

test('the coast builds and clears a storm in stages without consecutive hurricanes', () => {
  // Always take the storm branch when permitted by the cooldown.
  const next = weatherCycle(null, () => 0)
  const states = Array.from({ length: 451 }, (_, s) => next(s))
  const weather = (name) => weatherCycle(name)(0)
  assert.deepEqual(
    [0, 31, 50, 69, 88, 107, 126].map((s) => states[s]),
    ['calm', 'overcast', 'rain', 'hurricane', 'rain', 'overcast', 'calm'].map(weather)
  )
  assert.ok(states.slice(90, 240).every((state) => state.wind === 0))
  for (const [i, state] of states.entries()) {
    for (const field of ['cover', 'rain', 'wind']) {
      assert.ok(state[field] >= 0 && state[field] <= 1)
      if (i) assert.ok(Math.abs(state[field] - states[i - 1][field]) < 0.17)
    }
  }
})

test('local review cycles smoothly and supports a fixed weather selection', () => {
  const cycle = weatherCycle('tour')
  for (const [i, name] of ['calm', 'overcast', 'rain', 'hurricane', 'rain', 'overcast'].entries()) {
    const fixed = weatherCycle(name)
    assert.deepEqual(cycle(i * 10), fixed(0))
    assert.deepEqual(fixed(0), fixed(500))
  }
  assert.deepEqual(cycle(60), cycle(0))
})
