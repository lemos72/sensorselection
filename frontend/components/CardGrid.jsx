import Link from 'next/link';

// auto-fit with an item-count-based column number, never auto-fill (avoids phantom empty columns).
export default function CardGrid({ items, hrefFor, titleFor = (i) => i.title, textFor = (i) => i.excerpt || i.seo_description }) {
  if (!items?.length) return <p className="cs-p">Nothing published here yet.</p>;
  const cols = Math.min(items.length, 3);
  return (
    <div className="cs-grid" style={{ '--cols': cols }}>
      {items.map((item) => (
        <Link key={item.documentId || hrefFor(item)} href={hrefFor(item)} className="cs-card">
          <h3 className="cs-h">{titleFor(item)}</h3>
          {textFor(item) && <p className="cs-p">{textFor(item)}</p>}
        </Link>
      ))}
    </div>
  );
}
