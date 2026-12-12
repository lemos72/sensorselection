import RfiForm from '../../components/RfiForm';

export const metadata = { title: 'Custom and hard-to-find sensors', robots: { index: false } };

export default function CustomSensors() {
  return (
    <div className="cs-container cs-narrow cs-section">
      <p className="cs-eyebrow">Custom requests</p>
      <h1 className="cs-h">Custom and hard-to-find sensors</h1>
      <p className="cs-p">Describe the sensor or cable assembly you need and we will look for matching options.</p>
      <RfiForm categorySlug="custom-requests" />
    </div>
  );
}
