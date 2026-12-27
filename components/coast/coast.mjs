import { mix, smooth } from './pixels.mjs'

const skies = {
  calm: { cover: 0, rain: 0, wind: 0 },
  overcast: { cover: 0.88, rain: 0, wind: 0 },
  rain: { cover: 1, rain: 0.72, wind: 0 },
  hurricane: { cover: 1, rain: 1, wind: 1 },
}

// A storm must build through overcast and rain, and decay in reverse.
// All timing is in visible seconds. A return to a hidden tab never jumps.
const tour = ['calm', 'overcast', 'rain', 'hurricane', 'rain', 'overcast']
function between(a, b, blend) {
  return {
    cover: mix(a.cover, b.cover, blend),
    rain: mix(a.rain, b.rain, blend),
    wind: mix(a.wind, b.wind, blend),
  }
}

export function weatherCycle(preview, random = Math.random) {
  if (Object.hasOwn(skies, preview)) return () => skies[preview]
  if (preview === 'tour')
    return (t) => {
      const i = Math.floor(t / 10) % tour.length
      return between(skies[tour[i]], skies[tour[(i + 1) % tour.length]], smooth(5, 10, t % 10))
    }
  const start = random()
  let last = start < 0.72 ? 'calm' : start < 0.9 ? 'overcast' : 'rain'
  let next = last,
    at = 0,
    end = 22 + random() * 24,
    lastStorm = -200
  return (t) => {
    if (t >= end) {
      const clearing = last === 'rain'
      last = next
      switch (last) {
        case 'calm':
          next = 'overcast'
          break
        case 'overcast':
          next = !clearing && random() < 0.67 ? 'rain' : 'calm'
          break
        case 'rain':
          next = t - lastStorm > 180 && random() < 0.22 ? 'hurricane' : 'overcast'
          if (next === 'hurricane') lastStorm = t
          break
        case 'hurricane':
          next = 'rain'
          break
      }
      at = t
      end = t + (next === 'calm' ? 58 + random() * 42 : 19 + random() * 13)
    }
    return between(skies[last], skies[next], smooth(0, 9, t - at))
  }
}
