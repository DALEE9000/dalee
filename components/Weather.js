"use client"

import { useEffect, useState } from 'react'
import { lunarPhase } from './splash/lunar.mjs'

const CACHE_KEY = 'weather_cache'
const TTL = 10 * 60 * 1000
let pending
let memory

function localDay(now) {
  const pad = n => String(n).padStart(2, '0')
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}

async function getWeather(date) {
  try {
    memory ??= JSON.parse(sessionStorage.getItem(CACHE_KEY))
  } catch { /* Session storage can be blocked. */ }
  const age = Date.now() - memory?.timestamp
  if (memory?.version === 2 && memory.date === date && age >= 0 && age < TTL) return memory.data
  // Reuse the same request if the visitor leaves the splash before it resolves.
  if (pending?.date !== date) {
    // The server allows 3.5s upstream. Also bound the browser round trip
    // so an unresponsive connection still gets a local-time sky.
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 4500)
    const request = fetch('/api/weather?date=' + date, {signal: controller.signal})
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && pending?.date === date) {
          memory = { version: 2, date, data, timestamp: Date.now() }
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(memory)) } catch { /* use memory */ }
        }
        return data
      })
      .catch(() => null)
      .finally(() => {
        clearTimeout(timeout)
        if (pending?.date === date) pending = undefined
      })
    pending = {date, request}
  }
  return pending.request
}

export function useWeather({ refreshConditions = false } = {}) {
  const [state, setState] = useState({})
  useEffect(() => {
    const review = process.env.NEXT_PUBLIC_REVIEW_SKIES === '1' ||
      ['127.0.0.1','localhost','[::1]'].includes(location.hostname)
    const params = new URLSearchParams(review ? location.search : '')
    const sky = params.get('sky')
    const value = params.get('hour')
    const hour = value && Number(value) >= 0 && Number(value) < 24 ? Number(value) : null
    const forced = params.get('moon') || (hour !== null ? 'waxing-gibbous' : null)
    const preview = forced ? {moon_phase: forced, southern: params.get('hemisphere') === 'south'} : null
    const simulate = preview || (sky && !sky.startsWith('night'))
    let active = true, timer, day, due = 0
    async function refresh() {
      const now = new Date()
      const date = localDay(now)
      if (document.hidden || (date === day && now.getTime() < due)) return
      day = date
      clearTimeout(timer)
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const next = refreshConditions && !simulate ? now.getTime() + TTL : Infinity
      due = Math.min(midnight.getTime() + 100, next)
      timer = setTimeout(refresh, due - now.getTime())
      if (!refreshConditions && !simulate && !memory) setState({sky, hour, moon: lunarPhase(null)})
      const saved = memory?.date === date && memory.version === 2 ? memory.data : null
      const forecast = simulate ? null : (await getWeather(date)) ?? saved
      if (!active || date !== day) return
      const astro = forecast?.astronomy?.astronomy?.astro
      setState({ready: true, sky, hour, astro, weather: forecast?.current?.current, moon: lunarPhase(preview || astro)})
    }
    const frame = requestAnimationFrame(refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [refreshConditions])
  return state
}
