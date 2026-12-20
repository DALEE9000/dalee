import { pageMetadata } from '@/app/metadata';
import WritingClient from './WritingClient';

export const metadata = pageMetadata({
  path: '/writing',
  title: 'Writing | David A. Lee',
  description: 'David A. Lee writes Alphabet Agency, a Substack newsletter covering climate science, political economy, and public policy.',
});

export default function Writing() {
  return <WritingClient />;
}
