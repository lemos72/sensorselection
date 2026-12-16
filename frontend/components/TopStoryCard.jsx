import Link from 'next/link';
import { mediaUrlAt } from '../lib/strapi';

// Home page Top Stories: the first (lead) story is large, the others are thumbnail rows beside it.
export default function TopStoryCard({ article, lead = false }) {
  const src = mediaUrlAt(article.cover_image, lead ? 'large' : 'small');
  return (
    <Link href={`/articles/${article.slug}/`} className={`cs-hp-story${lead ? ' is-lead' : ''}`}>
      {src && (
        <span className="cs-hp-story-media">
          <img src={src} alt={article.cover_image?.alternativeText || article.title} loading={lead ? 'eager' : 'lazy'} decoding="async" />
        </span>
      )}
      <span className="cs-hp-story-body">
        {article.category && <span className="cs-eyebrow">{article.category.Name}</span>}
        <h3>{article.title}</h3>
        {article.excerpt && <p>{article.excerpt}</p>}
      </span>
    </Link>
  );
}
