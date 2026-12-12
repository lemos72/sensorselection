import Link from 'next/link';
import NewsletterBox from './NewsletterBox';
import { SITE_NAME } from '../lib/site';

export default function Footer() {
  return (
    <footer className="cs-footer">
      <div className="cs-container">
        <NewsletterBox source="footer" />
        <div className="cs-footer-links">
          <Link href="/contact/">Contact</Link>
          <Link href="/subscribe/">Newsletter</Link>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/glossary/">Glossary</Link>
        </div>
        <p className="cs-small">© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
