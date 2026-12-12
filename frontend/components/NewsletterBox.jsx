'use client';
import { useState } from 'react';
import Honeypot from './Honeypot';
import { submitToStrapi, track } from '../lib/forms';

export default function NewsletterBox({ source = 'article' }) {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle');

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    try {
      await submitToStrapi('newsletter-subscribers', { email, source, subscribed_at: new Date().toISOString() }, hp);
      track('sign_up', { method: 'newsletter', source });
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') return <div className="cs-newsletter"><p>Thanks. You're subscribed. Every email has an unsubscribe link.</p></div>;
  return (
    <form className="cs-newsletter cs-form" onSubmit={onSubmit}>
      <p className="cs-eyebrow">Weekly newsletter</p>
      <p>New sensor selection guides, once a week.</p>
      <div className="cs-form-row">
        <label className="sr-only" htmlFor={`nl-${source}`}>Work email</label>
        <input id={`nl-${source}`} type="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="cs-btn" disabled={state === 'sending'}>Subscribe</button>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {state === 'error' && <p className="cs-error">Something went wrong. Please try again.</p>}
    </form>
  );
}
