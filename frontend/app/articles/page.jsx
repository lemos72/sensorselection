import CardGrid from '../../components/CardGrid';
import { getArticles } from '../../lib/strapi';

export const metadata = { title: 'Sensor selection guides', description: 'Spec-level guides for choosing temperature, current and pressure sensors.', alternates: { canonical: '/articles/' } };

export default async function ArticlesIndex() {
  const articles = await getArticles();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Guides</p>
      <h1 className="cs-h">Sensor selection guides</h1>
      <CardGrid items={articles} hrefFor={(a) => `/articles/${a.slug}/`} />
    </div>
  );
}
