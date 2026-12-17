import Link from 'next/link';
import TopStoryCard from '../components/TopStoryCard';
import ArticleCard from '../components/ArticleCard';
import { getArticles, getCategories, getHomePage, mediaUrlAt } from '../lib/strapi';
import { LAUNCH_CATEGORIES } from '../lib/site';

// Hero copy lives here (agreed with Lil L, Dec 16). Strapi's Home Page entry supplies only the
// optional hero photo, the optional pinned featured article and the SEO title/description.
const HERO = {
  eyebrow: 'Industrial and electrical sensors',
  title: 'Choose the right temperature, current and pressure sensor.',
  text: 'Practical selection guides for temperature, current and pressure sensors in data center cooling and power, EV and automotive, and industrial systems.',
};

// Top Stories appears only when at least this many articles are marked featured in Strapi.
const MIN_TOP_STORIES = 3;
const MAX_TOP_STORIES = 4;
const LATEST_COUNT = 6;

const keyOf = (a) => a?.documentId ?? a?.id ?? a?.slug;

export async function generateMetadata() {
  const home = await getHomePage();
  return home?.seo_title ? { title: { absolute: home.seo_title }, description: home.seo_description } : {};
}

export default async function Home() {
  const [home, articles, categories] = await Promise.all([getHomePage(), getArticles(), getCategories()]);

  // Categories: the launch categories in the agreed order, else everything Strapi has.
  const launch = LAUNCH_CATEGORIES.map((slug) => categories.find((c) => c.slug === slug)).filter(Boolean);
  const shownCategories = launch.length ? launch : categories;

  // Top Stories: the pinned article (Home Page > featured_article) first, then articles marked
  // featured, newest first.
  const flagged = [home?.featured_article, ...articles.filter((a) => a.featured)].filter(Boolean);
  const topStories = [];
  for (const a of flagged) {
    if (topStories.length >= MAX_TOP_STORIES) break;
    if (!topStories.some((t) => keyOf(t) === keyOf(a))) topStories.push(a);
  }
  const showTop = topStories.length >= MIN_TOP_STORIES;

  const latest = articles.slice(0, LATEST_COUNT);

  // Hero mosaic: the Home Page hero photo (if uploaded) first, then article covers. Top Stories
  // covers are never reused here, so the hero never repeats the pictures right below it. Covers of
  // articles outside Latest Articles are preferred over ones that also appear there.
  const inTop = new Set((showTop ? topStories : []).map(keyOf));
  const inLatest = new Set(latest.map(keyOf));
  const withCover = articles.filter((a) => a.cover_image && !inTop.has(keyOf(a)));
  const coverOrder = [...withCover.filter((a) => !inLatest.has(keyOf(a))), ...withCover.filter((a) => inLatest.has(keyOf(a)))];
  const heroMedia = [home?.hero_image, ...coverOrder.map((a) => a.cover_image)].filter((m) => m && mediaUrlAt(m));
  const heroPics = heroMedia.slice(0, 3).map((m, i) => mediaUrlAt(m, i === 0 ? 'large' : 'medium'));

  return (
    <div className="cs-hp">
      {/* Hero: text left, photo mosaic right. Photos are decorative (alt=""). */}
      <section className="cs-hp-hero">
        <div className={`cs-container cs-hp-hero-inner${heroPics.length ? '' : ' cs-hp-hero-solo'}`}>
          <div className="cs-hp-hero-copy">
            <p className="cs-eyebrow">{HERO.eyebrow}</p>
            <h1>{HERO.title}</h1>
            <p className="cs-hp-hero-text">{HERO.text}</p>
            <div className="cs-actions">
              <Link className="cs-btn" href="/categories/">Explore Categories</Link>
              <Link className="cs-btn cs-btn-ghost" href="/request-info/temperature-sensors/">Request Info</Link>
            </div>
          </div>
          {heroPics.length > 0 && (
            <div className={`cs-hp-mosaic cs-hp-mosaic-${heroPics.length}`} aria-hidden="true">
              {heroPics.map((src, i) => (
                <div className="cs-hp-mosaic-tile" key={src}>
                  <img
                    src={src}
                    alt=""
                    decoding="async"
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : undefined}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {showTop && (
        <section className="cs-section cs-hp-top">
          <div className="cs-container">
            <div className="cs-hp-head">
              <p className="cs-eyebrow">Editor's picks</p>
              <h2>Top Stories</h2>
            </div>
            <div className="cs-hp-top-grid">
              {topStories.map((a, i) => <TopStoryCard key={keyOf(a)} article={a} lead={i === 0} />)}
            </div>
          </div>
        </section>
      )}

      {shownCategories.length > 0 && (
        <section className="cs-section cs-hp-cats">
          <div className="cs-container">
            <div className="cs-hp-head">
              <p className="cs-eyebrow">Browse by sensor type</p>
              <h2>Categories</h2>
              <Link href="/categories/">All categories →</Link>
            </div>
            <div className="cs-hp-cat-grid">
              {shownCategories.map((c, i) => (
                <Link key={c.slug} href={`/categories/${c.slug}/`} className="cs-hp-cat">
                  <span className="cs-hp-cat-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="cs-hp-cat-text">
                    <h3>{c.Name}</h3>
                    {c.description && <p>{c.description}</p>}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {latest.length > 0 && (
        <section className="cs-section cs-hp-latest">
          <div className="cs-container">
            <div className="cs-hp-head">
              <p className="cs-eyebrow">New guides</p>
              <h2>Latest Articles</h2>
              <Link href="/articles/">All articles →</Link>
            </div>
            <div className="cs-hp-latest-grid">
              {latest.map((a) => <ArticleCard key={keyOf(a)} article={a} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
