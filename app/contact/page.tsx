import { pageMetadata } from '@/app/metadata';
import ContactClient from './ContactClient';

export const metadata = pageMetadata({
  path: '/contact',
  title: 'Contact Me | David A. Lee',
  description: 'Contact David A. Lee about climate science, political economy, and applied statistics.',
});

export default function Contact() {
  return <ContactClient />;
}
