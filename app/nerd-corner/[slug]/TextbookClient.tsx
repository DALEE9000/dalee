"use client"

import clsx from 'clsx';
import Link from 'next/link';
import { useState, useContext } from 'react';
import { DivAnimation, AboutMeParagraph, LightUpText } from '@/components/BoxAnimations';
import { StargazerContext } from '@/components/Context';
import Stargazer from '@/components/Stargazer';
import { jersey } from '@/components/Fonts';
import { raleway } from '@/components/Fonts';
import homeStyles from '@/components/home/Home.module.css';
import mathStyles from '@/app/nerd-corner/Mathematics.module.css';
import type { PdfLinkData } from '@/components/mathematics/solutionsHtml';
import type { Textbook } from '@/components/mathematics/books';
import type { ProblemIndex } from '@/components/mathematics/solutionsHtml';

// PDFs are linked, not embedded: an iframe pulled the whole file on open.
function PdfLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={mathStyles['pdf-link']}
      style={{ fontFamily: jersey.style.fontFamily }}
    >
      <span>{label}</span>
      <span className={mathStyles['pdf-link-tag']} style={{ fontFamily: raleway.style.fontFamily }}>
        PDF
      </span>
    </a>
  );
}

// Problems rendered from the TeX source, one page each, grouped by chapter
// and section. Only shown when the book has a build.
function ProblemIndexList({ bookSlug, index }: { bookSlug: string; index: ProblemIndex }) {
  return (
    <>
      <p className={mathStyles['chapter-label']} style={{ fontFamily: raleway.style.fontFamily }}>
        Problems
      </p>
      {index.chapters.map((chapter, ci) => (
        <Dropdown
          key={ci}
          label={<span dangerouslySetInnerHTML={{ __html: chapter.titleHtml ?? chapter.title }} />}
          defaultOpen={ci === 0}
        >
          {chapter.sections.map((section, si) => (
            <div key={si} className={mathStyles['problem-group']}>
              {section.title && (
                <p
                  className={mathStyles['problem-group-title']}
                  style={{ fontFamily: raleway.style.fontFamily }}
                  dangerouslySetInnerHTML={{ __html: section.titleHtml ?? section.title }}
                />
              )}
              <div className={mathStyles['problem-chips']}>
                {section.problems.map((p) => (
                  <Link
                    key={p.slug} prefetch={false}
                    href={`/nerd-corner/${bookSlug}/${p.slug}`}
                    className={mathStyles['problem-chip']}
                    style={{ fontFamily: jersey.style.fontFamily }}
                  >
                    {p.number}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </Dropdown>
      ))}
    </>
  );
}

function Dropdown(
  { label, defaultOpen = false, children }:
  { label: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode }
) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={mathStyles['chapter-section']}>
      <button
        className={mathStyles['chapter-toggle']}
        style={{ fontFamily: jersey.style.fontFamily }}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span>{label}</span>
        <span
          className={mathStyles['chapter-toggle-arrow']}
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▼
        </span>
      </button>

        {open && (
          <div className={mathStyles["chapter-content"] + " arrive"}>
            {children}
          </div>
        )}
    </div>
  );
}

export default function TextbookClient(
  { book, index, pdfs }: { book: Textbook; index: ProblemIndex | null; pdfs: PdfLinkData[] }
) {
  const context = useContext(StargazerContext);
  const box1 = clsx(homeStyles['twinkle-box'], homeStyles['about-box1']);

  return (
    <>
      <section id={homeStyles['mathematics']}>
          {!context.stargazer && (
            <DivAnimation props={box1}>
              <Link href="/nerd-corner" className={mathStyles['back-link']}>
                <LightUpText style={{ fontFamily: jersey.style.fontFamily }}>
                  ← Nerd Corner
                </LightUpText>
              </Link>

              <h1 className={mathStyles['book-title']} style={{ fontFamily: jersey.style.fontFamily }}>
                {book.title}
              </h1>
              <p className={mathStyles['book-author']} style={{ fontFamily: raleway.style.fontFamily }}>
                {book.author}
              </p>

              {book.description && (
                <AboutMeParagraph props={homeStyles['about-text']}>
                  {book.description}
                </AboutMeParagraph>
              )}

              {index && <ProblemIndexList bookSlug={book.slug} index={index} />}

              {index && (
                <p className={mathStyles['chapter-label']} style={{ fontFamily: raleway.style.fontFamily }}>
                  PDFs
                </p>
              )}

              <div className={mathStyles['pdf-links']}>
                {pdfs.map(pdf => <PdfLink key={pdf.href} {...pdf} />)}
              </div>
            </DivAnimation>
          )}
      </section>

      {context.stargazer && <Stargazer />}
    </>
  );
}
