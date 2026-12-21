import Reveal from './Reveal.jsx';
import { assetUrl } from '../lib/format.js';

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  compact = false,
  children,
  align = 'left',
}) {
  return (
    <header className={`page-hero ${compact ? 'page-hero-compact' : ''} page-hero-${align}`}>
      {image ? (
        <div className="page-hero-media">
          <img src={assetUrl(image)} alt="" fetchPriority="high" />
          <span className="page-hero-shade" />
        </div>
      ) : null}
      <div className="page-hero-inner container">
        <div className="page-hero-copy">
          {eyebrow ? <p className="eyebrow is-light">{eyebrow}</p> : null}
          <Reveal as="h1" className="page-hero-title">
            {title}
          </Reveal>
          {description ? (
            <Reveal as="p" className="page-hero-description" delay={0.08}>
              {description}
            </Reveal>
          ) : null}
          {children ? <div className="page-hero-actions">{children}</div> : null}
        </div>
      </div>
    </header>
  );
}
