import Seo from '../components/Seo.jsx';

export default function Terms() {
  return (
    <>
      <Seo title="Terms & conditions" description="Terms and conditions for using the ATELIER ESTATES website and services." />
      <section className="legal-hero">
        <div className="container">
          <p className="eyebrow">Legal</p>
          <h1 className="display">Terms & conditions.</h1>
          <p>Last updated 20 December 2026</p>
        </div>
      </section>
      <article className="legal-body container">
        <p>
          These terms govern your use of the ATELIER ESTATES website. By using the site, creating an
          account or submitting a property, you agree to them.
        </p>
        <h2>Property information</h2>
        <p>
          Property particulars are prepared in good faith and for general guidance. Measurements,
          prices, availability and specifications may change and should be verified before any
          commitment. Images are representative of the residence but may include staging or
          seasonal planting. Nothing on this site constitutes an offer or contract.
        </p>
        <h2>Accounts</h2>
        <p>
          You are responsible for the accuracy of your account information and for keeping your
          password confidential. You must be at least 18 years old to create an account. We may
          suspend an account that is used for fraud, misrepresentation or abusive behaviour.
        </p>
        <h2>Property submissions</h2>
        <p>
          By submitting a property, you confirm that you are authorised to market it and that the
          information and photographs provided are accurate and do not infringe the rights of any
          third party. Submissions are reviewed before publication. We may edit, decline or remove a
          listing at our discretion.
        </p>
        <h2>Enquiries and viewings</h2>
        <p>
          Enquiries and viewing requests are passed to the relevant advisor. A viewing request is
          not confirmed until you receive confirmation from the practice. You are responsible for
          attending safely and at the agreed time.
        </p>
        <h2>Intellectual property</h2>
        <p>
          The ATELIER ESTATES name, design, editorial content and photography are protected by
          copyright and other rights. You may not reproduce or commercially use them without written
          permission.
        </p>
        <h2>Limitation of liability</h2>
        <p>
          To the extent permitted by law, ATELIER ESTATES is not liable for indirect or consequential
          loss arising from use of the site. Nothing in these terms limits liability for fraud or
          for matters that cannot lawfully be excluded.
        </p>
        <h2>Governing law</h2>
        <p>
          These terms are governed by the laws of England and Wales. The courts of England and Wales
          have exclusive jurisdiction over disputes, subject to any mandatory consumer protections.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href="mailto:legal@atelierestates.com">legal@atelierestates.com</a>.
        </p>
      </article>
    </>
  );
}
