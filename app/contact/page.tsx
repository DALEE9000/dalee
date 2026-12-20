import type { Metadata } from 'next';
import ContactClient from './ContactClient';

const title = 'Contact Me | David A. Lee';
const description = 'Contact David A. Lee about climate science, political economy, and applied statistics.';
const url = 'https://www.davidalee.dev/contact';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
};

export default function Contact() {
  return <ContactClient />;
}
