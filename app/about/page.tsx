import type { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
  title: 'About | David A. Lee',
  description: 'Independent researcher in physical oceanography, political economy, and applied statistics. Senior Policy Advisor for Data and Technology Strategy in the New York State Executive Chamber.',
  alternates: {
    canonical: 'https://www.davidalee.dev/about',
  },
  openGraph: {
    title: 'About | David A. Lee',
    description: 'Independent researcher in physical oceanography, political economy, and applied statistics. Senior Policy Advisor for Data and Technology Strategy in the New York State Executive Chamber.',
    url: 'https://www.davidalee.dev/about',
  },
};

export default function About() {
  return <AboutClient />;
}
