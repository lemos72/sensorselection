// Read-only page inventory. Prints slug, title and category for every content collection.
// Run before planning content (cannibalisation check) and before cleanups.
//   STRAPI_TOKEN=... node scripts/inventory.mjs
import { findAll, publishedIds, requireToken, API } from './lib/strapi.mjs';

requireToken();
const COLLECTIONS = [
  ['articles', 'title', 'populate=category'],
  ['comparisons', 'title', ''],
  ['product-introductions', 'product_name', ''],
  ['blog-posts', 'title', ''],
  ['hub-pages', 'title', ''],
  ['categories', 'Name', ''],
  ['glossary-terms', 'term', ''],
  ['questions', 'Question', ''],
];
console.log(`Inventory of ${API}\n`);
for (const [plural, titleField, q] of COLLECTIONS) {
  const items = await findAll(plural, q);
  const live = await publishedIds(plural);
  console.log(`== ${plural} (${items.length})`);
  for (const i of items) {
    const state = live.has(i.documentId) ? '' : ' [draft only]';
    const cat = i.category?.slug ? `  {${i.category.slug}}` : '';
    console.log(`  ${i.slug || '-'}  |  ${i[titleField]}${cat}${state}`);
  }
}
