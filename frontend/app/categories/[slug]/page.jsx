import { notFound } from 'next/navigation';
import CardGrid from '../../../components/CardGrid';
import Placeholder from '../../../components/Placeholder';
import RfiForm from '../../../components/RfiForm';
import { PLACEHOLDER, getArticles, getCategories, getCategoryBySlug, slugParams } from '../../../lib/strapi';
import { TOPIC_GROUPS } from '../../../lib/topicGroups';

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
  const groups = (TOPIC_GROUPS[c.slug] || [])
    .map((g) => ({ title: g.title, items: g.slugs.map((s) => mine.find((a) => a.slug === s)).filter(Boolean) }))
    .filter((g) => g.items.length);
  const listed = new Set(groups.flatMap((g) => g.items.map((a) => a.slug)));
  const rest = mine.filter((a) => !listed.has(a.slug));
  if (rest.length || !groups.length) groups.push({ title: groups.length ? 'More guides' : 'Guides', items: rest });
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Sensor category</p>
      <h1 className="cs-h">{c.Name}</h1>
      {c.description && <p className="cs-p">{c.description}</p>}
      {groups.map((g) => (
        <section className="cs-section" key={g.title}>
          <h2 className="cs-h">{g.title}</h2>
          <CardGrid items={g.items} hrefFor={(a) => `/articles/${a.slug}/`} />
        </section>
      ))}
      <section className="cs-section cs-narrow">
        <h2 className="cs-h">Request {c.Name.toLowerCase()}</h2>
        <RfiForm categorySlug={c.slug} />
      </section>
    </div>
  );
}
