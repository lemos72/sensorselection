import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleImage from '../../../components/ArticleImage';
import BlocksRenderer from '../../../components/BlocksRenderer';
import CardGrid from '../../../components/CardGrid';
import NextStep from '../../../components/NextStep';
import Placeholder from '../../../components/Placeholder';
import { DISCLAIMER } from '../../../lib/site';
import { PLACEHOLDER, getArticleBySlug, getArticles, getGlossaryTerms, getRelatedArticlesByTermOverlap, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;

// Articles written to the SOP end with the italic disclaimer themselves; show the site one only when they don't.
function endsWithDisclaimer(content) {
  const last = Array.isArray(content) ? content[content.length - 1] : null;
  const text = (last?.children || []).map((c) => c.text || '').join('').trim();
  return text === DISCLAIMER;
}

export async function generateStaticParams() {
  return slugParams(await getArticles());
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const a = await getArticleBySlug(slug);
  if (!a) return {};
  return {
    title: a.seo_title || a.title,
    description: a.seo_description || a.excerpt,
    alternates: { canonical: `/articles/${a.slug}/` },
    openGraph: { type: 'article', title: a.seo_title || a.title, description: a.seo_description || a.excerpt },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const [article, all, terms] = await Promise.all([getArticleBySlug(slug), getArticles(), getGlossaryTerms()]);
  if (!article) notFound();
  const related = getRelatedArticlesByTermOverlap(article, all, terms);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    datePublished: article.published_date,
    author: article.author ? { '@type': 'Person', name: article.author.name } : undefined,
  };
  return (
    <article className="cs-container cs-narrow cs-section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {article.category && (
        <p className="cs-eyebrow"><Link href={`/categories/${article.category.slug}/`}>{article.category.Name}</Link></p>
      )}
      <h1 className="cs-h">{article.title}</h1>
      {article.excerpt && <p className="cs-p"><strong>{article.excerpt}</strong></p>}
      <div className="cs-article-cover"><ArticleImage article={article} eager /></div>
      <BlocksRenderer content={article.content} />
      {!endsWithDisclaimer(article.content) && <p className="cs-disclaimer">{DISCLAIMER}</p>}
      <NextStep categorySlug={article.category?.slug} />
      {related.length > 0 && (
        <section className="cs-section">
          <h2 className="cs-h">Related reading</h2>
          <CardGrid items={related} hrefFor={(a) => `/articles/${a.slug}/`} />
        </section>
      )}
    </article>
  );
}
