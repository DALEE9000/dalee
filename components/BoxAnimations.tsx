import { raleway } from './Fonts';
import homeStyles from './home/Home.module.css';

type Block = {children: React.ReactNode; props: string};

export function LightUpText({children, props, style}: {
  children: React.ReactNode; props?: string; style?: React.CSSProperties
}) {
  return <span className={`lit-link ${props || ''}`} style={style}>{children}</span>;
}

export function DivAnimation({children, props}: Block) {
  return (
    <div className={`${props} arrive`}>
      <span className={homeStyles['twinkle-ring']} aria-hidden="true" />
      {children}
    </div>
  );
}

export function AboutMeParagraph({children, props}: Block) {
  return <p className={props} style={raleway.style}>{children}</p>;
}

export function AboutMeList({children, props}: Block) {
  return <ul className={props} style={raleway.style}>{children}</ul>;
}

export function BookBounce({children}: Pick<Block,'children'>) {
  return <div className="arrive">{children}</div>;
}
