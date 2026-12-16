import Link from 'next/link';
import { NAV } from '../lib/site';

export default function Header() {
  return (
    <header className="cs-header">
      <div className="cs-container cs-header-inner">
        <Link href="/" className="cs-brand" aria-label="Sensor Selection home">
          <span className="cs-brand-mark">sensor<b>selection</b></span>
          <span className="cs-brand-sub">Sensor Knowledge Base</span>
        </Link>
        <nav className="cs-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
        <Link href="/request-info/temperature-sensors/" className="cs-btn cs-btn-small cs-header-cta">Request info</Link>
      </div>
    </header>
  );
}
