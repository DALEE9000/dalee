import Image from 'next/image';
import { useContext } from 'react';
import { SplashContext } from '@/components/Context';
import styles from './splash/Splash.module.css';

export default function SplashButton() {
  const {exitSplash} = useContext(SplashContext);
  return (
    <button aria-label="Enter" onClick={exitSplash} className={styles['splash-button']}>
      <Image unoptimized src="/pixelart/enterbutton/button1.png" width={200} height={100}
        fetchPriority="high" alt="Splash Page Button" style={{width:'100%',height:'100%'}}/>
    </button>
  );
}
