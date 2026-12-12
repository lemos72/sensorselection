// Shared helpers for content scripts. Native fetch only, no packages.
// Usage pattern in every script: --check (default, read only) or --apply. Backups before change. Idempotent.
import fs from 'node:fs';
import path from 'node:path';

export const API = (process.env.STRAPI_URL || 'https://api.sensorselection.com').replace(/\/$/, '');
const TOKEN = process.env.STRAPI_TOKEN || '';

export const MODE = process.argv.includes('--apply') ? 'apply' : 'check';

export function requireToken() {
  if (!TOKEN) {
    console.error('Set STRAPI_TOKEN in the environment (never paste it into a file that could be shared).');
    process.exit(1);
  }
}

export async function api(method, p, body) {
  const res = await fetch(`${API}/api${p}`, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${p} -> ${res.status}: ${text.slice(0, 300)}`);
  return json;
}

// Loops pages of 100 (Strapi's cap). status=draft returns every document, published or not.
export async function findAll(plural, query = '') {
  const out = [];
  for (let page = 1; ; page++) {
    const sep = query ? `&${query}` : '';
    const json = await api('GET', `/${plural}?status=draft&pagination[page]=${page}&pagination[pageSize]=100${sep}`);
    out.push(...json.data);
    if (page >= (json.meta?.pagination?.pageCount ?? 1)) break;
  }
  return out;
}

// Set of documentIds that have a published version.
export async function publishedIds(plural) {
  const ids = new Set();
  for (let page = 1; ; page++) {
    const json = await api('GET', `/${plural}?status=published&fields[0]=documentId&pagination[page]=${page}&pagination[pageSize]=100`);
    for (const d of json.data) ids.add(d.documentId);
    if (page >= (json.meta?.pagination?.pageCount ?? 1)) break;
  }
  return ids;
}

export async function findBySlug(plural, slug, field = 'slug') {
  const json = await api('GET', `/${plural}?status=draft&filters[${field}][$eq]=${encodeURIComponent(slug)}`);
  return json.data[0] || null;
}

// Creates an entry. Always pass status explicitly: published entries are served by the API,
// drafts are not. (Collections without draft and publish ignore it.)
export async function create(plural, data, { publish = true } = {}) {
  const q = publish ? '?status=published' : '?status=draft';
  return (await api('POST', `/${plural}${q}`, { data })).data;
}

export async function update(plural, documentId, data, { publish = true } = {}) {
  const q = publish ? '?status=published' : '?status=draft';
  return (await api('PUT', `/${plural}/${documentId}${q}`, { data })).data;
}

// Writes a JSON backup next to the script before anything changes.
export function backup(scriptUrl, label, payload) {
  const dir = path.join(path.dirname(new URL(scriptUrl).pathname), 'backups');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${label}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify(payload, null, 2));
  return file;
}

// Blocks helpers
export const p = (text) => ({ type: 'paragraph', children: [{ type: 'text', text }] });
export const h2 = (text) => ({ type: 'heading', level: 2, children: [{ type: 'text', text }] });
export const ul = (items) => ({ type: 'list', format: 'unordered', children: items.map((t) => ({ type: 'list-item', children: [{ type: 'text', text: t }] })) });
