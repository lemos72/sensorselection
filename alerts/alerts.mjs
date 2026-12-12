// Lead alerts: polls Strapi form collections and emails each new entry through AWS SNS.
// Runs on the Strapi host under PM2 (name: alerts). Uses `aws sns publish` via execFile (no shell).
//
// Env:
//   STRAPI_URL        default http://127.0.0.1:1337 (local to the host)
//   STRAPI_TOKEN      read-only token (alerts-read) that can find the form collections
//   SNS_TOPIC_ARN     topic ARN (not the subscription ARN), e.g. arn:aws:sns:us-east-1:<acct>:sensor-lead-alerts
//   AWS_REGION        default us-east-1
//   ALERT_RESULT_REQUESTS=0 to switch off result-request alerts
//
// Modes: --selftest (offline checks), --test-email (one test message), --check (read and print), --run (loop)
// State: alerts-state.json next to this file. The first time a collection is seen, existing entries are
// recorded and nothing is sent. An entry is marked seen only after SNS returns a MessageId.

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const STATE_FILE = process.env.ALERTS_STATE_FILE || path.join(DIR, 'alerts-state.json');
const STRAPI_URL = (process.env.STRAPI_URL || 'http://127.0.0.1:1337').replace(/\/$/, '');
const TOKEN = process.env.STRAPI_TOKEN || '';
const TOPIC = process.env.SNS_TOPIC_ARN || '';
const REGION = process.env.AWS_REGION || 'us-east-1';
const POLL_MS = 60_000;

export const COLLECTIONS = [
  { plural: 'rfis', label: 'RFI', summary: (e) => `${e.category_slug} | ${e.name} | ${e.company || '-'} | ${e.country || '-'}` },
  { plural: 'inquiries', label: 'Contact', summary: (e) => `${e.name} | ${e.product_interest || '-'}` },
  { plural: 'newsletter-subscribers', label: 'Newsletter', summary: (e) => `${e.email} | ${e.source || '-'}` },
  { plural: 'questions', label: 'Question', summary: (e) => String(e.Question || '').slice(0, 60) },
  { plural: 'result-requests', label: 'Result request', summary: (e) => `${e.tool || '-'}`, optional: true },
].filter((c) => !(c.optional && process.env.ALERT_RESULT_REQUESTS === '0'));

// SNS subject: one line of printable ASCII, at most 100 characters.
export function makeSubject(text) {
  return `[sensorselection] ${text}`.replace(/[^\x20-\x7E]/g, '?').replace(/\s+/g, ' ').trim().slice(0, 100);
}

export function makeBody(col, e) {
  const lines = [`New ${col.label} on sensorselection.com`, ''];
  for (const [k, v] of Object.entries(e)) {
    if (['id', 'documentId', 'updatedAt', 'publishedAt', 'locale'].includes(k) || v === null || v === '') continue;
    lines.push(`${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`);
  }
  lines.push('', `Admin: ${STRAPI_URL.replace('127.0.0.1:1337', 'api.sensorselection.com')}/admin`);
  return lines.join('\n');
}

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return {};
  }
}
function saveState(state) {
  const tmp = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, STATE_FILE);
}

async function fetchAll(plural) {
  const out = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${STRAPI_URL}/api/${plural}?status=draft&sort=id:asc&pagination[page]=${page}&pagination[pageSize]=100`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    if (!res.ok) throw new Error(`${plural}: ${res.status}`);
    const json = await res.json();
    out.push(...json.data);
    if (page >= (json.meta?.pagination?.pageCount ?? 1)) break;
  }
  return out;
}

function publish(subject, message) {
  return new Promise((resolve, reject) => {
    execFile(
      'aws',
      ['sns', 'publish', '--region', REGION, '--topic-arn', TOPIC, '--subject', subject, '--message', message, '--output', 'json'],
      { timeout: 30_000 },
      (err, stdout) => {
        if (err) return reject(err);
        try {
          const id = JSON.parse(stdout).MessageId;
          id ? resolve(id) : reject(new Error('No MessageId'));
        } catch (e) {
          reject(e);
        }
      },
    );
  });
}

export async function pollOnce({ dryRun = false, publishFn = publish } = {}) {
  const state = loadState();
  for (const col of COLLECTIONS) {
    let entries;
    try {
      entries = await fetchAll(col.plural);
    } catch (e) {
      console.error(`[alerts] read failed: ${e.message}`);
      continue;
    }
    if (!state[col.plural]) {
      state[col.plural] = { seen: entries.map((e) => e.documentId) };
      console.log(`[alerts] ${col.plural}: baseline ${entries.length} existing entries, nothing sent`);
      if (!dryRun) saveState(state);
      continue;
    }
    const seen = new Set(state[col.plural].seen);
    const fresh = entries.filter((e) => !seen.has(e.documentId));
    for (const e of fresh) {
      const subject = makeSubject(`New ${col.label}: ${col.summary(e)}`);
      if (dryRun) {
        console.log(`[alerts] would send: ${subject}`);
        continue;
      }
      try {
        const id = await publishFn(subject, makeBody(col, e));
        state[col.plural].seen.push(e.documentId);
        saveState(state);
        console.log(`[alerts] sent ${id}: ${subject}`);
      } catch (err) {
        console.error(`[alerts] publish failed, will retry next poll: ${err.message}`);
      }
    }
  }
}

function selftest() {
  const assert = (cond, msg) => {
    if (!cond) throw new Error(`selftest failed: ${msg}`);
  };
  const s = makeSubject('New RFI: température | ' + 'x'.repeat(200) + '\nsecond line');
  assert(s.length <= 100, 'subject length');
  assert(/^[\x20-\x7E]+$/.test(s), 'subject ascii');
  assert(!s.includes('\n'), 'subject single line');
  const body = makeBody(COLLECTIONS[0], { id: 1, name: 'A', spec_fields: { range: '0-10 bar' }, phone: null });
  assert(body.includes('spec_fields: {"range":"0-10 bar"}') && !body.includes('phone'), 'body');
  console.log('selftest ok');
}

function requireEnv(...names) {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) {
    console.error(`Missing env: ${missing.join(', ')}`);
    process.exit(1);
  }
}

const mode = process.argv[2];
if (mode === '--selftest') selftest();
else if (mode === '--test-email') {
  requireEnv('SNS_TOPIC_ARN');
  publish(makeSubject('Test alert'), 'Test alert from the sensorselection.com alerts process.').then(
    (id) => console.log(`sent, MessageId ${id}`),
    (e) => (console.error(e.message), process.exit(1)),
  );
} else if (mode === '--check') {
  requireEnv('STRAPI_TOKEN');
  await pollOnce({ dryRun: true });
} else if (mode === '--run') {
  requireEnv('STRAPI_TOKEN', 'SNS_TOPIC_ARN');
  console.log(`[alerts] polling ${STRAPI_URL} every ${POLL_MS / 1000}s`);
  for (;;) {
    await pollOnce();
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
} else if (mode) {
  console.error('Use --selftest, --test-email, --check or --run');
  process.exit(1);
}
