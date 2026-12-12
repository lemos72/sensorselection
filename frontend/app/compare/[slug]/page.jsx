import { notFound } from 'next/navigation';
import BlocksRenderer from '../../../components/BlocksRenderer';
import NextStep from '../../../components/NextStep';
import Placeholder from '../../../components/Placeholder';
import { DISCLAIMER } from '../../../lib/site';
import { PLACEHOLDER, getComparisonBySlug, getComparisons, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;
export async function generateStaticParams() {
  return slugParams(await getComparisons());
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const c = await getComparisonBySlug(slug);
  return c ? { title: c.seo_title || c.title, description: c.seo_description, alternates: { canonical: `/compare/${c.slug}/` } } : {};
}
export default async function ComparisonPage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const c = await getComparisonBySlug(slug);
  if (!c) notFound();
  return (
    <article className="cs-container cs-narrow cs-section">
      <p className="cs-eyebrow">{c.sensor_a} vs {c.sensor_b}</p>
      <h1 className="cs-h">{c.title}</h1>
      {c.verdict && <div className="cs-card cs-callout"><p className="cs-eyebrow">Verdict</p><p className="cs-p">{c.verdict}</p></div>}
      <BlocksRenderer content={c.content} />
      <p className="cs-disclaimer">{DISCLAIMER}</p>
      <NextStep categorySlug={c.category?.slug} />
    </article>
  );
}
