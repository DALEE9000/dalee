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
        <svg width="32" height="28" viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="currentColor" d="M0 0h5v1.5H1.5V5H0zM11 0h5v5h-1.5V1.5H11zM0 9h1.5v3.5H5V14H0zM14.5 9H16v5h-5v-1.5h3.5z"/>
          <path className={styles.star} fill="#9dffe3" d="M7.5 2.5h1v2h1v1h1v1h2v1h-2v1h-1v1h-1v2h-1v-2h-1v-1h-1v-1h-2v-1h2v-1h1v-1h1z"/>
          <path fill="white" d="M7 6h2v2H7z"/>
        </svg>
      )}
    </button>
  )
}
