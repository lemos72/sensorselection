import NewsletterBox from '../../components/NewsletterBox';

export const metadata = { title: 'Newsletter', alternates: { canonical: '/subscribe/' } };

export default function Subscribe() {
  return (
    <div className="cs-container cs-narrow cs-section">
      <h1 className="cs-h">Sensor Selection newsletter</h1>
      <p className="cs-p">One email a week with new selection guides. Every email has an unsubscribe link.</p>
      <NewsletterBox source="subscribe-page" />
    </div>
  );
}
