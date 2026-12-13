import { CategoryArt } from './SensorArt';
import { mediaUrl } from '../lib/strapi';

// Cover image from Strapi when set; otherwise the built-in illustration for the article's category.
export default function ArticleImage({ article, eager = false, idSuffix = '' }) {
  const src = mediaUrl(article.cover_image);
  return (
    <div className="cs-media">
      {src ? (
        <img src={src} alt={article.cover_image?.alternativeText || ''} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <CategoryArt slug={article.category?.slug} id={`art-${article.slug}${idSuffix}`} />
      )}
    </div>
  );
}
