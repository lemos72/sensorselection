import CardGrid from '../../components/CardGrid';
import { getHubPages } from '../../lib/strapi';

export const metadata = { title: 'Topic hubs', alternates: { canonical: '/hubs/' } };

export default async function HubsIndex() {
  const hubs = await getHubPages();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Hubs</p>
      <h1 className="cs-h">Topic hubs</h1>
      <CardGrid items={hubs} hrefFor={(h) => `/hubs/${h.slug}/`} textFor={(h) => h.intro_paragraph} />
    </div>
  );
}
