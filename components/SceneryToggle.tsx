'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { jersey } from './Fonts'
import styles from './SceneryToggle.module.css'

// Place between the artwork and the page controls. The same button becomes
// the entire tap target while viewing, so no persistent icon covers the art.
export default function SceneryToggle({ splash = false }) {
  const [viewing, setViewing] = useState(false)
  const position = useRef<{ top: number, remaining: number } | null>(null)

  function toggle() {
    if (!viewing) {
      position.current = {
        top: window.scrollY,
        remaining: document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
      }
    }
    setViewing(!viewing)
  }

  useLayoutEffect(() => {
    const saved = position.current
    if (!saved) return
    // Preserve an already-visible subway when the bio collapses. In the
    // gallery the first scroll moves the city, with no invisible text to pass.
    const end = document.documentElement.scrollHeight - window.innerHeight
    const top = viewing ? Math.max(0, end - saved.remaining) : saved.top
    window.scrollTo({ top, behavior: 'instant' })
    if (!viewing) position.current = null
  }, [viewing])

  useEffect(() => {
    if (!viewing) return
    const restore = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setViewing(false)
    }
    window.addEventListener('keydown', restore)
    return () => window.removeEventListener('keydown', restore)
  }, [viewing])

  return (
    <button type="button" className={styles.toggle} onClick={toggle}
      data-splash={splash || undefined} data-viewing={viewing || undefined}
      aria-label={viewing ? 'Show page content' : 'View animation'}
      title={viewing ? undefined : 'View animation'}>
      {viewing ? (
        <span className={styles.hint} style={jersey.style} aria-hidden="true">
          <span>Tap anywhere to return</span>
          <span>Click anywhere or press Esc to return</span>
        </span>
      ) : (
        <svg width="34" height="24" viewBox="0 0 17 12" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#0d1736" d="M0 5h1V4h1V3h2V2h2V1h5v1h2v1h2v1h1v1h1v2h-1v1h-1v1h-2v1h-2v1H6v-1H4V9H2V8H1V7H0z"/>
          <path fill="currentColor" d="M1 5h1V4h2V3h2V2h5v1h2v1h2v1h1v2h-1v1h-2v1h-2v1H6V9H4V8H2V7H1z"/>
          <path fill="#183652" d="M7 2h3v1h2v6h-2v1H7V9H5V3h2z"/>
          <path fill="#6cf2cd" d="M6 5h1v2h3V4h1v4h-1v1H7V8H6z"/>
          <path fill="white" d="M7 3h2v2H7z"/>
        </svg>
      )}
    </button>
  )
}
