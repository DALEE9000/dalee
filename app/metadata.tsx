import type { Metadata } from 'next';

const siteUrl = 'https://www.davidalee.dev';
const siteName = 'David A. Lee | Climate Researcher and Economist';
const previewAlt = {
  home: "David A. Lee's Personal Webpage in white pixel lettering above a mountain sunset.",
  library: 'Library — a pixel cat beside a telescope above a shelf of books from David’s collection.',
  'nerd-corner': 'Nerd Corner — a geometry diagram, a 3D surface and a line graph against a starry sky.',
  about: 'About Me — David A. Lee in front of the New York City skyline, framed by pixel stars.',
};

type PageInfo = {
  path: string;
  title: string;
  description: string;
  preview?: keyof typeof previewAlt;
};

// Next replaces nested metadata objects when a page overrides them.
// Keep both sets of social tags in sync with the page's own title and URL.
export function pageMetadata({ path, title, description, preview = 'home' }: PageInfo): Metadata {
  const url = siteUrl + path;
  const image = { url: `${siteUrl}/share/${preview}.png`, alt: previewAlt[preview] };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName,
      type: 'website',
      locale: 'en_US',
      images: [{ ...image, type: 'image/png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title, description,
      images: [image],
    },
  };
}

export const seoMetadata: Metadata = {
  ...pageMetadata({
    path: '',
    title: siteName,
    description: 'Researcher in physical oceanography, political economy, and applied statistics. Senior Policy Advisor for Data and Technology Strategy in the New York State Executive Chamber.',
  }),
  icons: {
    apple: { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
  },
};
