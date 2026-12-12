'use client';
import { useMemo, useRef, useState } from 'react';
import Honeypot from './Honeypot';
import { getRfiConfig } from '../lib/rfiFieldConfigs';
import { getAttribution, submitToStrapi, track } from '../lib/forms';

function Field({ f, value, onChange }) {
  const id = `rfi-${f.name}`;
  let input;
  if (f.type === 'select') {
    input = (
      <select id={id} value={value || ''} onChange={(e) => onChange(f.name, e.target.value)}>
        <option value="">Select…</option>
        {f.options.map((o) => <option key={o}>{o}</option>)}
      </select>
    );
  } else if (f.type === 'textarea') {
    input = <textarea id={id} rows={3} placeholder={f.placeholder} value={value || ''} onChange={(e) => onChange(f.name, e.target.value)} />;
  } else {
    input = <input id={id} type={f.type === 'number' ? 'number' : 'text'} placeholder={f.placeholder} value={value || ''} onChange={(e) => onChange(f.name, e.target.value)} />;
  }
  return (
    <div className="cs-form-group">
      <label htmlFor={id}>{f.label}</label>
      {input}
    </div>
  );
}

export default function RfiForm({ categorySlug }) {
  const config = getRfiConfig(categorySlug);
  const [need, setNeed] = useState(null);
  const [spec, setSpec] = useState({});
  const [contact, setContact] = useState({ name: '', company: '', email: '', phone: '', country: '', quantity: '', timeline: '', notes: '' });
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle');
  const started = useRef(false);

  const guided = Boolean(config?.needs?.length);
  const [mainFields, moreFields] = useMemo(() => {
    if (!config) return [[], []];
    if (!guided) return [config.fields, []];
    return [
      config.fields.filter((f) => f.needs?.includes(need)),
      config.fields.filter((f) => !f.needs?.includes(need)),
    ];
  }, [config, guided, need]);

  if (!config) return null;

  function onStart() {
    if (!started.current) {
      started.current = true;
      track('rfi_form_start', { rfi_category: categorySlug });
    }
  }
  const setSpecField = (k, v) => setSpec((s) => ({ ...s, [k]: v }));
  const setContactField = (k) => (e) => setContact((c) => ({ ...c, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    try {
      await submitToStrapi(
        'rfis',
        {
          ...contact,
          category_slug: categorySlug,
          need: need || '',
          spec_fields: spec,
          page_url: window.location.pathname,
          ...getAttribution(),
        },
        hp,
      );
      track('generate_lead', { form: 'rfi', rfi_category: categorySlug, rfi_need: need || '' });
      track('rfi_submit', { rfi_category: categorySlug });
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="cs-card">
        <h2 className="cs-h">Request received</h2>
        <p className="cs-p">Thanks. We will review your specs and send back product and pricing information.</p>
      </div>
    );
  }

  return (
    <form className="cs-form cs-card" onSubmit={onSubmit} onFocus={onStart}>
      <p className="cs-eyebrow">{config.label}</p>
      {config.hero && <p className="cs-p">{config.hero}</p>}

      {guided && (
        <fieldset className="cs-needs">
          <legend>What do you need?</legend>
          <div className="cs-grid" style={{ '--cols': Math.min(config.needs.length, 4) }}>
            {config.needs.map((n) => (
              <button
                type="button"
                key={n.id}
                className={`cs-need ${need === n.id ? 'is-active' : ''}`}
                onClick={() => {
                  setNeed(n.id);
                  track('rfi_need_select', { rfi_category: categorySlug, rfi_need: n.id });
                }}
              >
                <strong>{n.label}</strong>
                <span>{n.description}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {(!guided || need) && (
        <>
          {mainFields.map((f) => <Field key={f.name} f={f} value={spec[f.name]} onChange={setSpecField} />)}
          {moreFields.length > 0 && (
            <details>
              <summary>More details (optional)</summary>
              {moreFields.map((f) => <Field key={f.name} f={f} value={spec[f.name]} onChange={setSpecField} />)}
            </details>
          )}

          <div className="cs-form-grid">
            <div className="cs-form-group"><label htmlFor="rfi-name">Name *</label><input id="rfi-name" required value={contact.name} onChange={setContactField('name')} /></div>
            <div className="cs-form-group"><label htmlFor="rfi-company">Company *</label><input id="rfi-company" required value={contact.company} onChange={setContactField('company')} /></div>
            <div className="cs-form-group"><label htmlFor="rfi-email">Work email *</label><input id="rfi-email" type="email" required value={contact.email} onChange={setContactField('email')} /></div>
            <div className="cs-form-group"><label htmlFor="rfi-phone">Phone</label><input id="rfi-phone" type="tel" value={contact.phone} onChange={setContactField('phone')} /></div>
            <div className="cs-form-group">
              <label htmlFor="rfi-country">Country *</label>
              <select id="rfi-country" required value={contact.country} onChange={setContactField('country')}>
                <option value="">Select…</option>
                <option>United States</option><option>Canada</option><option>Mexico</option>
                <option>European Union</option><option>Other</option>
              </select>
            </div>
            <div className="cs-form-group"><label htmlFor="rfi-qty">Quantity</label><input id="rfi-qty" placeholder="e.g. 500 pcs/year" value={contact.quantity} onChange={setContactField('quantity')} /></div>
            <div className="cs-form-group"><label htmlFor="rfi-timeline">Timeline</label><input id="rfi-timeline" placeholder="e.g. prototype in Q2" value={contact.timeline} onChange={setContactField('timeline')} /></div>
          </div>
          <div className="cs-form-group"><label htmlFor="rfi-notes">Notes</label><textarea id="rfi-notes" rows={4} value={contact.notes} onChange={setContactField('notes')} /></div>
          <Honeypot value={hp} onChange={setHp} />
          <p className="cs-small">* Required. See our <a href="/privacy/">privacy policy</a>.</p>
          <button className="cs-btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send request'}</button>
          {state === 'error' && <p className="cs-error">Something went wrong. Please try again.</p>}
        </>
      )}
    </form>
  );
}
