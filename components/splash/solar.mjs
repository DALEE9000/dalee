const wrap = n => ((n % 1440) + 1440) % 1440
const clamp = x => Math.min(1, Math.max(0, x))
function smooth(start, end, x) {
  const t = clamp((x - start) / (end - start))
  return t*t*(3-2*t)
}

function minutes(value) {
  const time = /^(\d{1,2}):([0-5]\d)\s*(am|pm)$/i.exec(value?.trim?.())
  if (!time || +time[1] < 1 || +time[1] > 12) return null
  return ((+time[1] % 12) + (time[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + +time[2]
}

// Work in local clock minutes. Both arcs can cross midnight. The sky is an
// illustration, so map event times into the visible space above the ridgeline.
function arc(now, rise, set) {
  const duration = wrap(set - rise) || 720
  const elapsed = wrap(now - rise)
  const rising = elapsed < duration/2 || elapsed >= (1440 + duration)/2
  const altitude = rising ? (elapsed < duration/2 ? elapsed : elapsed - 1440) : duration - elapsed
  const progress = rising ? altitude/duration : 1-altitude/duration
  return {altitude, rising, progress, height: Math.sin(Math.PI*clamp(progress))}
}

export function solarPhase(now, astro) {
  const rise = minutes(astro?.sunrise) ?? 360
  const set = minutes(astro?.sunset) ?? 1200
  const sun = arc(now, rise, set)
  const edge = sun.altitude
  const phase = edge < -30 ? 'night' : edge >= 30 ? 'day' : sun.rising ? 'dawn' : 'dusk'
  const night = arc(now, set, rise)
  const moonrise = minutes(astro?.moonrise), moonset = minutes(astro?.moonset)
  // Some dates have just one lunar event. Anchor to the known end of the arc.
  const moon = moonrise === null && moonset === null ? night :
    arc(now, moonrise ?? moonset-720, moonset ?? moonrise+720)
  const east = sun.rising
  const glow = smooth(-65, 0, edge)
  const daylight = smooth(8, 82, edge)
  const sunX = 18 + 64 * clamp(sun.progress)
  const sunY = 63 - 52*sun.height - Math.max(-15, Math.min(0, edge*.48))
  const moonX = 12 + 76*clamp(moon.progress)
  const moonY = 63 - 52*moon.height
  const moonLight = smooth(-4, 25, moon.altitude) * (1-smooth(-40, 8, edge))
  return {
    phase, east, glow, daylight, moonLight,
    sunX, sunY, moonX, moonY,
    sunSize: 24-10*sun.height,
    sunlight: smooth(-22, 8, edge),
    warmth: (1-sun.height) * (east ? .93 : 1),
    // Even on a moonless night the gradient travels from the last light in
    // the west, through deep blue at midnight, to the first light in the east.
    nightDepth: night.height,
    nightX: 92 - 84*clamp(night.progress)
  }
}

export function weatherKind(current) {
  const rain = current?.precip_mm ?? 0
  const cover = current?.cloud ?? 0
  if (rain >= 8) return 'storm'
  if (rain > 0) return 'rain'
  return cover >= 80 ? 'overcast' : cover > 50 ? 'cloudy' : 'clear'
}
