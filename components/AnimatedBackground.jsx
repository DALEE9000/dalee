import { useRef } from 'react';
import PixelMoon from './splash/PixelMoon';
import stars from './stars.json';

// The first frame is the unchanged sky. Only the 16 small, twinkling
// regions need to animate. Their lossless frames share a 6 KB sprite sheet.
const pct = (n, size) => `${100 * n / size}%`;

export default function AnimatedBackground({ forecast }) {
  const background = useRef(null);
  return (
    <div className="night-scene" aria-hidden="true">
      <picture>
        <source media="(max-width: 768px)" srcSet="/scenes/stars-small-still.webp" />
        <img ref={background} src="/scenes/stars-still.webp" alt="" width="1920" height="1440" decoding="async" fetchPriority="high" />
      </picture>
      <PixelMoon background={background} moon={forecast.moon} />
      {stars.list.map(([x,y,w,h,left]) => (
        <span key={left} style={{
          left: pct(x,1920), top: pct(y,1440), width: pct(w,1920), height: pct(h,1440)
        }}>
          <i style={{
            height: pct(stars.height*15,h),
            backgroundSize: `${pct(stars.width,w)} 100%`,
            backgroundPosition: `${pct(left,stars.width-w)} 0`
          }} />
        </span>
      ))}
    </div>
  );
}
