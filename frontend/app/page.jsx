import Link from 'next/link';
import ArticleImage from '../components/ArticleImage';
import CardGrid from '../components/CardGrid';
import StoryCard from '../components/StoryCard';
import { getArticles, getCategories, getHomePage, getHubPages, mediaUrl, pickFeatured } from '../lib/strapi';
import { LAUNCH_CATEGORIES } from '../lib/site';

const DEFAULT_HERO = {
  hero_eyebrow: 'Industrial and electrical sensors',
  hero_title: 'Choose the right temperature, current and pressure sensor',
  hero_text:
    'Spec-level selection guides for data center cooling and power, EV and automotive, and sensor wiring. Send your specs and get matching options and pricing information.',
};

export async function generateMetadata() {
  const home = await getHomePage();
  return home?.seo_title ? { title: { absolute: home.seo_title }, description: home.seo_description } : {};
}

export default async function Home() {
  const [home, articles, categories, hubs] = await Promise.all([getHomePage(), getArticles(), getCategories(), getHubPages()]);
  const hero = { ...DEFAULT_HERO, ...Object.fromEntries(Object.entries(home || {}).filter(([, v]) => v)) };
  const heroSrc = mediaUrl(home?.hero_image);
  const launch = categories.filter((c) => LAUNCH_CATEGORIES.includes(c.slug));
  const shownCategories = launch.length ? launch : categories;
  const featured = pickFeatured(articles, home);
  const rest = articles.filter((a) => a.slug !== featured?.slug);
  const topStories = rest.slice(0, 3);
  const latest = rest.slice(3, 9);

  return (
    <>
      {/* Hero: the uploaded hero photo fills the band, text sits over it */}
      <section className={`cs-hero ${heroSrc ? 'has-photo' : ''}`}>
        {heroSrc && <img className="cs-hero-photo" src={heroSrc} alt={hero.hero_image_alt || home?.hero_image?.alternativeText || ''} fetchPriority="high" />}
        <div className="cs-container cs-hero-inner">
          <div className="cs-hero-text">
            <p className="cs-eyebrow">{hero.hero_eyebrow}</p>
            <h1 className="cs-h">{hero.hero_title}</h1>
            <p className="cs-p cs-lead">{hero.hero_text}</p>
            <div className="cs-actions">
              <Link className="cs-btn" href="/categories/">Browse sensors</Link>
              <Link className="cs-btn cs-btn-ghost" href="/request-info/temperature-sensors/">Request info</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="cs-container">
        {featured && (
          <section className="cs-section">
            <p className="cs-eyebrow">Featured guide</p>
            <Link href={`/articles/${featured.slug}/`} className={`cs-featured ${mediaUrl(featured.cover_image) ? '' : 'no-photo'}`}>
              <ArticleImage article={featured} eager />
              <div className="cs-featured-body">
                {featured.category && <p className="cs-eyebrow">{featured.category.Name}</p>}
                <h2 className="cs-h">{featured.title}</h2>
                {featured.excerpt && <p className="cs-p">{featured.excerpt}</p>}
                <span className="cs-readmore">Read the guide →</span>
              </div>
            </Link>
          </section>
        )}

        {topStories.length > 0 && (
          <section className="cs-section">
            <p className="cs-eyebrow">Top stories</p>
            <div className="cs-grid" style={{ '--cols': Math.min(topStories.length, 3) }}>
              {topStories.map((a) => <StoryCard key={a.slug} article={a} />)}
            </div>
          </section>
        )}

        <section className="cs-section">
          <p className="cs-eyebrow">Sensor categories</p>
          <CardGrid items={shownCategories} hrefFor={(c) => `/categories/${c.slug}/`} titleFor={(c) => c.Name} textFor={(c) => c.description} />
        </section>

        {latest.length > 0 && (
          <section className="cs-section">
            <p className="cs-eyebrow">Latest guides</p>
            <CardGrid items={latest} hrefFor={(a) => `/articles/${a.slug}/`} />
          </section>
        )}

        {hubs.length > 0 && (
          <section className="cs-section">
            <p className="cs-eyebrow">Topic hubs</p>
            <CardGrid items={hubs} hrefFor={(h) => `/hubs/${h.slug}/`} textFor={(h) => h.intro_paragraph} />
          </section>
        )}
      </div>
    </>
  );
}
