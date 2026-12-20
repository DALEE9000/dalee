"use client"

import { type CSSProperties, useContext, useEffect, useRef, useState } from 'react';
import { StargazerContext } from '@/components/Context';
import Stargazer from '@/components/Stargazer';
import { DivAnimation } from '@/components/BoxAnimations';
import { jersey, raleway } from '@/components/Fonts';
import styles from '@/components/home/Home.module.css';
import { markup } from './shelfMarkup';
import { mount } from './interactive';
import './shelf.css';

let catalog: Promise<unknown> | undefined;

function loadCatalog() {
  return catalog ??= fetch('/shelf/books-v2.json').then(res => {
    if (!res.ok) throw Error('Library unavailable');
    return res.json();
  }).catch(error => {
    catalog = undefined;
    throw error;
  });
}

export default function LibraryClient() {
  const { stargazer } = useContext(StargazerContext);
  const root = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (stargazer || failed) return;
    const el = root.current;
    if (!el) return;
    let active = true;
    let dispose: (() => void) | undefined;
    loadCatalog().then(data => {
      if (!Array.isArray(data) || data.length !== 2) throw Error('Invalid library snapshot');
      if (active) dispose = mount(el, [data[0],data[1]]);
    }).catch(() => { if (active) setFailed(true); });
    return () => {
      active = false;
      dispose?.();
    };
  }, [stargazer,failed]);
  if (stargazer) return <Stargazer />;
  if (failed) return <button onClick={() => setFailed(false)}>Reload library</button>;
  return (
    <>
      <link rel="preload" href="/shelf/books-v2.json" as="fetch" crossOrigin="anonymous" />
      <section id={styles.library} aria-label="David A. Lee’s library">
        <DivAnimation props={`${styles['twinkle-box']} ${styles['about-box1']} library-room`}>
          <div
            id="dal-night"
            ref={root}
            style={{ '--pixel': jersey.style.fontFamily, '--intro': raleway.style.fontFamily } as CSSProperties}
            dangerouslySetInnerHTML={{__html:markup}}
          />
        </DivAnimation>
      </section>
    </>
  );
}
