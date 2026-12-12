import { getGlossaryTerms } from '../../lib/strapi';

export const metadata = { title: 'Sensor glossary', alternates: { canonical: '/glossary/' } };

export default async function Glossary() {
  const terms = await getGlossaryTerms();
  return (
    <div className="cs-container cs-narrow cs-section">
      <p className="cs-eyebrow">Glossary</p>
      <h1 className="cs-h">Sensor glossary</h1>
      {terms.length === 0 && <p className="cs-p">Terms coming soon.</p>}
      <dl>
        {terms.map((t) => (
          <div key={t.slug} id={t.slug}>
            <dt><strong>{t.term}</strong></dt>
            <dd className="cs-p">{t.definition}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
