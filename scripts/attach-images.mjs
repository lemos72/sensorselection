// Uploads your own photos to Strapi and attaches them: the home page hero and article cover images.
//   STRAPI_TOKEN=... node scripts/attach-images.mjs images.json            (check, default)
//   STRAPI_TOKEN=... node scripts/attach-images.mjs images.json --apply
//   add --replace to swap a photo that is already set (otherwise those are skipped, so a re-run does nothing)
//
// images.json (paths are relative to the JSON file):
// {
//   "hero": { "file": "photos/hero.jpg", "alt": "Liquid-cooled server racks" },
//   "articles": {
//     "ntc-thermistor-vs-rtd-for-liquid-cooling-loops": { "file": "photos/ntc.jpg", "alt": "NTC probe in a coolant line" }
//   }
// }
import fs from 'node:fs';
import path from 'node:path';
import { API, MODE, api, backup, publishedIds, requireToken } from './lib/strapi.mjs';

requireToken();
const mapPath = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!mapPath) {
  console.error('Usage: node scripts/attach-images.mjs images.json [--apply] [--replace]');
  process.exit(1);
}
const REPLACE = process.argv.includes('--replace');
const baseDir = path.dirname(path.resolve(mapPath));
const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

function checkFile(rel) {
  const abs = path.resolve(baseDir, rel);
  if (!fs.existsSync(abs)) return [abs, `missing file ${abs}`];
  const type = TYPES[path.extname(abs).toLowerCase()];
  if (!type) return [abs, `unsupported type ${path.extname(abs)} (use jpg, png or webp)`];
  const size = fs.statSync(abs).size;
  if (size > MAX_BYTES) return [abs, `${(size / 1048576).toFixed(1)} MB is over 5 MB; resize to about 2000 px wide first`];
  return [abs, null];
}

const plan = [];
const problems = [];

if (map.hero) {
  const home = (await api('GET', '/home-page?populate=hero_image').catch(() => ({ data: null }))).data;
  const [abs, err] = checkFile(map.hero.file);
  if (err) problems.push(`hero: ${err}`);
  else if (home?.hero_image && !REPLACE) console.log(`  skip hero: already has ${home.hero_image.name}`);
  else plan.push({ kind: 'hero', abs, alt: map.hero.alt || '', before: home?.hero_image?.id ?? null });
}

for (const [slug, spec] of Object.entries(map.articles || {})) {
  const json = await api('GET', `/articles?status=draft&filters[slug][$eq]=${encodeURIComponent(slug)}&populate=cover_image`);
  const article = json.data[0];
  if (!article) {
    problems.push(`article ${slug}: not found`);
    continue;
  }
  const [abs, err] = checkFile(spec.file);
  if (err) problems.push(`article ${slug}: ${err}`);
  else if (article.cover_image && !REPLACE) console.log(`  skip ${slug}: already has ${article.cover_image.name}`);
  else plan.push({ kind: 'article', slug, documentId: article.documentId, abs, alt: spec.alt || article.title, before: article.cover_image?.id ?? null });
}

console.log(`Target: ${API}  Mode: ${MODE}${REPLACE ? ' (replace)' : ''}`);
for (const p of problems) console.log(`  PROBLEM ${p}`);
for (const p of plan) console.log(`  attach ${path.basename(p.abs)} -> ${p.kind === 'hero' ? 'home page hero' : `article ${p.slug}`}`);
if (problems.length) {
  console.log('\nFix the problems above first. Nothing was changed.');
  process.exit(1);
}
if (!plan.length) {
  console.log('Nothing to do.');
  process.exit(0);
}
if (MODE === 'check') {
  console.log('\nCheck only. Re-run with --apply to upload and attach.');
  process.exit(0);
}

console.log(`Backup written: ${backup(import.meta.url, 'attach-images', plan)}`);

async function upload(abs, alt) {
  const form = new FormData();
  const type = TYPES[path.extname(abs).toLowerCase()];
  form.append('files', new Blob([fs.readFileSync(abs)], { type }), path.basename(abs));
  form.append('fileInfo', JSON.stringify({ alternativeText: alt, caption: '' }));
  const res = await fetch(`${API}/api/upload`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.STRAPI_TOKEN}` }, body: form });
  if (!res.ok) throw new Error(`upload ${path.basename(abs)} -> ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json())[0];
}

for (const p of plan) {
  const file = await upload(p.abs, p.alt);
  if (p.kind === 'hero') {
    await api('PUT', '/home-page', { data: { hero_image: file.id, hero_image_alt: p.alt } });
    console.log(`  hero set to ${file.name}`);
  } else {
    // A live article stays live with the new cover; a draft stays a draft.
    const live = (await publishedIds('articles')).has(p.documentId);
    await api('PUT', `/articles/${p.documentId}?status=${live ? 'published' : 'draft'}`, { data: { cover_image: file.id } });
    console.log(`  ${p.slug} cover set to ${file.name}`);
  }
}
console.log('Done. Rebuild and deploy the site to show the photos.');
