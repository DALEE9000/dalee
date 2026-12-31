"use client"

import Link from 'next/link';
import Image from 'next/image';
import clsx from 'clsx';
import { useContext, type CSSProperties } from 'react';
import { DivAnimation } from '@/components/BoxAnimations';
import { StargazerContext } from '@/components/Context';
import Stargazer from '@/components/Stargazer';
import { MathematicsAnimation } from '@/components/TextAnimations';
import { jersey } from '@/components/Fonts';
import { raleway } from '@/components/Fonts';
import { textbooks, categories, type Textbook } from '@/components/mathematics/books';
import homeStyles from '@/components/home/Home.module.css';
import mathStyles from '@/app/nerd-corner/Mathematics.module.css';

function TextbookCard({ book }: { book: Textbook }) {
  const asset = `/nerd-previews/${book.slug}`;
  return (
    <Link prefetch={false} href={`/nerd-corner/${book.slug}`} className={mathStyles['textbook-card']}>
      {book.preview && (
        <div className={mathStyles.preview} aria-hidden="true">
          <Image src={`${asset}.webp`} alt="" fill unoptimized />
          {book.preview === 'animation' && (
            <span className={mathStyles.film}
              style={{ '--frames': `url("${asset}-motion.webp")` } as CSSProperties} />
          )}
        </div>
      )}
      <div className={mathStyles.caption}>
        <div className={mathStyles['textbook-card-title']} style={jersey.style}>{book.title}</div>
        <div className={mathStyles['textbook-card-author']} style={raleway.style}>{book.author}</div>
      </div>
    </Link>
  );
}

export default function MathematicsClient() {
  const context = useContext(StargazerContext);
  const box1 = clsx(homeStyles['twinkle-box'], homeStyles['about-box1']);

  return (
    <>
      <section id={homeStyles.mathematics} className={homeStyles.study}>
          {!context.stargazer && (
            <DivAnimation props={box1}>
              <MathematicsAnimation />

              <p style={{ fontFamily: raleway.style.fontFamily, fontSize: 'clamp(1rem, 1.8vw, 1.5rem)', margin: '1rem 0 0.5rem', color: 'rgba(255,255,255,0.75)' }}>
                Textbook solutions, worked problems, and visualizations.
              </p>

              {categories.map((category) => (
                <div key={category} className={mathStyles.category}>
                  <h2 className={mathStyles['category-header']} style={{ fontFamily: jersey.style.fontFamily }}>
                    {category.replaceAll(' /', '\u00a0/')}
                  </h2>
                  <div className={mathStyles.catalog}>
                    {textbooks.filter(book => book.category === category).map(book => (
                      <TextbookCard key={book.slug} book={book} />
                    ))}
                  </div>
                </div>
              ))}
            </DivAnimation>
          )}
      </section>

      {context.stargazer && <Stargazer />}
    </>
  );
}
