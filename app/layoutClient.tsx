"use client"

import { useContext } from 'react';
import { usePathname } from 'next/navigation';
import SplashScreen from '@/components/splash/SplashScreen';
import AnimatedBackground from '@/components/AnimatedBackground';
import Scenery from '@/components/Scenery';
import SceneryToggle from '@/components/SceneryToggle';
import { useWeather } from '@/components/Weather';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SplashContext, SplashProvider, StargazerProvider } from '@/components/Context';

export default function LayoutClient({children}: {children: React.ReactNode}) {
  return (
    <SplashProvider>
      <StargazerProvider>
        <Content>{children}</Content>
      </StargazerProvider>
    </SplashProvider>
  );
}

function Background({path}: {path: string}) {
  const forecast = useWeather();
  const scene = path === '/about' ? 'city'
    : path === '/research' ? 'coast'
    : path === '/nerd-corner' ? 'study'
    : null;
  return (
    <>
      <div className="night-viewport"><AnimatedBackground forecast={forecast} /></div>
      <Scenery scene={scene} forecast={forecast} />
    </>
  );
}

function Content({children}: {children: React.ReactNode}) {
  const {onSplash,isExiting} = useContext(SplashContext);
  const path = usePathname();
  if (onSplash && path === '/') {
    return <div className="splash-exit-wrapper" data-exiting={isExiting}><SplashScreen /></div>;
  }
  return (
    <div className="page-shell">
      <Background path={path} />
      <SceneryToggle key={path} />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
