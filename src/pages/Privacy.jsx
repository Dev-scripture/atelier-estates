import Seo from '../components/Seo.jsx';

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy policy" description="How ATELIER ESTATES collects, uses and protects personal information." />
      <section className="legal-hero">
        <div className="container">
          <p className="eyebrow">Legal</p>
          <h1 className="display">Privacy policy.</h1>
          <p>Last updated 20 December 2026</p>
        </div>
      </section>
      <article className="legal-body container">
        <p>
          ATELIER ESTATES respects the privacy of every person who visits this website, enquires
          about a property or entrusts us with a listing. This policy explains what we collect and
          how it is used.
        </p>
        <h2>Information we collect</h2>
        <p>
          We collect the information you choose to provide: your name, email address, telephone
          number, account details and the content of enquiries or property submissions. When you
          use the site, we also receive limited technical information such as your browser type and
          the pages you visit.
        </p>
        <h2>How we use it</h2>
        <ul>
          <li>To respond to enquiries and arrange viewings.</li>
          <li>To create and manage your account, saved properties and correspondence.</li>
          <li>To review property submissions and administer the listing collection.</li>
          <li>To send the ATELIER letter, where you have asked to receive it.</li>
          <li>To protect the security and integrity of the service.</li>
        </ul>
        <h2>Cookies and sessions</h2>
        <p>
          We use a single secure, HTTP-only session cookie to keep you signed in. It contains no
          advertising identifiers and is not used to track you across other websites. The property
          map loads tiles from OpenStreetMap, which may receive your IP address when tiles are
          requested.
        </p>
        <h2>Sharing</h2>
        <p>
          We share enquiry details only with the advisor responsible for the relevant property or
          market. We do not sell personal information. We may use service providers for hosting,
          image storage, mapping or transactional email, and require them to protect the data they
          process.
        </p>
        <h2>Retention and your rights</h2>
        <p>
          We keep account and enquiry records only as long as needed for the relationship and for
          legitimate record-keeping. You may request access, correction or deletion of your personal
          information by writing to <a href="mailto:privacy@atelierestates.com">privacy@atelierestates.com</a>.
        </p>
        <h2>Security</h2>
        <p>
          Passwords are hashed with bcrypt. Sessions are signed and stored in HTTP-only cookies.
          Administrative areas are protected by role-based access control. No system is entirely
          secure, but we take these responsibilities seriously.
        </p>
        <h2>Contact</h2>
        <p>
          ATELIER ESTATES, 12 Eaton Mews North, Belgravia, London SW1X.
          <br />
          <a href="mailto:privacy@atelierestates.com">privacy@atelierestates.com</a>
        </p>
      </article>
    </>
  );
}
