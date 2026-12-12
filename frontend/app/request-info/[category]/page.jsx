import RfiForm from '../../../components/RfiForm';
import { RFI_FIELD_CONFIGS } from '../../../lib/rfiFieldConfigs';

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(RFI_FIELD_CONFIGS).filter((k) => k !== 'custom-requests').map((category) => ({ category }));
}
export async function generateMetadata({ params }) {
  const { category } = await params;
  return { title: RFI_FIELD_CONFIGS[category].label, robots: { index: false }, alternates: { canonical: `/request-info/${category}/` } };
}
export default async function RequestInfo({ params }) {
  const { category } = await params;
  return (
    <div className="cs-container cs-narrow cs-section">
      <h1 className="cs-h">{RFI_FIELD_CONFIGS[category].label}</h1>
      <RfiForm categorySlug={category} />
    </div>
  );
}
