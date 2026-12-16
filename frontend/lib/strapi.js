// Build-time data layer. Every fetch runs during `next build`; a bad response fails the build loudly.

export const STRAPI_URL = (process.env.NEXT_PUBLIC_STRAPI_URL || 'https://api.sensorselection.com').replace(/\/$/, '');

const PAGE_SIZE = 100; // Strapi caps pageSize at 100. Never ask for more: it silently truncates.

export async function fetchAPI(path, params = {}) {
  const url = new URL(`${STRAPI_URL}/api${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const headers = {};
  if (process.env.STRAPI_BUILD_TOKEN) headers.Authorization = `Bearer ${process.env.STRAPI_BUILD_TOKEN}`;
  const res = await fetch(url, { headers, cache: 'force-cache' });
  if (!res.ok) {
    throw new Error(`Strapi ${res.status} ${res.statusText} for ${url.pathname}${url.search}`);
  }
  return res.json();
}

// Loops every page with pageSize=100 and returns the full list.
export async function fetchAllPages(path, params = {}) {
  const all = [];
  let page = 1;
  for (;;) {
    const json = await fetchAPI(path, { ...params, 'pagination[page]': page, 'pagination[pageSize]': PAGE_SIZE });
    all.push(...(json.data || []));
    const pageCount = json.meta?.pagination?.pageCount ?? 1;
    if (page >= pageCount) break;
    page += 1;
  }
  return all;
}

async function findOneBySlug(path, slug, params = {}) {
  const json = await fetchAPI(path, { ...params, 'filters[slug][$eq]': slug });
  return json.data?.[0] || null;
}

// Articles
export const getArticles = () =>
  fetchAllPages('/articles', { sort: 'published_date:desc', 'populate[0]': 'category', 'populate[1]': 'cover_image' });
export const getArticleBySlug = (slug) =>
  findOneBySlug('/articles', slug, {
    'populate[0]': 'category',
    'populate[1]': 'author',
    'populate[2]': 'tags',
    'populate[3]': 'cover_image',
  });

// Strapi upload URLs are relative (/uploads/...) on the local provider; make them absolute.
export function mediaUrl(media) {
  const url = media?.formats?.large?.url || media?.url;
  if (!url) return null;
  return url.startsWith('http') ? url : `${STRAPI_URL}${url}`;
}

// Picks a smaller Strapi image format when one exists ('large' 1000px, 'medium' 750px, 'small' 500px),
// falling back to the next size up and then the original upload.
const SIZE_ORDER = ['small', 'medium', 'large'];
export function mediaUrlAt(media, size = 'medium') {
  const formats = media?.formats || {};
  const url = SIZE_ORDER.slice(SIZE_ORDER.indexOf(size)).map((s) => formats[s]?.url).find(Boolean) || media?.url;
  if (!url) return null;
  return url.startsWith('http') ? url : `${STRAPI_URL}${url}`;
}

// Home page single type: hero text, hero photo and the featured article. Returns null if not set up yet.
export async function getHomePage() {
  try {
    const json = await fetchAPI('/home-page', {
      'populate[hero_image]': 'true',
      'populate[featured_article][populate][0]': 'category',
      'populate[featured_article][populate][1]': 'cover_image',
    });
    return json.data || null;
  } catch (e) {
    if (String(e.message).includes('404')) return null;
    throw e;
  }
}

// Featured article for the home page: the newest one flagged featured, else the newest.
export function pickFeatured(articles, home) {
  return home?.featured_article || articles.find((a) => a.featured) || articles[0] || null;
}

// Comparisons
export const getComparisons = () => fetchAllPages('/comparisons', { sort: 'published_date:desc', populate: 'category' });
export const getComparisonBySlug = (slug) => findOneBySlug('/comparisons', slug, { populate: 'category' });

// Product introductions
export const getProductIntroductions = () => fetchAllPages('/product-introductions', { sort: 'product_name:asc' });
export const getProductIntroductionBySlug = (slug) => findOneBySlug('/product-introductions', slug);

// Categories
export const getCategories = () => fetchAllPages('/categories', { sort: 'Name:asc' });
export const getCategoryBySlug = (slug) => findOneBySlug('/categories', slug);

// Hubs
export const getHubPages = () => fetchAllPages('/hub-pages', { sort: 'title:asc' });
export const getHubBySlug = (slug) =>
  findOneBySlug('/hub-pages', slug, {
    'populate[0]': 'related_articles',
    'populate[1]': 'related_products',
    'populate[2]': 'related_tool_links',
  });

// Glossary
export const getGlossaryTerms = () => fetchAllPages('/glossary-terms', { sort: 'term:asc' });

// Ask the Engineer: only answered, approved questions are built.
export const getQuestions = () =>
  fetchAllPages('/questions', { 'filters[review_status][$eq]': 'approved', sort: 'createdAt:desc', populate: 'category' });
export const getQuestionBySlug = (slug) =>
  findOneBySlug('/questions', slug, { 'filters[review_status][$eq]': 'approved', populate: 'category' });

// Glossary terms that appear in a block body (plain text match, whole words, case-insensitive).
export function matchGlossaryTerms(blocks, terms) {
  const text = blocksToText(blocks).toLowerCase();
  return terms.filter((t) => {
    const needle = t.term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${needle}\\b`).test(text);
  });
}

// Six related articles by glossary overlap, topped up from the same category, trimmed to a multiple of three.
export function getRelatedArticlesByTermOverlap(article, allArticles, terms, want = 6) {
  const mine = new Set(matchGlossaryTerms(article.content, terms).map((t) => t.slug));
  const others = allArticles.filter((a) => a.slug !== article.slug);
  const scored = others
    .map((a) => ({ a, score: matchGlossaryTerms(a.content, terms).filter((t) => mine.has(t.slug)).length }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.a);
  const picked = scored.slice(0, want);
  if (picked.length < want && article.category) {
    for (const a of others) {
      if (picked.length >= want) break;
      if (!picked.includes(a) && a.category?.slug === article.category.slug) picked.push(a);
    }
  }
  return picked.slice(0, Math.floor(picked.length / 3) * 3 || picked.length);
}

export function blocksToText(blocks) {
  if (!Array.isArray(blocks)) return '';
  const walk = (nodes) => nodes.map((n) => (n.text ?? '') + (n.children ? walk(n.children) : '')).join(' ');
  return walk(blocks);
}

// Static export throws on a dynamic route with no params, so empty collections get one placeholder
// route. The page renders a stub and next-sitemap excludes it.
export const PLACEHOLDER = '__placeholder';
export function slugParams(items, key = 'slug') {
  const params = items.filter((i) => i[key]).map((i) => ({ [key]: i[key] }));
  return params.length ? params : [{ [key]: PLACEHOLDER }];
}
