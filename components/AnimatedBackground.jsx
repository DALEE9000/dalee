import { useRef } from 'react';
import PixelMoon from './splash/PixelMoon';
import stars from './stars.json';
import styles from './AnimatedBackground.module.css';

const pct = (n, size) => `${100 * n / size}%`;
const frames = 15;
const sheetHeight = stars.height * frames;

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
      <div className={styles.sky} style={{'--frames': frames}}>
        {/* The same 16 sprite regions twinkle in both layouts. Landscape
            uses chart pixels and portrait uses viewport percentages. */}
        {stars.list.map(([x, y, w, h, left, portraitX, portraitY]) => (
          <span key={left} style={{
            '--x': pct(x,1920), '--y': pct(y,1440),
            '--portrait-x': portraitX + '%', '--portrait-y': portraitY + '%',
            '--size': w / 1920,
            backgroundSize: `${pct(stars.width, w)} ${pct(sheetHeight, h)}`,
            backgroundPositionX: pct(left, stars.width - w),
            // Background percentages measure the sheet minus the visible
            // frame. Each step must advance a full row, including padding.
            '--loop-end': pct(sheetHeight, sheetHeight - h)
          }} />
        ))}
      </div>
    </div>
  );
}
