import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from './Reveal.jsx';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  linkLabel = 'View all',
  light = false,
  align = 'left',
  className = '',
}) {
  return (
    <div className={`section-heading section-heading-${align} ${light ? 'is-light' : ''} ${className}`}>
      {eyebrow ? (
        <Reveal as="p" className="eyebrow" delay={0.02}>
          {eyebrow}
        </Reveal>
      ) : null}
      <div className="section-heading-row">
        <Reveal as="h2" className="display" delay={0.06}>
          {title}
        </Reveal>
        {link ? (
          <Reveal className="section-heading-link" delay={0.1}>
            <Link to={link} className="text-link">
              {linkLabel} <ArrowRight size={14} strokeWidth={1.4} />
            </Link>
          </Reveal>
        ) : null}
      </div>
      {description ? (
        <Reveal as="p" className="section-heading-copy" delay={0.12}>
          {description}
        </Reveal>
      ) : null}
    </div>
  );
}
