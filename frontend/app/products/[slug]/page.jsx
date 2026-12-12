import { notFound } from 'next/navigation';
import BlocksRenderer from '../../../components/BlocksRenderer';
import NextStep from '../../../components/NextStep';
import Placeholder from '../../../components/Placeholder';
import { PLACEHOLDER, getProductIntroductionBySlug, getProductIntroductions, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;
export async function generateStaticParams() {
  return slugParams(await getProductIntroductions());
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const p = await getProductIntroductionBySlug(slug);
  return p ? { title: p.seo_title || p.product_name, description: p.seo_description, alternates: { canonical: `/products/${p.slug}/` } } : {};
}
export default async function ProductPage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const p = await getProductIntroductionBySlug(slug);
  if (!p) notFound();
  return (
    <article className="cs-container cs-narrow cs-section">
      <p className="cs-eyebrow">Product family</p>
      <h1 className="cs-h">{p.product_name}</h1>
      {p.short_description && <p className="cs-p"><strong>{p.short_description}</strong></p>}
      <BlocksRenderer content={p.content} />
      <NextStep />
    </article>
  );
}
