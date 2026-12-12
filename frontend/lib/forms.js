// Browser-side helpers shared by every form: attribution, analytics events and the POST to Strapi.

import { STRAPI_URL } from './strapi';

const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'msclkid', 'gclid'];
const ATTR_STORE = 'ss_attribution';

// Called once per page load (from the layout). Only the first page of a visit sets attribution.
export function captureAttribution() {
  if (typeof window === 'undefined') return;
  if (sessionStorage.getItem(ATTR_STORE)) return;
  const params = new URLSearchParams(window.location.search);
  const attr = { landing_page: window.location.pathname, referrer: document.referrer || '' };
  for (const k of ATTR_KEYS) if (params.get(k)) attr[k] = params.get(k);
  sessionStorage.setItem(ATTR_STORE, JSON.stringify(attr));
}

export function getAttribution() {
  try {
    return JSON.parse(sessionStorage.getItem(ATTR_STORE) || '{}');
  } catch {
    return {};
  }
}

export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', event, params);
  window.uetq = window.uetq || [];
  if (event === 'rfi_submit') window.uetq.push('event', 'rfi_submit', {});
  if (window.clarity) for (const [k, v] of Object.entries(params)) window.clarity('set', k, String(v));
}

// POSTs to Strapi on api.<domain> (never the apex: CloudFront blocks POST).
// A filled honeypot is dropped silently and reported as success.
export async function submitToStrapi(collection, data, honeypot) {
  if (honeypot) return { ok: true, dropped: true };
  const res = await fetch(`${STRAPI_URL}/api/${collection}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) throw new Error(`Submit failed (${res.status})`);
  return { ok: true };
}
