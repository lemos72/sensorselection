import CardGrid from '../../components/CardGrid';
import { getArticles, getComparisons } from '../../lib/strapi';

export const metadata = { title: 'Sensor comparisons', description: 'Side-by-side comparisons of sensor technologies.', alternates: { canonical: '/compare/' } };

// Comparison pages from Strapi, followed by every article with "vs" in its title.
export default async function CompareIndex() {
  const [comparisons, articles] = await Promise.all([getComparisons(), getArticles()]);
  const guides = articles.filter((a) => /\bvs\b/i.test(a.title));
  const items = [
    ...comparisons.map((c) => ({ ...c, href: `/compare/${c.slug}/`, text: c.verdict })),
    ...guides.map((a) => ({ ...a, href: `/articles/${a.slug}/`, text: a.excerpt || a.seo_description })),
  ];
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Compare</p>
      <h1 className="cs-h">Sensor comparisons</h1>
      <CardGrid items={items} hrefFor={(i) => i.href} textFor={(i) => i.text} />
    </div>
  );
}
