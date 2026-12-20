"use client"

import { useContext } from 'react';
import { usePathname } from 'next/navigation';
import SplashScreen from '@/components/splash/SplashScreen';
import AnimatedBackground from '@/components/AnimatedBackground';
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

function Content({children}: {children: React.ReactNode}) {
  const {onSplash,isExiting} = useContext(SplashContext);
  const path = usePathname();
  if (onSplash && path === '/') {
    return <div className="splash-exit-wrapper" data-exiting={isExiting}><SplashScreen /></div>;
  }
  return (
    <div className="page-shell">
      <div className="night-viewport"><AnimatedBackground /></div>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
