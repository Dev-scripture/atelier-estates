import Seo from '../components/Seo.jsx';

export default function Credits() {
  return (
    <>
      <Seo title="Photography credits" description="Photography and image licensing credits for the ATELIER ESTATES demonstration website." />
      <section className="legal-hero">
        <div className="container">
          <p className="eyebrow">Credits</p>
          <h1 className="display">Photography & sources.</h1>
          <p>Demonstration website · 2026</p>
        </div>
      </section>
      <article className="legal-body container">
        <p>
          ATELIER ESTATES is a demonstration project. Property names, descriptions, prices and
          client narratives are illustrative and do not represent real listings or verified reviews.
        </p>
        <h2>Photography</h2>
        <p>
          Architectural and interior photography is sourced from{' '}
          <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a> and used under
          the <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>.
          Images are stored locally and optimised for this demonstration. They are not connected to
          the fictional property descriptions.
        </p>
        <p>
          City imagery for Lagos, Abuja, Cape Town and Monaco is sourced from{' '}
          <a href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">Wikimedia Commons</a>{' '}
          and used under the applicable free licence. Source files include:
        </p>
        <ul>
          <li>Lagos centre from the Continental Hotel, Wikimedia Commons.</li>
          <li>Abuja heritages 30, Wikimedia Commons.</li>
          <li>Camps Bay, Cape Town, Wikimedia Commons.</li>
          <li>Port Hercules, Monaco, Wikimedia Commons.</li>
        </ul>
        <h2>Typography</h2>
        <p>
          Cormorant Garamond by Christian Thalmann and Manrope by Mikhail Sharanda, distributed
          through Fontsource under the SIL Open Font License.
        </p>
        <h2>Map</h2>
        <p>
          Property mapping uses Leaflet and OpenStreetMap contributors. © OpenStreetMap contributors,
          available under the Open Database License.
        </p>
        <h2>Corrections</h2>
        <p>
          If you believe an image has been credited incorrectly, please write to{' '}
          <a href="mailto:studio@atelierestates.com">studio@atelierestates.com</a>.
        </p>
      </article>
    </>
  );
}
