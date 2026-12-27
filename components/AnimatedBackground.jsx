import { useRef } from 'react';
import PixelMoon from './splash/PixelMoon';
import stars from './stars.json';
import styles from './AnimatedBackground.module.css';

const pct = (n, size) => `${100 * n / size}%`;

export default function AnimatedBackground({ forecast }) {
  const background = useRef(null);
  return (
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.horizon}>
        <picture>
          <source media="(max-width: 768px) and (orientation: landscape)" srcSet="/scenes/stars-small-still.webp" />
          <img ref={background} src="/scenes/stars-still.webp" alt="" width="1920" height="1440" decoding="async" fetchPriority="high" />
        </picture>
        <PixelMoon background={background} moon={forecast.moon} />
      </div>
      <div className={styles.sky}>
        {/* The same 16 sprite regions twinkle in both layouts. Landscape
            uses chart pixels and portrait uses viewport percentages. */}
        {stars.list.map(([x, y, w, h, left, portraitX, portraitY]) => (
          <span key={left} style={{
            '--x': pct(x,1920), '--y': pct(y,1440),
            '--portrait-x': portraitX + '%', '--portrait-y': portraitY + '%',
            '--size': w / 1920
          }}>
            <i style={{
              height: pct(stars.height*15,h),
              backgroundSize: `${pct(stars.width,w)} 100%`,
              backgroundPosition: `${pct(left,stars.width-w)} 0`
            }} />
          </span>
        ))}
      </div>
    </div>
  );
}
