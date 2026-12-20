import { useContext } from 'react';
import { jersey } from './Fonts';
import { StargazerContext } from '@/components/Context';

export default function Footer() {
  const { stargazer } = useContext(StargazerContext);

  return (
    <footer hidden={stargazer} style={jersey.style}>
      <p>Created with Next.js, &copy; {new Date().getFullYear()} David A. Lee</p>
      <p>Festina lente</p>
    </footer>
  );
}
