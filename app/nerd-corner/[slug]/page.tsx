import type { Metadata } from 'next';
import { pageMetadata } from '@/app/metadata';
import { notFound } from 'next/navigation';
import { textbooks, getTextbook } from '@/components/mathematics/books';
import { getProblemIndex, getPdfLinks } from '@/components/mathematics/solutionsHtml';
import TextbookClient from './TextbookClient';
// chapter and section titles can contain rendered math
import 'katex/dist/katex.min.css';

export function generateStaticParams() {
  return textbooks.map((book) => ({ slug: book.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const book = getTextbook(slug);
  if (!book) return {};
  return pageMetadata({
    path: `/nerd-corner/${slug}`,
    preview: 'nerd-corner',
    title: `${book.title} | Nerd Corner | David A. Lee`,
    description: book.coverDescription,
  });
}

export default async function TextbookPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const book = getTextbook(slug);
  if (!book) notFound();
  const [index, pdfs] = await Promise.all([getProblemIndex(slug), getPdfLinks(slug)]);
  return <TextbookClient book={book} index={index} pdfs={pdfs} />;
}
