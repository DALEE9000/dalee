"use client"

import clsx from 'clsx';
import Link from 'next/link';
import { useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { DivAnimation, LightUpText } from '@/components/BoxAnimations';
import { StargazerContext } from '@/components/Context';
import Stargazer from '@/components/Stargazer';
import { jersey, raleway } from '@/components/Fonts';
import homeStyles from '@/components/home/Home.module.css';
import mathStyles from '@/app/nerd-corner/Mathematics.module.css';
import type { Textbook } from '@/components/mathematics/books';
import type { ProblemRef } from '@/components/mathematics/solutionsHtml';

type Located = ProblemRef & {
  chapter: string; section: string; chapterHtml: string; sectionHtml: string;
};

const sizeKey = 'nerd-corner-math-size';
const sizes = [85, 90, 100, 110, 120, 130];

function MathSize({ size, onChange }: { size: number; onChange: (size: number) => void }) {
  const index = sizes.indexOf(size);
  function select(value: number) {
    onChange(value);
    try { localStorage.setItem(sizeKey, String(value)); } catch { /* Private browsing */ }
  }

  return (
    <div className={mathStyles['math-size']} role="group" aria-label="Equation size">
      <button type="button" aria-label="Smaller equations" disabled={index === 0}
        onClick={() => select(sizes[index - 1])}>A−</button>
      <button type="button" aria-label={`Reset equation size, currently ${size}%`}
        onClick={() => select(100)}><span aria-live="polite">{size}%</span></button>
      <button type="button" aria-label="Larger equations" disabled={index === sizes.length - 1}
        onClick={() => select(sizes[index + 1])}>A+</button>
    </div>
  );
}

// Fit modest overruns once per column width. Keep very wide matrices scrollable
// and let the reader's zoom multiply the fitted size without fighting it.
function fitDisplays(article: HTMLElement) {
  const displays = Array.from(article.querySelectorAll<HTMLElement>('.katex-display'));
  article.style.setProperty('--math-scale', '1');
  for (const el of displays) el.style.removeProperty('--fit');
  const factors = displays.map(el => el.scrollWidth > el.clientWidth + 1
    ? Math.max(.87, (el.clientWidth - 3) / el.scrollWidth)
    : 1);
  displays.forEach((el, i) => {
    if (factors[i] < 1) el.style.setProperty('--fit', String(factors[i]));
  });
  article.style.removeProperty('--math-scale');
}

export default function ProblemClient(
  { book, problem, html, prev, next }:
  { book: Textbook; problem: Located; html: string; prev: ProblemRef | null; next: ProblemRef | null }
) {
  const context = useContext(StargazerContext);
  const [size, setSize] = useState(100);
  // Replacing the typeset HTML on each tap would discard the fitted widths
  // and reset scroll positions in long derivations.
  const markup = useMemo(() => ({ __html: html }), [html]);
  const article = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = article.current;
    if (!el) return;
    const mobile = window.matchMedia('(max-width: 800px)');
    let lastWidth = 0;
    let disposed = false;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width !== lastWidth && mobile.matches) fitDisplays(el);
      lastWidth = width;
    });
    document.fonts.ready.then(() => {
      if (disposed) return;
      try {
        const saved = Number(localStorage.getItem(sizeKey));
        if (sizes.includes(saved)) setSize(saved);
      } catch { /* Sizing still works when storage is unavailable. */ }
      observer.observe(el);
    });
    return () => { disposed = true; observer.disconnect(); };
  }, [markup, context.stargazer]);
  const box1 = clsx(homeStyles['twinkle-box'], homeStyles['about-box1'], mathStyles['problem-box']);
  const base = `/nerd-corner/${book.slug}`;

  const nav = (
    <nav className={mathStyles['problem-nav']} style={{ fontFamily: jersey.style.fontFamily }}>
      {prev ? <Link href={`${base}/${prev.slug}`}>← {prev.number}</Link> : <span />}
      <Link href={base}>all problems</Link>
      {next ? <Link href={`${base}/${next.slug}`}>{next.number} →</Link> : <span />}
    </nav>
  );

  return (
    <>
      <section id={homeStyles['mathematics']}>
          {!context.stargazer && (
            <DivAnimation props={box1}>
              <Link href={base} className={mathStyles['back-link']}>
                <LightUpText style={{ fontFamily: jersey.style.fontFamily }}>
                  {`← ${book.title}`}
                </LightUpText>
              </Link>

              <div className={mathStyles['problem-heading']} style={{ fontFamily: jersey.style.fontFamily }}>
                <h1 className={mathStyles['book-title']}>Problem {problem.number}</h1>
                <MathSize size={size} onChange={setSize} />
              </div>
              <p
                className={mathStyles['book-author']}
                style={{ fontFamily: raleway.style.fontFamily }}
                dangerouslySetInnerHTML={{
                  __html: [problem.chapterHtml, problem.sectionHtml].filter(Boolean).join(' · '),
                }}
              />

              <article ref={article} className="solutions"
                style={{ '--reader-scale': size / 100 } as CSSProperties}
                dangerouslySetInnerHTML={markup} />

              {nav}
            </DivAnimation>
          )}
      </section>

      {context.stargazer && <Stargazer />}
    </>
  );
}
