"use client"

import Parallax from './Parallax';
import TitleAnimation from './TitleAnimation';
import SplashButton from '@/components/Buttons';
import styles from './Splash.module.css';

// The entrance is usable on first paint, independently of geolocation,
// weather services, and animated background decoding.
export default function SplashScreen() {
  return (
    <>
      <Parallax />
      <div className={styles['title-animation-div']}>
        <TitleAnimation />
        <SplashButton />
      </div>
    </>
  );
}
