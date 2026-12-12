import Link from 'next/link';

// Every article ends with a clear next step: the request form for its category, else Ask the Engineer.
export default function NextStep({ categorySlug }) {
  if (categorySlug) {
    return (
      <aside className="cs-card cs-callout">
        <p className="cs-eyebrow">Next step</p>
        <p className="cs-p">Send your specs and get matching options and pricing information.</p>
        <Link className="cs-btn" href={`/request-info/${categorySlug}/`}>Request info</Link>
      </aside>
    );
  }
  return (
    <aside className="cs-card cs-callout">
      <p className="cs-eyebrow">Still have a question?</p>
      <Link className="cs-btn" href="/ask-the-engineer/">Ask the Engineer</Link>
    </aside>
  );
}
