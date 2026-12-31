"use client"

import { useContext, useEffect, useRef } from 'react';
import { StargazerContext } from './Context';
import styles from './Scenery.module.css';

export default function Scenery({ scene, forecast }) {
  const ref = useRef(null);
  const current = useRef(forecast);
  const animation = useRef(null);
  const { stargazer } = useContext(StargazerContext);
  // The city can start with the local clock and estimated moon while the
  // request is in flight. New astronomy mustn't restart the animation.
  const ready = scene === 'study' || (scene === 'city' ? !!forecast.moon : forecast.ready);
  const visible = !stargazer && !!scene && ready;
  useEffect(() => {
    current.current = forecast;
    if (scene !== 'study') animation.current?.resume();
  }, [forecast, scene]);
  useEffect(() => {
    if (!visible) return;
    const canvas = ref.current;
    let cancelled = false;
    import('./scenery.mjs').then(({ startScene }) => {
      if (cancelled) return;
      animation.current = startScene(canvas, () => current.current, scene);
    });
    return () => {
      cancelled = true;
      animation.current?.stop();
      animation.current = null;
      // Keep the last frame just long enough to dissolve back to the stars.
      delete canvas.dataset.visible;
    };
  }, [visible, scene]);
  return (
    <div className={styles.layer} data-page={scene} aria-hidden="true">
      <canvas ref={ref} width={1} height={1} className={styles.scene}
        onTransitionEnd={e => {
          if (!visible && !e.currentTarget.dataset.visible) {
            e.currentTarget.width = e.currentTarget.height = 1;
          }
        }} />
    </div>
  );
}
