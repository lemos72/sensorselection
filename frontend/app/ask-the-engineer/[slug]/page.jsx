import { notFound } from 'next/navigation';
import BlocksRenderer from '../../../components/BlocksRenderer';
import NextStep from '../../../components/NextStep';
import Placeholder from '../../../components/Placeholder';
import { PLACEHOLDER, getQuestionBySlug, getQuestions, slugParams } from '../../../lib/strapi';

export const dynamicParams = false;
export async function generateStaticParams() {
  return slugParams(await getQuestions());
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return { robots: { index: false } };
  const q = await getQuestionBySlug(slug);
  return q ? { title: q.Question, alternates: { canonical: `/ask-the-engineer/${q.slug}/` } } : {};
}
export default async function QuestionPage({ params }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return <Placeholder />;
  const q = await getQuestionBySlug(slug);
  if (!q) notFound();
  return (
    <article className="cs-container cs-narrow cs-section">
      <p className="cs-eyebrow">Ask the Engineer</p>
      <h1 className="cs-h">{q.Question}</h1>
      <BlocksRenderer content={q.answer} />
      <NextStep categorySlug={q.category?.slug} />
    </article>
  );
}
