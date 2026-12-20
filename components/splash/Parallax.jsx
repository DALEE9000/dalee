"use client"

import { useEffect, useState } from 'react';
import { useWeather } from '@/components/Weather';
import PixelMoon from './PixelMoon';
import styles from './Splash.module.css';
import { solarPhase, weatherKind } from './solar.mjs';

function Layer({name, z}) {
  return (
    <picture className={styles.weather} style={{zIndex:z}} data-layer={name}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/scenes/${name}-still.webp`} />
      <img alt="" src={`/scenes/${name}.webp`} decoding="async" />
    </picture>
  );
}

const asset = name => ({backgroundImage:`url(/scenes/${name}.webp)`});
const skies = ['clear','cloudy','overcast','rain','storm'];
const previewTimes = {night:0,dawn:6,day:12,dusk:18};
const sampleDay = {sunrise:'06:00 AM', sunset:'06:00 PM'};

function Landscape({palette, opacity}) {
  if (opacity <= 0) return null;
  const mountains = {night:'night-mountains-night',sunset:'sunset-mountains',clouds:'landscape-mountains'};
  return <div className={styles.landscape} style={{opacity}}>
    {[1,2,3].map((n,i) => <div key={n} className={styles['parallax-layer']} data-plane="cloud"
      style={{...asset(palette+'-cloud'+n), animationDuration:[60,45,75][i]+'s'}}/>)}
    <div className={styles['parallax-layer']} data-plane="mountains"
      style={{...asset(mountains[palette]),animationDuration:'120s'}}/>
  </div>;
}

export default function Parallax() {
  const {sky, hour, astro, weather, moon} = useWeather({refreshConditions:true});
  const [clock, setClock] = useState(720);
  const [review, setReview] = useState(null);
  useEffect(() => {
    let timer;
    function update() {
      const now = new Date();
      clearTimeout(timer);
      setClock(now.getHours()*60 + now.getMinutes());
      timer = setTimeout(update, 60000 - now.getSeconds()*1000 - now.getMilliseconds() + 20);
    }
    const frame = requestAnimationFrame(update);
    document.addEventListener('visibilitychange',update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',update);
    };
  }, []);
  // The private local preview can scrub the actual sky without remounting
  // the page, restarting the typewriter or calling the weather service.
  useEffect(() => {
    if (hour == null || !['127.0.0.1','localhost'].includes(location.hostname)) return;
    function preview(event) {
      const data = event.data;
      if (event.source !== window.parent || !['http://127.0.0.1:3001','http://localhost:3001',location.origin].includes(event.origin)) return;
      if (data?.type === 'splash-hour' && skies.includes(data.sky) && Number.isFinite(data.hour) && data.hour >= 0 && data.hour < 24)
        setReview({hour:data.hour, sky:data.sky});
    }
    window.addEventListener('message', preview);
    return () => window.removeEventListener('message', preview);
  }, [hour]);

  const [time,kind='clear'] = /^(dawn|dusk|day|night)(-|$)/.test(sky) ? sky.split('-') : ['day',sky];
  const demo = skies.includes(kind) || hour != null;
  const now = demo ? (review?.hour ?? hour ?? previewTimes[time])*60 : clock;
  const scene = solarPhase(now, demo ? sampleDay : astro);
  const {phase,east,glow,daylight,moonLight,sunlight,warmth,nightDepth} = scene;
  const condition = review?.sky || (skies.includes(kind) ? kind : weatherKind(weather));
  const rain = condition==='rain' || condition==='storm';
  const heavy = condition==='overcast' || condition==='storm';
  const clear = condition==='clear';
  const state = clear ? 'clear' : heavy ? 'overcast' : 'cloudy';
  const twilight = east ? 'dawn' : 'dusk';
  const moonOpacity = moonLight * (clear ? 1 : heavy ? .21 : .66);
  // Keep both lines of the original composition clear. Move just the
  // lettering when a disc crosses the title band, leaving Enter fixed.
  const discY = clear && sunlight > 0 ? scene.sunY : moonOpacity > .1 ? scene.moonY : 100;
  const heading = discY < 16 ? 'middle' : discY < 30 ? 'low' : discY < 46 ? 'high' : 'normal';
  const skyStyle = {
    '--sun-x': scene.sunX+'%', '--sun-y': scene.sunY+'%', '--sun-size':scene.sunSize+'dvh',
    '--moon-x': scene.moonX+'%', '--moon-y': scene.moonY+'%',
    '--night-x':scene.nightX+'%', '--depth':nightDepth,
    '--warmth':warmth, '--warm-color':east ? '255 188 137' : '255 138 110',
    '--cloud-opacity':clear ? .84+.16*daylight : heavy ? .42 : .61,
    '--haze':clear ? .94 : heavy ? .35 : .57
  };
  return (
    <div className={styles['parallax-container']} aria-hidden="true" data-sky={state}
      data-weather={condition} data-heading={heading} data-time={phase} data-minute={now} style={skyStyle}>
      {glow < 1 && <>
        <Layer name="night" z={0}/>
        <div className={styles.afterglow}/>
        {!clear && <div className={styles['cloud-bank']} style={{...asset(state),opacity:heavy ? .53 : .28}}/>}
        <div className={styles.midnight}/>
      </>}
      {glow > 0 && daylight < 1 && <div className={styles['cloud-bank']}
        style={{...asset(twilight+'-'+state),opacity:glow}}/>}
      {daylight > 0 && <div className={clear ? styles.day : styles['cloud-bank']}
        style={{...(clear ? {} : asset(state)),opacity:daylight}}/>}
      {moon && moonOpacity > 0 && <div className={styles.lunar} style={{opacity:moonOpacity}}>
        <div className={styles.moonlight} style={{opacity:moon.fraction}}/>
        <PixelMoon moon={moon} className={styles.moon}/>
      </div>}
      {glow > 0 && <div className={styles.skylight} style={{opacity:glow}}/>}
      {clear && sunlight > 0 && <div className={styles.sun} style={{opacity:sunlight}}/>}
      {clear && glow > 0 && daylight < 1 && <div className={styles['cloud-bank']}
        style={{...asset(twilight+'-ridges'),opacity:glow*(1-daylight)}}/>}
      <Landscape palette="night" opacity={clear ? 1-glow : 1}/>
      {clear && <>
        <Landscape palette="sunset" opacity={glow*(1-daylight)}/>
        <Landscape palette="clouds" opacity={daylight}/>
      </>}
      {!clear && <div className={styles.mist}/>}
      {rain && <Layer name={heavy?'storm':'rain'} z={4}/>}
    </div>
  );
}
