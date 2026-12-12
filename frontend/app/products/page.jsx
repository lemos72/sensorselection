import CardGrid from '../../components/CardGrid';
import { getProductIntroductions } from '../../lib/strapi';

export const metadata = { title: 'Sensor product families', alternates: { canonical: '/products/' } };

export default async function ProductsIndex() {
  const items = await getProductIntroductions();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Products</p>
      <h1 className="cs-h">Sensor product families</h1>
      <CardGrid items={items} hrefFor={(p) => `/products/${p.slug}/`} titleFor={(p) => p.product_name} textFor={(p) => p.short_description} />
    </div>
  );
}
