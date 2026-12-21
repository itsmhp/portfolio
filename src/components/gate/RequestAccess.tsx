import { useId, useState } from 'react';
import './gate.css';
import './request.css';

type Fields = { name: string; company: string; linkedin: string; message: string; website: string };
type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

const empty: Fields = { name: '', company: '', linkedin: '', message: '', website: '' };

export default function RequestAccess() {
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [state, setState] = useState<State>({ kind: 'idle' });
  const id = useId();

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const local: typeof errors = {};
    if (f.name.trim().length < 2) local.name = 'Enter your name.';
    if (!/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(f.linkedin.trim()))
      local.linkedin = 'Enter your LinkedIn profile URL, starting with https://linkedin.com/';
    if (f.message.trim().length < 10) local.message = 'Tell me in a sentence why you would like to reach me.';
    setErrors(local);
    if (Object.keys(local).length) {
      const first = Object.keys(local)[0];
      (document.getElementById(`${id}-${first}`) as HTMLElement | null)?.focus();
      return;
    }
    setState({ kind: 'sending' });
    try {
      const r = await fetch('/api/request-access', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok) {
        setState({ kind: 'sent' });
        setF(empty);
        return;
      }
      if (data.fields) setErrors(data.fields);
      setState({
        kind: 'error',
        message:
          r.status === 503
            ? 'Requests are not switched on yet. Message me on LinkedIn instead.'
            : data.message ?? 'The request did not go through. Try again in a minute.',
      });
    } catch {
      setState({ kind: 'error', message: 'Could not reach the server. Check your connection and try again.' });
    }
  };

  if (state.kind === 'sent') {
    return (
      <div className="req-done" role="status">
        <p className="req-done-title">Request sent.</p>
        <p>I read every request myself. If it fits, I will send you a code through LinkedIn.</p>
        <button type="button" className="gate-link" onClick={() => setState({ kind: 'idle' })}>
          Send another request
        </button>
      </div>
    );
  }

  const field = (k: 'name' | 'company' | 'linkedin', label: string, opts: { optional?: boolean; type?: string; auto?: string; placeholder?: string } = {}) => (
    <div className="req-field">
      <label htmlFor={`${id}-${k}`}>
        {label}
        {opts.optional && <span className="opt"> (optional)</span>}
      </label>
      <input
        id={`${id}-${k}`}
        type={opts.type ?? 'text'}
        value={f[k]}
        onChange={set(k)}
        autoComplete={opts.auto}
        placeholder={opts.placeholder}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${id}-${k}-err` : undefined}
      />
      {errors[k] && <p id={`${id}-${k}-err`} className="req-err">{errors[k]}</p>}
    </div>
  );

  return (
    <form className="req" onSubmit={send} noValidate>
      {field('name', 'Your name', { auto: 'name', placeholder: 'Your Name' })}
      {field('company', 'Company or team', { optional: true, auto: 'organization' })}
      {field('linkedin', 'Your LinkedIn profile', { type: 'url', auto: 'url', placeholder: 'https://linkedin.com/in/your-name' })}
      <div className="req-field">
        <label htmlFor={`${id}-message`}>Why you would like to reach me</label>
        <textarea
          id={`${id}-message`}
          rows={4}
          value={f.message}
          onChange={set('message')}
          maxLength={1000}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${id}-message-err` : undefined}
        />
        {errors.message && <p id={`${id}-message-err`} className="req-err">{errors.message}</p>}
      </div>
      {/* Honeypot: hidden from people and screen readers, filled only by bots */}
      <div className="req-hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
      </div>
      {state.kind === 'error' && (
        <p className="req-err req-err-top" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" className="gate-btn" disabled={state.kind === 'sending'}>
        {state.kind === 'sending' ? 'Sending request' : 'Send request'}
      </button>
    </form>
  );
}
