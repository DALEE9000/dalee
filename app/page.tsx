import type { Metadata } from 'next';
import HomeClient from './HomeClient';

export const metadata: Metadata = {
  title: 'David A. Lee | Climate Researcher and Economist',
  description: 'Researcher in physical oceanography, political economy, and applied statistics. Senior Policy Advisor for Data and Technology Strategy in the New York State Executive Chamber.',
  alternates: {
    canonical: 'https://www.davidalee.dev',
  },
  openGraph: {
    title: 'David A. Lee | Climate Researcher and Economist',
    description: 'Researcher in physical oceanography, political economy, and applied statistics. Senior Policy Advisor for Data and Technology Strategy in the New York State Executive Chamber.',
    url: 'https://www.davidalee.dev',
  },
};

export default function Home() {
  return <HomeClient />;
}
