"use client"

import { useContext, useEffect, useRef } from 'react';
import { StargazerContext } from '../Context';
import styles from './ResearchCoast.module.css';

export default function ResearchCoast({ active, forecast }) {
  const ref = useRef(null);
  const current = useRef(forecast);
  const { stargazer } = useContext(StargazerContext);
  const visible = active && !stargazer && forecast.ready;
  // A new day's astronomy shouldn't restart the swell or the weather cycle.
  useEffect(() => { current.current = forecast; }, [forecast]);
  useEffect(() => {
    if (!visible) return;
    const canvas = ref.current;
    let cancelled = false, stop;
    import('./coast.mjs').then(({ startCoast }) => {
      if (cancelled) return;
      stop = startCoast(canvas, () => current.current);
    });
    return () => {
      cancelled = true;
      stop?.();
      // Keep the last frame just long enough to dissolve back to the stars.
      delete canvas.dataset.visible;
    };
  }, [visible]);
  return <canvas ref={ref} width={1} height={1} aria-hidden="true" className={styles.coast}
    onTransitionEnd={e => {
      if (!visible && !e.currentTarget.dataset.visible) {
        e.currentTarget.width = e.currentTarget.height = 1;
      }
    }} />;
}
