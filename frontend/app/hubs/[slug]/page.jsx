import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlocksRenderer from '../../../components/BlocksRenderer';
import CardGrid from '../../../components/CardGrid';
import Placeholder from '../../../components/Placeholder';
import { HUB_CTA, HUB_NAMES, RELATED_HUBS } from '../../../lib/site';
import { PLACEHOLDER, getHubBySlug, getHubPages, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;
export async function generateStaticParams() {
  return slugParams(await getHubPages());
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const h = await getHubBySlug(slug);
  return h ? { title: h.seo_title || h.title, description: h.seo_description || h.intro_paragraph, alternates: { canonical: `/hubs/${h.slug}/` } } : {};
}
export default async function HubPage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const hub = await getHubBySlug(slug);
  if (!hub) notFound();
  const cta = HUB_CTA[slug];
  const related = (RELATED_HUBS[slug] || []).filter((s) => HUB_NAMES[s]);
  return (
    <>
      <section className="cs-band cs-band-dark">
        <div className="cs-container">
          {hub.eyebrow && <p className="cs-eyebrow">{hub.eyebrow}</p>}
          <h1 className="cs-h">{hub.title}</h1>
          {hub.intro_paragraph && <p className="cs-p">{hub.intro_paragraph}</p>}
          {cta && <Link className="cs-btn" href={cta.href}>{cta.label}</Link>}
        </div>
      </section>
      <div className="cs-container">
        <section className="cs-section">
          <h2 className="cs-h">Guides in this hub</h2>
          <CardGrid items={hub.related_articles || []} hrefFor={(a) => `/articles/${a.slug}/`} />
        </section>
        {hub.concept_intro?.length > 0 && (
          <section className="cs-section cs-narrow"><BlocksRenderer content={hub.concept_intro} /></section>
        )}
        {hub.related_tool_links?.length > 0 && (
          <section className="cs-section">
            <h2 className="cs-h">Tools</h2>
            <CardGrid items={hub.related_tool_links} hrefFor={(t) => t.href} titleFor={(t) => t.label} textFor={(t) => t.description} />
          </section>
        )}
        {hub.case_study_content?.length > 0 && (
          <section className="cs-section cs-narrow"><BlocksRenderer content={hub.case_study_content} /></section>
        )}
        {related.length > 0 && (
          <section className="cs-section">
            <h2 className="cs-h">Related hubs</h2>
            <ul className="cs-list">{related.map((s) => <li key={s}><Link href={`/hubs/${s}/`}>{HUB_NAMES[s]}</Link></li>)}</ul>
          </section>
        )}
      </div>
    </>
  );
}
