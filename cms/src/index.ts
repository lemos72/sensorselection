import type { Core } from '@strapi/strapi';

// Public role: read published content, create form entries only. Applied on every start so the
// permissions are reproducible from code instead of clicked in the admin screen.
const PUBLIC_READ = [
  'article', 'comparison', 'product-introduction', 'blog-post', 'category', 'author', 'tag',
  'glossary-term', 'hub-page', 'news-item', 'question',
];
const PUBLIC_CREATE = ['rfi', 'inquiry', 'newsletter-subscriber', 'question', 'result-request'];

// Fields visitors may never set on form entries; reset to defaults on create.
const FORM_DEFAULTS: Record<string, Record<string, unknown>> = {
  'api::rfi.rfi': { review_status: 'new', forwarded_to: null },
  'api::inquiry.inquiry': { lead_status: 'new' },
  'api::question.question': { review_status: 'pending', answer: null },
  'api::newsletter-subscriber.newsletter-subscriber': { synced_to_provider: false },
  'api::result-request.result-request': { sent: false },
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 80)
    .replace(/-+$/, '');
}

async function setPublicPermissions(strapi: Core.Strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;
  const wanted = [
    ...PUBLIC_READ.flatMap((n) => [`api::${n}.${n}.find`, `api::${n}.${n}.findOne`]),
    ...PUBLIC_CREATE.map((n) => `api::${n}.${n}.create`),
    'api::home-page.home-page.find',
    // Needed so cover images come back when articles are populated.
    'plugin::upload.content-api.find',
    'plugin::upload.content-api.findOne',
  ];
  const existing = await strapi.db.query('plugin::users-permissions.permission').findMany({ where: { role: role.id } });
  const have = new Set(existing.map((p: { action: string }) => p.action));
  for (const action of wanted) {
    if (!have.has(action)) {
      await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
      strapi.log.info(`[bootstrap] public permission added: ${action}`);
    }
  }
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await setPublicPermissions(strapi);

    strapi.db.lifecycles.subscribe({
      models: Object.keys(FORM_DEFAULTS),
      beforeCreate(event) {
        // Only force defaults for requests that come from the public API (no admin user, no API token).
        const ctx = strapi.requestContext.get();
        const isPublic = ctx && !ctx.state?.auth?.credentials && !ctx.state?.user;
        if (!isPublic) return;
        Object.assign(event.params.data, FORM_DEFAULTS[event.model.uid]);
        if (event.model.uid === 'api::question.question') {
          const q = String(event.params.data.Question || '');
          event.params.data.slug = `${slugify(q) || 'question'}-${Date.now().toString(36)}`;
        }
      },
    });
  },
};
