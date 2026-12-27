import test from 'node:test'
import assert from 'node:assert/strict'
import { cityClock, inks } from '../components/city/lighting.mjs'
import { frameSize } from '../components/city/scene.mjs'
import { localTrain } from '../components/city/subway.mjs'
import { flightPaths, launch } from '../components/city/flight.mjs'
import { coastalLight } from '../components/coast/lighting.mjs'
import { lunarPhase } from '../components/splash/lunar.mjs'

const moon = lunarPhase({ moon_phase: 'full-moon' })
const lightAt = hour => coastalLight({ moon, hour }, new Date())

test('the city follows the local sky and varies activity across the day', () => {
  const clock = hour => cityClock(lightAt(hour))
  for (const hour of [8.25, 17.75]) {
    assert.ok(clock(hour).busy > clock(12).busy)
    assert.ok(clock(hour).trains < clock(12).trains)
    assert.ok(clock(hour).flights < clock(3).flights)
  }
  assert.equal(clock(12).lamps, 0)
  assert.ok(clock(19).offices > clock(23).offices)
  assert.ok(clock(21).homes > clock(3).homes)
  assert.ok(clock(9).east > clock(15).east)
  const palettes = new Set()
  for (let hour = 0; hour < 24; hour++) {
    const p = inks(lightAt(hour))
    assert.equal(p.minute, hour * 60)
    for (const color of [...p.glass, ...p.stone, ...p.leaf, ...p.river])
      assert.match(color, /^#[0-9a-f]{6}$/)
    palettes.add(p.glass.join())
  }
  assert.equal(palettes.size, 24)
})

test('pixel dimensions preserve the viewport at phone, tablet and desktop sizes', () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 1366], [3840, 2160]]) {
    const { w, h, base, rail } = frameSize(width, height)
    assert.ok(w <= 780 && h <= 520)
    assert.ok(Math.abs(w / h / (width / height) - 1) < 0.005)
    assert.ok(0 < base && base < rail && rail < h)
  }
})

test('local brakes, opens its doors only at the stop, and clears the station', () => {
  assert.ok(localTrain(0).position < 0)
  assert.equal(localTrain(2).position, 0)
  assert.equal(localTrain(5).doors, 1)
  assert.equal(localTrain(10).doors, 0)
  assert.ok(localTrain(17.99).position > 0.99)
  assert.equal(localTrain(18).position, -1)
  for (let i = 0; i < 22 * 20; i++) {
    const { position, doors } = localTrain(i / 20)
    assert.ok(doors >= 0 && doors <= 1)
    if (doors > 0) assert.equal(position, 0)
  }
  assert.deepEqual(localTrain(22), localTrain(0))
})

test('airliners and their contrails clear the highest spire across the entire flight', () => {
  for (const sky of [14, 28, 33, 50]) {
    const paths = flightPaths([[45, sky + 30], [100, sky], [170, sky + 15]])
    assert.equal(paths.length, 2)
    for (const { y, scale } of paths) {
      assert.ok(y - 8 * scale > 0)
      assert.ok(y + 11 * scale < sky)
    }
  }
  assert.deepEqual(flightPaths([[77, 10]]), [])
})

test('launch builds thrust, accelerates beyond the skyline and clears its trail', () => {
  assert.equal(launch(0).docked, true)
  assert.ok(launch(4).thrust > 0)
  assert.equal(launch(4).altitude, 0)
  assert.ok(launch(10).altitude > launch(7).altitude)
  assert.ok(launch(14).altitude > 1)
  assert.equal(launch(24).trail, 0)
  assert.deepEqual(launch(42), launch(0))
})
