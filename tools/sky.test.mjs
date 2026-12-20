import test from 'node:test'
import assert from 'node:assert/strict'
import { solarPhase, weatherKind } from '../components/splash/solar.mjs'
import { lunarPhase, sunlight } from '../components/splash/lunar.mjs'

const equinox = {sunrise:'06:00 AM', sunset:'06:00 PM', moonrise:'06:00 PM', moonset:'06:00 AM'}

test('light moves across the full day and the lunar arc crosses midnight', () => {
  const at = h => solarPhase(h*60, equinox)
  assert.deepEqual([0,6,12,18].map(h=>at(h).phase), ['night','dawn','day','dusk'])
  assert.ok(at(7).sunX < at(12).sunX && at(12).sunX < at(17).sunX)
  assert.ok(at(7).sunY > at(12).sunY && at(12).sunY < at(17).sunY)
  assert.ok(at(21).moonX < at(0).moonX && at(0).moonX < at(3).moonX)
  assert.ok(at(21).moonY > at(0).moonY && at(0).moonY < at(3).moonY)
  const states = Array.from({length:24}, (_,h) => {
    const s = at(h)
    return s.glow ? [s.sunX, s.sunY] : [s.nightX, s.nightDepth]
  })
  assert.equal(new Set(states.map(s=>JSON.stringify(s))).size,24)
})

test('local rise and set times can wrap, be absent, or put the moon below the horizon', () => {
  const events = {sunrise:'11:50 PM', sunset:'10:15 AM', moonrise:'02:00 AM', moonset:'11:20 AM'}
  assert.equal(solarPhase(0,events).phase,'dawn')
  assert.equal(solarPhase(3*60,events).phase,'day')
  assert.equal(solarPhase(19*60,events).moonLight,0)
  for (const astro of [undefined, {moonrise:'No moonrise',moonset:'03:00 AM'}, {moonrise:'08:30 PM'}]) {
    for (let minute=0;minute<1440;minute+=15) {
      const sky = solarPhase(minute,astro)
      assert.ok(Object.values(sky).every(x=>typeof x !== 'number' || Number.isFinite(x)))
    }
  }
})

test('cloud cover also applies at night and rainfall distinguishes storms', () => {
  const weather = [[20,0],[65,0],[93,0],[73,2],[98,9]]
  assert.deepEqual(weather.map(([cloud,precip_mm])=>weatherKind({cloud,precip_mm})),
    ['clear','cloudy','overcast','rain','storm'])
})

test('all phases retain their textures and reverse the lit side by hemisphere', () => {
  const names = ['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon',
    'Waning Gibbous','Last Quarter','Waning Crescent']
  const phases = names.map(moon_phase=>lunarPhase({moon_phase}))
  assert.equal(new Set(phases.map(m=>m.name)).size,8)
  assert.deepEqual(phases.map(m=>m.fraction), [0,.21,.5,.79,1,.79,.5,.21])
  for (const moon of phases) {
    for (const x of [-.9,-.25,.25,.9])
      assert.equal(sunlight(x,0,moon),sunlight(-x,0,{...moon,southern:true}))
  }
  assert.equal(lunarPhase({moon_phase:'Waxing Gibbous',moon_illumination:'80'}).fraction,.8)
})
