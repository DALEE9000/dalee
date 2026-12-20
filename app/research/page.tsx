import { pageMetadata } from '@/app/metadata';
import ResearchClient from './ResearchClient';

export const metadata = pageMetadata({
  path: '/research',
  title: 'Research | David A. Lee',
  description: 'Research Staff Assistant in the Ocean Transport Group at Columbia University\'s Lamont-Doherty Earth Observatory. Benchmarking MITgcm LLC4320 ocean model data against NASA SWOT and NOAA HF observations.',
});

export default function Research() {
  return <ResearchClient />;
}
