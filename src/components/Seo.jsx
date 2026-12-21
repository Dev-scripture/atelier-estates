import { useEffect } from 'react';
import { assetUrl } from '../lib/format.js';

function setMeta(attribute, key, content) {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function Seo({ title, description, image, type = 'website', noindex = false }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — ATELIER ESTATES`
      : 'ATELIER ESTATES — Exceptional Properties. Extraordinary Living.';
    document.title = fullTitle;
    const summary =
      description ||
      'An international luxury real estate practice representing exceptional homes, architectural masterpieces and private estates.';
    setMeta('name', 'description', summary);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', summary);
    setMeta('property', 'og:type', type);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', summary);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    setMeta('property', 'og:url', canonicalUrl);
    const absoluteImage = new URL(assetUrl(image || '/images/og-atelier.jpg'), window.location.origin).href;
    setMeta('property', 'og:image', absoluteImage);
    setMeta('name', 'twitter:image', absoluteImage);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, image, type, noindex]);

  return null;
}
