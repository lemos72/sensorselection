import CardGrid from '../../components/CardGrid';
import QuestionForm from '../../components/QuestionForm';
import { getQuestions } from '../../lib/strapi';

export const metadata = { title: 'Ask the Engineer', alternates: { canonical: '/ask-the-engineer/' } };

export default async function AskIndex() {
  const qs = await getQuestions();
  return (
    <div className="cs-container cs-section">
      <p className="cs-eyebrow">Ask the Engineer</p>
      <h1 className="cs-h">Sensor questions, answered</h1>
      <CardGrid items={qs} hrefFor={(q) => `/ask-the-engineer/${q.slug}/`} titleFor={(q) => q.Question} textFor={() => null} />
      <section className="cs-section cs-narrow">
        <h2 className="cs-h">Ask a question</h2>
        <QuestionForm />
      </section>
    </div>
  );
}
