export const metadata = { title: 'Privacy policy', alternates: { canonical: '/privacy/' } };

export default function Privacy() {
  return (
    <div className="cs-container cs-narrow cs-section">
      <h1 className="cs-h">Privacy policy</h1>
      <p className="cs-p"><em>Draft. Have this reviewed before launch, including for EU (GDPR) and Canadian (PIPEDA) visitors.</em></p>
      <h2 className="cs-h">What we collect</h2>
      <p className="cs-p">When you submit a form we store the details you enter (such as name, company, email and your specifications) and the campaign that brought you to the site.</p>
      <h2 className="cs-h">How we use it</h2>
      <p className="cs-p">We use request details to find matching products and send you product and pricing information, which can involve sharing your specifications with qualified manufacturers. Newsletter emails always include an unsubscribe link.</p>
      <h2 className="cs-h">Analytics</h2>
      <p className="cs-p">We use Google Analytics, Microsoft Clarity and Microsoft Advertising to understand how the site is used.</p>
      <h2 className="cs-h">Contact</h2>
      <p className="cs-p">To ask about or delete your data, use the <a href="/contact/">contact form</a>.</p>
    </div>
  );
}
