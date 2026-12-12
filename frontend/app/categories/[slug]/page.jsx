import { notFound } from 'next/navigation';
import CardGrid from '../../../components/CardGrid';
import Placeholder from '../../../components/Placeholder';
import RfiForm from '../../../components/RfiForm';
import { PLACEHOLDER, getArticles, getCategories, getCategoryBySlug, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;
export async function generateStaticParams() {
  return slugParams(await getCategories());
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const c = await getCategoryBySlug(slug);
  return c ? { title: c.seo_title || c.Name, description: c.description, alternates: { canonical: `/categories/${c.slug}/` } } : {};
}
export default async function CategoryPage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const [c, articles] = await Promise.all([getCategoryBySlug(slug), getArticles()]);
  if (!c) notFound();
  const mine = articles.filter((a) => a.category?.slug === c.slug);
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Sensor category</p>
      <h1 className="cs-h">{c.Name}</h1>
      {c.description && <p className="cs-p">{c.description}</p>}
      <section className="cs-section">
        <h2 className="cs-h">Guides</h2>
        <CardGrid items={mine} hrefFor={(a) => `/articles/${a.slug}/`} />
      </section>
      <section className="cs-section cs-narrow">
        <h2 className="cs-h">Request {c.Name.toLowerCase()}</h2>
        <RfiForm categorySlug={c.slug} />
      </section>
    </div>
  );
}
