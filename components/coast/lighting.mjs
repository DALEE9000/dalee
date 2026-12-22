import { solarPhase } from '../splash/solar.mjs'

// Use the same equinox as the splash for local previews. Live skies use
// the visitor's local clock and the weather service's rise/set times.
const example = { sunrise: '06:00 AM', sunset: '06:00 PM' }

export function coastalLight({ astro, moon, hour }, now, tourSeconds = null) {
  const preview = hour != null || tourSeconds != null
  const minute = preview
    ? ((hour ?? 5.5) * 60 + (tourSeconds ?? 0) * 24) % 1440
    : now.getHours() * 60 + now.getMinutes()
  const phase = solarPhase(minute, preview ? example : astro)
  // Frame both arcs in the gap between the headlands. The waterline
  // clips the lower limb at moonrise and sunset.
  return {
    ...phase,
    minute,
    moon,
    sunU: 0.5 + (phase.sunX - 50) * 0.0077,
    moonU: 0.5 + (phase.moonX - 50) * 0.0077,
    sunV: 0.91 - (63 - phase.sunY) * 0.012,
    moonV: 0.955 - (63 - phase.moonY) * 0.013,
    night: 1 - phase.glow,
    twilight: phase.glow - phase.daylight,
    moonshine: phase.moonLight * Math.sqrt(moon.fraction),
  }
}
