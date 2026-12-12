import Link from 'next/link';
import CardGrid from '../components/CardGrid';
import { getArticles, getCategories, getHubPages } from '../lib/strapi';
import { LAUNCH_CATEGORIES } from '../lib/site';

export default async function Home() {
  const [articles, categories, hubs] = await Promise.all([getArticles(), getCategories(), getHubPages()]);
  const launch = categories.filter((c) => LAUNCH_CATEGORIES.includes(c.slug));
  return (
    <>
      <section className="cs-band cs-band-dark">
        <div className="cs-container">
          <p className="cs-eyebrow">Industrial and electrical sensors</p>
          <h1 className="cs-h">Pick the right temperature, current and pressure sensor</h1>
          <p className="cs-p">Spec-level guides for data center cooling and power, EV and automotive, and sensor wiring. Send your specs and get matching options and pricing information.</p>
          <Link className="cs-btn" href="/categories/">Browse sensors</Link>
        </div>
      </section>
      <div className="cs-container">
        <section className="cs-section">
          <p className="cs-eyebrow">Sensor categories</p>
          <CardGrid items={launch.length ? launch : categories} hrefFor={(c) => `/categories/${c.slug}/`} titleFor={(c) => c.Name} textFor={(c) => c.description} />
        </section>
        {hubs.length > 0 && (
          <section className="cs-section">
            <p className="cs-eyebrow">Topic hubs</p>
            <CardGrid items={hubs} hrefFor={(h) => `/hubs/${h.slug}/`} textFor={(h) => h.intro_paragraph} />
          </section>
        )}
        <section className="cs-section">
          <p className="cs-eyebrow">Latest guides</p>
          <CardGrid items={articles.slice(0, 6)} hrefFor={(a) => `/articles/${a.slug}/`} />
        </section>
      </div>
    </>
  );
}
