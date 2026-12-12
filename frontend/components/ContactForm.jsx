'use client';
import { useState } from 'react';
import Honeypot from './Honeypot';
import { getAttribution, submitToStrapi, track } from '../lib/forms';

const TOPICS = ['Temperature sensors', 'Current sensors', 'Pressure sensors', 'Other sensors', 'Website feedback'];

export default function ContactForm() {
  const [v, setV] = useState({ name: '', email: '', phone: '', company: '', message: '', product_interest: '' });
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle');
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    try {
      const { utm_source, utm_medium, utm_campaign } = getAttribution();
      await submitToStrapi('inquiries', { ...v, utm_source, utm_medium, utm_campaign }, hp);
      track('generate_lead', { form: 'contact' });
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') return <div className="cs-card"><p className="cs-p">Thanks, your message was sent.</p></div>;
  return (
    <form className="cs-form cs-card" onSubmit={onSubmit}>
      <div className="cs-form-grid">
        <div className="cs-form-group"><label htmlFor="c-name">Name *</label><input id="c-name" required value={v.name} onChange={set('name')} /></div>
        <div className="cs-form-group"><label htmlFor="c-email">Email *</label><input id="c-email" type="email" required value={v.email} onChange={set('email')} /></div>
        <div className="cs-form-group"><label htmlFor="c-phone">Phone</label><input id="c-phone" type="tel" value={v.phone} onChange={set('phone')} /></div>
        <div className="cs-form-group"><label htmlFor="c-company">Company</label><input id="c-company" value={v.company} onChange={set('company')} /></div>
      </div>
      <div className="cs-form-group">
        <label htmlFor="c-topic">Topic</label>
        <select id="c-topic" value={v.product_interest} onChange={set('product_interest')}>
          <option value="">Select…</option>
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div className="cs-form-group"><label htmlFor="c-msg">Message *</label><textarea id="c-msg" rows={5} required value={v.message} onChange={set('message')} /></div>
      <Honeypot value={hp} onChange={setHp} />
      <p className="cs-small">* Required.</p>
      <button className="cs-btn" disabled={state === 'sending'}>Send message</button>
      {state === 'error' && <p className="cs-error">Something went wrong. Please try again.</p>}
    </form>
  );
}
