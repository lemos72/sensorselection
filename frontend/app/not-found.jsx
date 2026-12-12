import Link from 'next/link';
export const metadata = { title: 'Page not found', robots: { index: false } };
export default function NotFound() {
  return (
    <div className="cs-container cs-section">
      <h1 className="cs-h">Page not found</h1>
      <p className="cs-p"><Link href="/">Back to the home page</Link></p>
    </div>
  );
}
