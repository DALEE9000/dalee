// WeatherAPI's eight names, in time order. Slugs also work in local previews.
const phases = ['new-moon', 'waxing-crescent', 'first-quarter', 'waxing-gibbous',
  'full-moon', 'waning-gibbous', 'last-quarter', 'waning-crescent']

// Only used while loading or offline. Mean lunation since the new moon at
// 2000-01-06 18:14 UTC (https://eclipse.gsfc.nasa.gov/phase/phases1901.html).
function estimate(now) {
  const cycles = (now - Date.UTC(2000, 0, 6, 18, 14)) / (29.53059 * 86400000)
  const age = cycles - Math.floor(cycles)
  return {index: Math.round(age * 8) % 8, fraction: (1 - Math.cos(age * 2 * Math.PI)) / 2}
}

export function lunarPhase(astro, now = Date.now()) {
  const key = String(astro?.moon_phase || '').trim().toLowerCase().replace(/[ _]+/g, '-')
  let index = phases.indexOf(key === 'third-quarter' ? 'last-quarter' : key)
  let fraction = parseFloat(astro?.moon_illumination) / 100
  if (index < 0) ({index, fraction} = estimate(now))
  // A quarter has a straight edge. Keep thin crescents and nearly full
  // gibbous moons distinguishable at the resolution of the original sprite.
  if (index % 2 === 0) fraction = [0, .5, 1, .5][index / 2]
  else if (index === 1 || index === 7)
    fraction = fraction >= 0 && fraction <= .5 ? Math.max(.04, Math.min(.46, fraction)) : .21
  else fraction = fraction >= .5 && fraction <= 1 ? Math.max(.54, Math.min(.96, fraction)) : .79
  return {name: phases[index], fraction, waxing: index <= 4, southern: !!astro?.southern}
}

// The lit part of each horizontal strip ends on a projected semicircle.
// Quantizing in the sprite's coordinate system keeps the edge pixel-stepped.
export function sunlight(x, y, moon) {
  if (moon.fraction === 0 || moon.fraction === 1) return moon.fraction
  const span = Math.sqrt(Math.max(0, 1 - y * y))
  const edge = (1 - 2 * moon.fraction) * span
  return (moon.waxing !== moon.southern ? x : -x) >= edge ? 1 : 0
}
