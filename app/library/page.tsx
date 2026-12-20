import { pageMetadata } from '@/app/metadata';
import LibraryClient from './LibraryClient';

export const metadata = pageMetadata({
  path: '/library',
  preview: 'library',
  title: 'Library | David A. Lee',
  description: 'Books David A. Lee is reading, plus curated reading lists from think tanks and government organizations covering public policy, national security, and technology.',
});

export default function Library() {
  return <LibraryClient />;
}
