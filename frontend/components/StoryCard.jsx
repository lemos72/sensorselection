import Link from 'next/link';
import ArticleImage from './ArticleImage';

export default function StoryCard({ article, idSuffix }) {
  return (
    <Link href={`/articles/${article.slug}/`} className="cs-story">
      <ArticleImage article={article} idSuffix={idSuffix} />
      <div className="cs-story-body">
        {article.category && <p className="cs-eyebrow">{article.category.Name}</p>}
        <h3 className="cs-h">{article.title}</h3>
        {article.excerpt && <p className="cs-p">{article.excerpt}</p>}
      </div>
    </Link>
  );
}
