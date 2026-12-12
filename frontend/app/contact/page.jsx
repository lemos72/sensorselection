import ContactForm from '../../components/ContactForm';

export const metadata = { title: 'Contact', alternates: { canonical: '/contact/' } };

export default function Contact() {
  return (
    <div className="cs-container cs-narrow cs-section">
      <h1 className="cs-h">Contact</h1>
      <p className="cs-p">Questions about a sensor or this site? Send a message.</p>
      <ContactForm />
    </div>
  );
}
