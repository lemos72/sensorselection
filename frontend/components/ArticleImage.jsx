import { mediaUrl } from '../lib/strapi';

// The article's own uploaded cover photo. Without one, nothing is drawn (the card shows text only).
export default function ArticleImage({ article, eager = false }) {
  const src = mediaUrl(article.cover_image);
  if (!src) return null;
  return (
    <div className="cs-media">
      <img src={src} alt={article.cover_image?.alternativeText || article.title} loading={eager ? 'eager' : 'lazy'} />
    </div>
  );
}
