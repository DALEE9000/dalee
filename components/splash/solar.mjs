function minutes(value, fallback) {
  const time = /^(\d{1,2}):([0-5]\d)\s*(am|pm)$/i.exec(value?.trim?.())
  if (!time || +time[1] < 1 || +time[1] > 12) return fallback
  return ((+time[1] % 12) + (time[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + +time[2]
}

// Distances wrap through midnight. The two one-hour bands also work on
// dates where sunrise and sunset land close to opposite ends of the day.
export function solarPhase(now, sun) {
  const rise = minutes(sun?.sunrise, 360)
  const set = minutes(sun?.sunset, 1200)
  const distance = event => (now - event + 2160) % 1440 - 720
  const morning = Math.abs(distance(rise)) <= Math.abs(distance(set))
  const offset = distance(morning ? rise : set)
  if (offset >= -30 && offset < 30) {
    return {phase: morning ? 'dawn' : 'dusk', light: .5 + (morning ? offset : -offset) / 60}
  }
  const day = rise <= set ? now >= rise && now < set : now >= rise || now < set
  return {phase: day ? 'day' : 'night', light: day ? 1 : 0}
}
