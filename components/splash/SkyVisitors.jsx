import styles from './SkyVisitors.module.css';

// Each unit in these two sprites is one pixel. The staggered columns give
// the solar arrays their tilt without rotating or filtering the artwork.
function SolarArray({x, y}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1, 2, 3].map(i => (
        <g key={i} transform={`translate(${4*i} ${-i})`}>
          <path fill="#151934" d="M0 0h5v10H0z"/>
          <path fill="#a8daff" d="M0 0h5v1H0z"/>
          <path fill="#547fcc" d="M0 1h1v7H0zM0 8h5v1H0z"/>
          <path fill="#213c81" d="M1 1h3v7H1z"/>
          <path fill="#448ee3" d="M1 1h3v2H1zM1 4h3v1H1zM1 6h2v1H1z"/>
          <path fill="#90e3ff" d="M1 1h1v1H1zM1 4h1v1H1z"/>
        </g>
      ))}
    </g>
  );
}

function Satellite() {
  return (
    <svg className={styles.satellite} viewBox="0 0 48 26" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#23213f" d="M14 14h7v4h-7zM27 8h7v4h-7z"/>
      <path fill="#f8d689" d="M14 14h7v2h-7zM27 8h7v2h-7z"/>
      <SolarArray x={0} y={16}/>
      <SolarArray x={31} y={3}/>
      {/* Foil insulation, antenna mast and the shaded face of the bus. */}
      <path fill="#151832" d="M18 9h3V8h3V7h5v3h1v6h-2v2h-4v1h-5v-4h-1z"/>
      <path fill="#ef9a40" d="M19 10h3V9h3V8h3v7h-2v2h-3v1h-3v-4h-1z"/>
      <path fill="#ffdc72" d="M19 10h3V9h3V8h3v2h-3v1h-3v1h-3zM21 13h2v3h-2zM24 12h1v2h-1z"/>
      <path fill="#fff5c5" d="M19 10h3v1h-3zM22 9h3v1h-3zM25 8h3v1h-3zM20 12h1v2h-1z"/>
      <path fill="#ac542f" d="M26 11h2v4h-2zM23 15h3v2h-3zM21 16h1v1h-1z"/>
      <path fill="#dce9ff" d="M22 4h1v5h-1zM19 6h1v3h-1zM25 6h2v2h-2z"/>
      <path className={styles.beacon} fill="#ff614e" d="M21 3h3v2h-3z"/>
      {/* Earth-facing dish and feed. */}
      <path fill="#222545" d="M23 17h2v-2h2v-2h5v2h1v2h-2v2h-2v2h-2v1h-3v-2h-1z"/>
      <path fill="#829bc5" d="M24 17h2v-2h2v-1h3v2h-2v2h-2v2h-3z"/>
      <path fill="#f2fbff" d="M24 19h2v-2h2v-2h2v-1h2v2h-2v2h-2v2h-2v1h-2z"/>
      <path fill="#b5d8ff" d="M29 18h1v1h-1zM30 19h1v1h-1zM31 20h1v1h-1z"/>
      <path fill="#ffba54" d="M31 20h2v2h-2z"/>
      <path className={styles.glint} fill="#fffdea" d="M40 0h1v8h-1zM36 3h9v1h-9zM39 2h3v3h-3z"/>
    </svg>
  );
}

function WeatherBalloon() {
  return (
    <svg className={styles.balloon} viewBox="0 0 24 46" shapeRendering="crispEdges">
      {/* The envelope narrows to a tied neck above the flight train. */}
      <path fill="#455785" d="M8 0h8v1h2v1h2v2h2v2h1v3h1v6h-1v2h-1v2h-2v2h-2v1h-2v1h-2v2h-4v-2H8v-1H6v-1H4v-2H2v-2H1v-2H0V9h1V6h1V4h2V2h2V1h2z"/>
      <path fill="#a6bddd" d="M8 1h8v1h2v1h2v2h1v2h1v2h1v5h-1v3h-1v1h-2v2h-2v1h-2v1h-2v2h-2v-2H9v-1H7v-1H5v-2H3v-2H2v-2H1V9h1V7h1V5h2V3h1V2h2z"/>
      <path fill="#dae8f4" d="M8 1h8v1h2v2h2v3h1v6h-1v3h-2v2h-3v1H8v-1H5v-2H3v-2H2V9h1V6h2V4h1V2h2z"/>
      <path fill="#fff3d9" d="M8 1h7v1h2v2h1v2h1v5h-1v2h-2v2h-3v1H6v-1H4v-2H2V8h1V6h2V4h1V2h2z"/>
      <path fill="#fffef0" d="M9 1h5v1h1v2h1v4h-1v2h-2v2H9v1H5v-2H3V8h1V6h1V5h1V3h3z"/>
      <path fill="#fff" d="M7 4h4v1H9v1H7v2H5V6h1V5h1zM5 9h1v2H5z"/>
      <path fill="#8598bf" d="M20 16h1v1h-1zM17 18h2v1h-2zM13 20h3v1h-3zM11 21h3v1h-3zM10 24h4v1h-4z"/>
      <path fill="#e7f4ff" d="M4 16h2v1H4zM7 18h1v1H7zM9 19h1v1H9zM11 20h1v2h-1z"/>
      <g className={styles.tether}>
        <path fill="#394369" d="M11 24h1v6h-1zM7 33h1v2H7zM8 35h1v2H8zM9 37h1v1H9zM10 38h1v2h-1zM16 33h1v2h-1zM15 35h1v2h-1zM14 37h1v1h-1zM13 38h1v2h-1zM12 41h1v5h-1z"/>
        <path fill="#f8f0c7" d="M12 25h1v4h-1zM11 34h1v5h-1z"/>
        {/* High-visibility recovery chute and the instrument package. */}
        <path fill="#633751" d="M6 34v-2h1v-2h2v-1h2v-1h2v1h2v1h2v2h1v2zM9 39h6v5H9z"/>
        <path fill="#fa6838" d="M7 33v-2h2v-1h2v-1h2v1h2v1h2v2zM10 40h4v3h-4z"/>
        <path fill="#ffbf50" d="M8 31h2v1H8zM10 40h4v1h-4zM10 41h1v2h-1z"/>
        <path fill="#fffee3" d="M11 29h2v2h1v2h-4v-2h1zM10 40h2v1h-2z"/>
        <path fill="#413453" d="M12 41h2v1h-2z"/>
      </g>
    </svg>
  );
}

export default function SkyVisitors({phase, east}) {
  if (phase === 'night') {
    return (
      <div className={styles.orbit} data-flight="satellite">
        <a className={styles.mission} href="https://swot.jpl.nasa.gov/"
          target="_blank" rel="noopener noreferrer"
          aria-label="NASA–CNES SWOT mission (opens in a new tab)" title="NASA–CNES SWOT mission">
          <Satellite />
        </a>
      </div>
    );
  }
  if (phase === 'day') {
    return (
      <div className={styles.drift} data-flight="balloon" data-east={east}>
        <WeatherBalloon />
      </div>
    );
  }
  return null;
}
