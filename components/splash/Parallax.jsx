"use client"

import { useEffect, useState } from 'react';
import { getWeather } from '@/components/Weather';
import styles from "./Splash.module.css";

import { solarPhase } from './solar.mjs';

function Layer({name, z}) {
  return (
    <picture className={styles.weather} style={{zIndex:z}}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/scenes/${name}-still.webp`} />
      <img alt="" src={`/scenes/${name}.webp`} decoding="async" />
    </picture>
  );
}

// Localhost and explicitly opted-in review builds show the same renderer as live weather, without
// altering the weather cache, the API response, or the normal root URL.
const skies = {clear: [20,0], cloudy: [65,0], overcast: [93,0], rain: [73,2], storm: [98,9]};
const asset = name => ({backgroundImage:`url(/scenes/${name}.webp)`});
export default function Parallax() {
  const [{phase, light, weather}, setScene] = useState({phase:'day',light:1});
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_REVIEW_SKIES === '1' || ['127.0.0.1','localhost','[::1]'].includes(location.hostname)) {
      const key = new URLSearchParams(location.search).get('sky');
      if (key) {
        const [phase, state='clear'] = /^(dawn|dusk|night)(-|$)/.test(key) ? key.split('-') : ['day',key];
        if (Object.hasOwn(skies,state)) {
          const [cloud, precip_mm] = skies[state];
          const frame = requestAnimationFrame(() => setScene({phase, light:.5, weather:{cloud,precip_mm}}));
          return () => cancelAnimationFrame(frame);
        }
      }
    }
    let mounted = true, forecast;
    function update() {
      const now = new Date();
      const minutes = now.getHours()*60 + now.getMinutes();
      const solar = solarPhase(minutes, forecast?.astronomy?.astronomy?.astro);
      setScene({...solar, weather:forecast?.current?.current});
    }
    const frame = requestAnimationFrame(update);
    getWeather().then(data => { if (mounted && data) {forecast=data; update();} });
    const timer = setInterval(update, 60000);
    return () => { mounted=false; cancelAnimationFrame(frame); clearInterval(timer); };
  }, []);
  const night = phase==='night', day = phase==='day', twilight = !night && !day;
  const rain = weather?.precip_mm ?? 0;
  const cloud = night ? 0 : weather?.cloud ?? 0;
  const heavy = rain >= 8 || cloud >= 80;
  const gloomy = rain > 0 || cloud > 50;
  const state = gloomy ? (heavy ? 'overcast' : 'cloudy') : 'clear';
  const shade = night || gloomy;
  const layers = ['cloud1','cloud2','cloud3'].map(n => (shade?'night-':twilight?'sunset-':'clouds-')+n);
  layers.push(shade ? 'night-mountains-night' : twilight ? 'sunset-mountains':'landscape-mountains');
  return (
    <div className={styles['parallax-container']} aria-hidden="true" data-sky={state} data-time={phase}>
      {night && <Layer name="night" z={0}/>}
      {night && (gloomy
        ? <div className={styles['static-layer']} style={asset('night-moon')}/>
        : <div className={styles.moon}/>)}
      {day && !gloomy && <div className={styles.sun}/>}
      {day && gloomy && <div className={styles['cloud-bank']} style={asset(state)}/>}
      {twilight && <>
        <div className={styles['cloud-bank']} style={asset(phase+'-'+state)}/>
        {!gloomy && <>
          <div className={styles.sun} style={{top:(67-light*12)+'%'}}/>
          <div className={styles['cloud-bank']} style={{...asset(phase+'-ridges'),backgroundColor:'transparent'}}/>
        </>}
      </>}
      {layers.map((name,i) => (
        <div key={name} className={styles['parallax-layer']} data-plane={i===3?'mountains':'cloud'}
          style={{...asset(name),animationDuration:[60,45,75,120][i]+'s'}}/>
      ))}
      {gloomy && <div className={styles.mist}/>}
      {twilight && <div className={styles.twilight} style={{opacity:(1-light)*.32}}/>}
      {rain>0 && <Layer name={rain>=8?'storm':'rain'} z={4}/>}
    </div>
  );
}
