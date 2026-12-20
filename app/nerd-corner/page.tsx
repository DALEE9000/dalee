import { pageMetadata } from '@/app/metadata';
import MathematicsClient from './MathematicsClient';

export const metadata = pageMetadata({
  path: '/nerd-corner',
  preview: 'nerd-corner',
  title: 'Nerd Corner | David A. Lee',
  description: 'Textbook solutions, worked problems, and visualizations.',
});

export default function Mathematics() {
  return <MathematicsClient />;
}
