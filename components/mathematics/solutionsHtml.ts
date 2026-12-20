import fs from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';

// Per-problem HTML built by tools/tex2html/build-all.mjs into
// public/solutions/<book slug>/ and committed, so everything here is plain
// file reads at build time. A book has rendered solutions iff its index.json
// exists.

export type ProblemRef = { slug: string; number: string };
// title is plain text (math as its source TeX) for metadata; titleHtml is the
// pandoc/KaTeX rendering for display
export type ProblemSection = { title: string; titleHtml?: string; problems: ProblemRef[] };
export type ProblemChapter = { title: string; titleHtml?: string; sections: ProblemSection[] };
export type ProblemIndex = { doc: string; chapters: ProblemChapter[] };

const root = path.join(process.cwd(), 'public', 'solutions');

async function read(rel: string): Promise<string | null> {
  try {
    return await fs.readFile(path.join(root, rel), 'utf8');
  } catch {
    return null;
  }
}

export const getProblemIndex = cache(async (bookSlug: string): Promise<ProblemIndex | null> => {
  const text = await read(`${bookSlug}/index.json`);
  if (!text) return null;
  try {
    return JSON.parse(text) as ProblemIndex;
  } catch {
    return null;
  }
});

export async function getProblemHtml(bookSlug: string, problem: string): Promise<string | null> {
  // Repeated problem numbers get a numeric suffix, e.g. 3.8.16-2.
  if (!/^[\w.]+(?:-\d+)?$/.test(problem)) return null;
  const html = await read(bookSlug + '/problems/' + problem + '.html');
  return html?.replaceAll('preload="metadata"', 'preload="none"') ?? null;
}

// Reading order with chapter and section titles, for prev/next and breadcrumbs.
export function flattenProblems(index: ProblemIndex) {
  return index.chapters.flatMap((chapter) =>
    chapter.sections.flatMap((section) =>
      section.problems.map((p) => ({
        ...p,
        chapter: chapter.title,
        section: section.title,
        chapterHtml: chapter.titleHtml ?? chapter.title,
        sectionHtml: section.titleHtml ?? section.title,
      })),
    ),
  );
}

type Pdf = {title: string; file: string; version: string; pages: number};
export type PdfLinkData = {label: string; href: string};

// Only read the manifest at build time. Never send the PDFs with the book page.
// Missing or incomplete sets must fail the build instead of shipping broken links.
export async function getPdfLinks(slug: string): Promise<PdfLinkData[]> {
  const folder = path.join(root, slug, 'pdf');
  const {full, chapters}: {full: Pdf; chapters: Pdf[]} =
    JSON.parse(await fs.readFile(path.join(folder, 'index.json'), 'utf8'));
  if (full.file !== 'full.pdf' || !chapters.length) throw new Error('Incomplete PDF index for ' + slug);
  return Promise.all([full, ...chapters].map(async ({title, file, version, pages}) => {
    if (!/^(?:full|(?:chapter|part)-\d+)\.pdf$/.test(file) || !/^[a-f0-9]{16}$/.test(version)
        || !(pages > 0) || !title || !(await fs.stat(path.join(folder, file))).isFile()) {
      throw new Error('Invalid solution PDF for ' + slug + '/' + file);
    }
    return {label:title, href:`/solutions/${slug}/pdf/${file}?v=${version}`};
  }));
}
