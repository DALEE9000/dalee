"use client"

import Parallax from './Parallax';
import TitleAnimation from './TitleAnimation';
import SplashButton from '@/components/Buttons';
import SceneryToggle from '@/components/SceneryToggle';
import styles from './Splash.module.css';

// The entrance is usable on first paint, independently of geolocation,
// weather services, and animated background decoding.
export default function SplashScreen() {
  return (
    <>
      <Parallax />
      <SceneryToggle splash />
      <div className={styles['title-animation-div']}>
        <TitleAnimation />
        <SplashButton />
      </div>
    </>
  );
}
