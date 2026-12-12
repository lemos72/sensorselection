import CardGrid from '../../components/CardGrid';
import { getComparisons } from '../../lib/strapi';

export const metadata = { title: 'Sensor comparisons', description: 'Side-by-side comparisons of sensor technologies.', alternates: { canonical: '/compare/' } };

export default async function CompareIndex() {
  const items = await getComparisons();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Compare</p>
      <h1 className="cs-h">Sensor comparisons</h1>
      <CardGrid items={items} hrefFor={(c) => `/compare/${c.slug}/`} textFor={(c) => c.verdict} />
    </div>
  );
}
