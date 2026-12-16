import Link from 'next/link';
import NewsletterBox from './NewsletterBox';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <>
      <div className="cs-container cs-footer-news">
        <NewsletterBox source="footer" />
      </div>
      <footer className="cs-footer">
        <div className="cs-container cs-footer-inner">
          <div className="cs-footer-brand">
            <span className="cs-brand-mark">sensor<b>selection</b></span>
            <p>
              Practical selection guides for engineers choosing temperature, current and pressure sensors for data
              center cooling and power, EV and automotive, and industrial systems.
            </p>
          </div>
          <div className="cs-footer-cols">
            <div className="cs-footer-col">
              <h2>Browse</h2>
              <Link href="/articles/">Articles</Link>
              <Link href="/categories/">Categories</Link>
              <Link href="/hubs/">Topic hubs</Link>
              <Link href="/compare/">Compare</Link>
              <Link href="/ask-the-engineer/">Ask the Engineer</Link>
            </div>
            <div className="cs-footer-col">
              <h2>Resources</h2>
              <Link href="/glossary/">Glossary</Link>
              <Link href="/custom-sensors/">Custom sensors</Link>
              <Link href="/subscribe/">Newsletter</Link>
              <Link href="/contact/">Contact</Link>
              <Link href="/privacy/">Privacy</Link>
            </div>
          </div>
        </div>
        <div className="cs-footer-bottom">
          <div className="cs-container">© {year} sensorselection.com. Built for sensor engineers.</div>
        </div>
      </footer>
    </>
  );
}
