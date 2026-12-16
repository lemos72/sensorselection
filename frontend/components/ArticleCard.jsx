import Link from 'next/link';
import { mediaUrlAt } from '../lib/strapi';

function fmtDate(d) {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}

// Home page Latest Articles row: optional thumbnail, category, title, excerpt, date.
export default function ArticleCard({ article }) {
  const src = mediaUrlAt(article.cover_image, 'small');
  const date = fmtDate(article.published_date || article.publishedAt);
  return (
    <Link href={`/articles/${article.slug}/`} className="cs-hp-row">
      {src && (
        <span className="cs-hp-row-media">
          <img src={src} alt={article.cover_image?.alternativeText || article.title} loading="lazy" decoding="async" />
        </span>
      )}
      <span className="cs-hp-row-body">
        <span className="cs-eyebrow">{article.category?.Name || 'Guide'}</span>
        <h3>{article.title}</h3>
        {article.excerpt && <p>{article.excerpt}</p>}
        <span className="cs-hp-row-foot">
          {date && <span>{date}</span>}
          <span>Read →</span>
        </span>
      </span>
    </Link>
  );
}
