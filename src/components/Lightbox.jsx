import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLockBody } from '../lib/useLockBody.js';
import { assetUrl } from '../lib/format.js';

export default function Lightbox({ images, index, onIndexChange, onClose }) {
  useLockBody(true);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + images.length) % images.length);
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % images.length);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [images.length, index, onClose, onIndexChange]);

  if (!images?.length) return null;
  const image = images[index];

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Property photograph viewer">
      <div className="lightbox-top">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
        </span>
        <button type="button" className="icon-button icon-button-light" onClick={onClose} aria-label="Close gallery">
          <X size={22} strokeWidth={1.3} />
        </button>
      </div>
      <button
        type="button"
        className="lightbox-nav lightbox-prev"
        onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
        aria-label="Previous photograph"
      >
        <ChevronLeft size={26} strokeWidth={1.2} />
      </button>
      <figure className="lightbox-figure">
        <img src={assetUrl(image.url)} alt={image.alt || 'Property photograph'} />
        <figcaption>{image.alt}</figcaption>
      </figure>
      <button
        type="button"
        className="lightbox-nav lightbox-next"
        onClick={() => onIndexChange((index + 1) % images.length)}
        aria-label="Next photograph"
      >
        <ChevronRight size={26} strokeWidth={1.2} />
      </button>
      <div className="lightbox-thumbs">
        {images.map((item, itemIndex) => (
          <button
            key={item.url}
            type="button"
            className={itemIndex === index ? 'is-active' : ''}
            onClick={() => onIndexChange(itemIndex)}
            aria-label={`View photograph ${itemIndex + 1}`}
          >
            <img src={assetUrl(item.url)} alt="" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
