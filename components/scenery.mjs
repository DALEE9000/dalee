import { clamp } from './coast/pixels.mjs'
import { coastalLight } from './coast/lighting.mjs'
import { weatherCycle } from './coast/coast.mjs'

// Only request another frame once the previous one is presented. This bounds
// work on slower devices and stops the animation when the tab is hidden.
export function startScene(canvas, getForecast, scene) {
  canvas.dataset.scene = scene
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const params = new URLSearchParams(local ? location.search : '')
  if (params.get('view') === scene) canvas.dataset.preview = 'true'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const city = scene === 'city'
  const study = scene === 'study'
  const weather = weatherCycle(scene === 'coast' ? params.get('weather') : 'calm')
  const tourClock = params.get('time') === 'tour'
  let light, forecast, lastMinute, revision = 0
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
      timer = setTimeout(tick, Math.max(16, 1000 / (worker ? (city ? 20 : 15) : 10) - cost))
    } else if (!study && !document.hidden && forecast.hour == null && !tourClock) {
      // In still mode only the clock advances, once at each minute boundary.
      timer = setTimeout(resume, 60020 - (Date.now() % 60000))
    }
  }

  function skyState() {
    const current = getForecast()
    const minute = Math.floor(Date.now() / 60000)
    if (current !== forecast || minute !== lastMinute || tourClock) {
      forecast = current
      lastMinute = minute
      light = coastalLight(forecast, new Date(), tourClock ? t : null)
      // A weather response can replace estimated rise/set times within the
      // same minute. Across the worker boundary object identity is lost.
      light.revision = ++revision
      canvas.dataset.time = light.phase
      canvas.dataset.minute = String(Math.floor(light.minute))
    }
    return { ...weather(t), light }
  }

  function tick() {
    if (stopped || pending || document.hidden || (!worker && !compose)) return
    const now = performance.now()
    if (previous) t += clamp((now - previous) / 1000)
    previous = now
    const state = study ? undefined : skyState()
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
    const renderer = study ? await import('./study/scene.mjs')
      : city ? await import('./city/scene.mjs')
      : await import('./coast/scene.mjs')
    compose = renderer.compose
    if (!stopped) resume()
  }
  if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
    try {
      worker = study ? new Worker(new URL('./study/study.worker.mjs', import.meta.url), { type: 'module' })
        : city ? new Worker(new URL('./city/city.worker.mjs', import.meta.url), { type: 'module' })
        : new Worker(new URL('./coast/coast.worker.mjs', import.meta.url), { type: 'module' })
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
  function stop() {
    stopped = true
    delete canvas.dataset.preview
    clearTimeout(timer)
    clearTimeout(resizeTimer)
    observer.disconnect()
    worker?.terminate()
    motion.removeEventListener('change', resume)
    document.removeEventListener('visibilitychange', resume)
  }
  return { stop, resume }
}
