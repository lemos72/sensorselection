import Link from 'next/link';
import ArticleImage from '../components/ArticleImage';
import CardGrid from '../components/CardGrid';
import StoryCard from '../components/StoryCard';
import { HeroArt, CategoryArt } from '../components/SensorArt';
import { getArticles, getCategories, getHubPages, pickFeatured } from '../lib/strapi';
import { LAUNCH_CATEGORIES } from '../lib/site';

export default async function Home() {
  const [articles, categories, hubs] = await Promise.all([getArticles(), getCategories(), getHubPages()]);
  const launch = categories.filter((c) => LAUNCH_CATEGORIES.includes(c.slug));
  const shownCategories = launch.length ? launch : categories;
  const featured = pickFeatured(articles);
  const rest = articles.filter((a) => a !== featured);
  const topStories = rest.slice(0, 3);
  const latest = rest.slice(3, 9);

  return (
    <>
      {/* Hero: headline and actions on the left, a large picture on the right */}
      <section className="cs-hero">
        <div className="cs-container cs-hero-inner">
          <div className="cs-hero-text">
            <p className="cs-eyebrow">Industrial and electrical sensors</p>
            <h1 className="cs-h">Choose the right temperature, current and pressure sensor</h1>
            <p className="cs-p cs-lead">
              Spec-level selection guides for data center cooling and power, EV and automotive, and sensor wiring.
              Send your specs and get matching options and pricing information.
            </p>
            <div className="cs-actions">
              <Link className="cs-btn" href="/categories/">Browse sensors</Link>
              <Link className="cs-btn cs-btn-ghost" href="/request-info/temperature-sensors/">Request info</Link>
            </div>
          </div>
          <div className="cs-hero-art">
            <HeroArt />
          </div>
        </div>
      </section>

      <div className="cs-container">
        {/* Featured article: one large picture and summary */}
        {featured && (
          <section className="cs-section">
            <p className="cs-eyebrow">Featured guide</p>
            <Link href={`/articles/${featured.slug}/`} className="cs-featured">
              <ArticleImage article={featured} eager idSuffix="-featured" />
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
              {topStories.map((a) => <StoryCard key={a.slug} article={a} idSuffix="-top" />)}
            </div>
          </section>
        )}

        <section className="cs-section">
          <p className="cs-eyebrow">Sensor categories</p>
          <div className="cs-grid" style={{ '--cols': Math.min(shownCategories.length, 3) || 1 }}>
            {shownCategories.map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}/`} className="cs-story">
                <div className="cs-media cs-media-short"><CategoryArt slug={c.slug} id={`cat-${c.slug}`} /></div>
                <div className="cs-story-body">
                  <h3 className="cs-h">{c.Name}</h3>
                  {c.description && <p className="cs-p">{c.description}</p>}
                </div>
              </Link>
            ))}
          </div>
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
