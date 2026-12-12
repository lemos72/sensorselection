'use client';
import { useState } from 'react';
import Honeypot from './Honeypot';
import { submitToStrapi, track } from '../lib/forms';

export default function QuestionForm() {
  const [v, setV] = useState({ Question: '', asker_email: '' });
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle');

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    try {
      await submitToStrapi('questions', v, hp); // review_status is forced to pending server-side
      track('ask_engineer_submit');
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') return <div className="cs-card"><p className="cs-p">Thanks. Answered questions are published on this page.</p></div>;
  return (
    <form className="cs-form cs-card" onSubmit={onSubmit}>
      <div className="cs-form-group"><label htmlFor="q-text">Your question *</label><textarea id="q-text" rows={4} required value={v.Question} onChange={(e) => setV({ ...v, Question: e.target.value })} /></div>
      <div className="cs-form-group"><label htmlFor="q-email">Email (optional, not published)</label><input id="q-email" type="email" value={v.asker_email} onChange={(e) => setV({ ...v, asker_email: e.target.value })} /></div>
      <Honeypot value={hp} onChange={setHp} />
      <button className="cs-btn" disabled={state === 'sending'}>Ask the engineer</button>
      {state === 'error' && <p className="cs-error">Something went wrong. Please try again.</p>}
    </form>
  );
}
