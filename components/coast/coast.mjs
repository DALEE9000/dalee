import { clamp, mix, smooth } from './pixels.mjs'
import { coastalLight } from './lighting.mjs'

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

// Only request another frame once the previous one is presented. This bounds
// work on slower devices and stops the animation when the tab is hidden.
export function startCoast(canvas, getForecast) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const params = new URLSearchParams(local ? location.search : '')
  if (params.get('view') === 'coast') canvas.dataset.preview = 'true'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const weather = weatherCycle(params.get('weather'))
  const tourClock = params.get('time') === 'tour'
  let light, forecast, lastMinute
  let timer,
    resizeTimer,
    worker,
    stopped = false,
    pending = false,
    redraw = false
  let previous,
    t = 0,
    width,
    height,
    compose,
    draw

  function present(bitmap) {
    if (stopped) {
      bitmap?.close()
      return
    }
    pending = false
    if (bitmap) {
      if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
        canvas.width = bitmap.width
        canvas.height = bitmap.height
      }
      canvas.getContext('2d', { alpha: false }).drawImage(bitmap, 0, 0)
      bitmap.close()
    }
    if (!canvas.dataset.visible) canvas.dataset.visible = 'true'
    if (redraw) {
      redraw = false
      tick()
    } else if (!motion.matches && !document.hidden) {
      const cost = previous ? performance.now() - previous : 0
      timer = setTimeout(tick, Math.max(16, 1000 / (worker ? 15 : 10) - cost))
    } else if (!document.hidden && forecast.hour == null && !tourClock) {
      // In still mode only the clock advances, once at each minute boundary.
      timer = setTimeout(resume, 60020 - (Date.now() % 60000))
    }
  }

  function tick() {
    if (stopped || pending || document.hidden || (!worker && !compose)) return
    const now = performance.now()
    if (previous) t += clamp((now - previous) / 1000)
    previous = now
    const current = getForecast()
    const minute = Math.floor(Date.now() / 60000)
    if (current !== forecast || minute !== lastMinute || tourClock) {
      forecast = current
      lastMinute = minute
      light = coastalLight(forecast, new Date(), tourClock ? t : null)
      canvas.dataset.time = light.phase
      canvas.dataset.minute = String(Math.floor(light.minute))
    }
    const state = { ...weather(t), light }
    if (worker) {
      pending = true
      worker.postMessage({ width, height, t, state })
    } else {
      draw ??= compose(canvas, width, height)
      draw(t, state)
      present()
    }
  }

  function resume() {
    clearTimeout(timer)
    previous = undefined
    // A rotation during the first frame also needs a repaint in still mode.
    if (pending) redraw = true
    else tick()
  }
  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    draw = undefined
    resume()
  }

  async function fallback() {
    worker?.terminate()
    worker = undefined
    pending = false
    compose = (await import('./scene.mjs')).compose
    if (!stopped) resume()
  }
  if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
    try {
      worker = new Worker(new URL('./coast.worker.mjs', import.meta.url), { type: 'module' })
      worker.onmessage = ({ data }) => present(data)
      worker.onerror = fallback
    } catch {
      fallback()
    }
  } else fallback()

  const observer = new ResizeObserver(() => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(resize, 120)
  })
  resize()
  observer.observe(canvas)
  motion.addEventListener('change', resume)
  document.addEventListener('visibilitychange', resume)
  return () => {
    stopped = true
    delete canvas.dataset.preview
    clearTimeout(timer)
    clearTimeout(resizeTimer)
    observer.disconnect()
    worker?.terminate()
    motion.removeEventListener('change', resume)
    document.removeEventListener('visibilitychange', resume)
  }
}
