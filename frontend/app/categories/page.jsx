import CardGrid from '../../components/CardGrid';
import { getCategories } from '../../lib/strapi';

export const metadata = { title: 'Sensor categories', alternates: { canonical: '/categories/' } };

export default async function CategoriesIndex() {
  const items = await getCategories();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Sensors</p>
      <h1 className="cs-h">Sensor categories</h1>
      <CardGrid items={items} hrefFor={(c) => `/categories/${c.slug}/`} titleFor={(c) => c.Name} textFor={(c) => c.description} />
    </div>
  );
}
