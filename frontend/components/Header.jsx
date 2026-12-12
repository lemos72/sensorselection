import Link from 'next/link';
import { NAV, SITE_NAME } from '../lib/site';

export default function Header() {
  return (
    <header className="cs-header">
      <div className="cs-container cs-header-inner">
        <Link href="/" className="cs-logo">{SITE_NAME}</Link>
        <nav aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
          <Link href="/request-info/temperature-sensors/" className="cs-btn cs-btn-small">Request info</Link>
        </nav>
      </div>
    </header>
  );
}
