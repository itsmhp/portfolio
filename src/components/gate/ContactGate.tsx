import { useCallback, useEffect, useId, useRef, useState } from 'react';
import './gate.css';
import { BorderBeam } from 'border-beam'; // libraries.dev
import { Tooltip } from '@/components/arc/tooltip/tooltip'; // Arc UI
import '@/styles/ui.css';

// Kunci kode 6 angka. Data asli tidak ada di HTML: hanya diambil dari /api/private setelah kode benar.
// Nilai yang diblur di bawah adalah nilai PALSU (lihat docs/03-data-sensitif.md).

type Contact = { phone?: string; whatsapp?: string; personalEmail?: string };
type Status =
  | { kind: 'checking' }
  | { kind: 'locked' }
  | { kind: 'entering' }
  | { kind: 'verifying' }
  | { kind: 'opening'; contact: Contact; cv: boolean }
  | { kind: 'unlocked'; contact: Contact; cv: boolean }
  | { kind: 'offline'; message: string };

const FAKE = { phone: '+62 812 0000 0000', email: 'name@example.com', cv: 'Hanif-Pratama-CV.pdf' };

const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function waLink(n: string) {
  return `https://wa.me/${n.replace(/\D/g, '')}`;
}

export default function ContactGate({ requestHref }: { requestHref?: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'checking' });
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const openBtn = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const errId = useId();

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/private', { credentials: 'same-origin', cache: 'no-store' });
      if (r.status === 503) {
        setStatus({ kind: 'offline', message: 'Access codes are not switched on yet. Message me on LinkedIn instead.' });
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      if (data.unlocked) setStatus({ kind: 'unlocked', contact: data.contact ?? {}, cv: Boolean(data.cv) });
      else setStatus({ kind: 'locked' });
    } catch {
      setStatus({ kind: 'offline', message: 'Could not reach the server, so the locked details stay hidden. Reload the page to try again.' });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Countdown when the server asks to wait
  useEffect(() => {
    if (wait <= 0) return;
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearInterval(t);
  }, [wait > 0]);

  useEffect(() => {
    if (status.kind === 'entering') boxes.current[0]?.focus();
  }, [status.kind]);

  const submit = async (code: string) => {
    setStatus({ kind: 'verifying' });
    setError('');
    try {
      const r = await fetch('/api/unlock', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(data.message ?? 'That code does not work.');
        if (data.retryAfter) setWait(Number(data.retryAfter));
        setDigits(Array(6).fill(''));
        setStatus({ kind: 'entering' });
        return;
      }
      const p = await fetch('/api/private', { credentials: 'same-origin', cache: 'no-store' }).then((x) => x.json());
      const next = { contact: p.contact ?? {}, cv: Boolean(p.cv) };
      if (reducedMotion()) setStatus({ kind: 'unlocked', ...next });
      else {
        setStatus({ kind: 'opening', ...next });
        setTimeout(() => setStatus({ kind: 'unlocked', ...next }), 900);
      }
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
      setStatus({ kind: 'entering' });
    }
  };

  const setAt = (i: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (error && wait === 0) setError('');
    if (!clean) {
      const next = [...digits];
      next[i] = '';
      setDigits(next);
      return;
    }
    // Typing or pasting several digits fills the boxes from here on
    const next = [...digits];
    for (let k = 0; k < clean.length && i + k < 6; k++) next[i + k] = clean[k];
    setDigits(next);
    const filled = Math.min(5, i + clean.length);
    boxes.current[filled]?.focus();
    if (next.every((d) => d) && wait === 0) submit(next.join(''));
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = '';
      setDigits(next);
      boxes.current[i - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight' && i < 5) boxes.current[i + 1]?.focus();
    else if (e.key === 'Escape') {
      setStatus({ kind: 'locked' });
      setError('');
      requestAnimationFrame(() => openBtn.current?.focus());
    }
  };

  const lockAgain = async () => {
    await fetch('/api/unlock', { method: 'DELETE', credentials: 'same-origin' }).catch(() => {});
    setDigits(Array(6).fill(''));
    setStatus({ kind: 'locked' });
    requestAnimationFrame(() => openBtn.current?.focus());
  };

  const open = status.kind === 'opening' || status.kind === 'unlocked';
  const real = open ? status : null;
  const filledCount = digits.filter(Boolean).length;

  return (
    <div className={`gate gate-${status.kind}`} aria-labelledby={titleId}>
      <h3 id={titleId} className="gate-title">
        <span className="gate-lock" aria-hidden="true" />
        {open ? 'Contact details' : 'Locked details'}
      </h3>

      <dl className="gate-list" aria-busy={status.kind === 'checking'}>
        <div>
          <dt>Phone and WhatsApp</dt>
          <dd>
            {real ? (
              real.contact.phone ? (
                <span className="real">
                  <a href={`tel:${real.contact.phone.replace(/[^\d+]/g, '')}`}>{real.contact.phone}</a>
                  {(real.contact.whatsapp || real.contact.phone) && (
                    <a className="sub" href={waLink(real.contact.whatsapp || real.contact.phone)} target="_blank" rel="noopener noreferrer">
                      Open in WhatsApp
                    </a>
                  )}
                </span>
              ) : (
                <span className="real muted">Not shared with this code</span>
              )
            ) : (
              <Hidden fake={FAKE.phone} />
            )}
          </dd>
        </div>
        <div>
          <dt>Personal email</dt>
          <dd>
            {real ? (
              real.contact.personalEmail ? (
                <a className="real" href={`mailto:${real.contact.personalEmail}`}>{real.contact.personalEmail}</a>
              ) : (
                <span className="real muted">Not shared with this code</span>
              )
            ) : (
              <Hidden fake={FAKE.email} />
            )}
          </dd>
        </div>
        <div>
          <dt>Full CV, PDF</dt>
          <dd>
            {real ? (
              real.cv ? (
                <a className="real" href="/api/private/cv" download>Download the full CV</a>
              ) : (
                <span className="real muted">
                  Not uploaded yet. <a href="/cv">See the one-page CV</a>
                </span>
              )
            ) : (
              <Hidden fake={FAKE.cv} />
            )}
          </dd>
        </div>
      </dl>

      {status.kind === 'checking' && <p className="gate-note" role="status">Checking whether this browser is already unlocked.</p>}

      {status.kind === 'offline' && (
        <p className="gate-note" role="status">{status.message}</p>
      )}

      {status.kind === 'locked' && (
        <div className="gate-actions">
          <button ref={openBtn} type="button" className="gate-btn" onClick={() => setStatus({ kind: 'entering' })}>
            Enter access code
          </button>
          <p className="gate-note">
            No code yet?{' '}
            <a href={requestHref ?? '#request'}>Ask me for one</a>. Each code is made for one person and expires.
          </p>
        </div>
      )}

      {(status.kind === 'entering' || status.kind === 'verifying' || status.kind === 'opening') && (
        <form
          className="code-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (digits.every(Boolean) && wait === 0) submit(digits.join(''));
          }}
        >
          <BorderBeam
            active={status.kind === 'verifying'}
            colorVariant="ocean"
            theme={document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}
          >
          <fieldset disabled={status.kind !== 'entering'} aria-describedby={error ? errId : undefined}>
            <legend>Access code, 6 digits</legend>
            <div className={error ? 'boxes is-shaking' : 'boxes'} style={{ ['--fill' as string]: open ? 6 : filledCount }}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  value={d}
                  onChange={(e) => setAt(i, e.target.value)}
                  onKeyDown={(e) => onKey(i, e)}
                  onPaste={(e) => {
                    e.preventDefault();
                    setAt(i, e.clipboardData.getData('text'));
                  }}
                  onFocus={(e) => e.target.select()}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  pattern="[0-9]*"
                  maxLength={6}
                  aria-label={`Digit ${i + 1} of 6`}
                  aria-invalid={Boolean(error)}
                />
              ))}
              <span className="track" aria-hidden="true">
                <span className="track-head" />
              </span>
            </div>
          </fieldset>
          </BorderBeam>
          <p id={errId} className="gate-error" role="alert">
            {error}
            {wait > 0 && ` Try again in ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}.`}
          </p>
          <div className="code-row">
            <button type="submit" className="gate-btn" disabled={status.kind !== 'entering' || filledCount < 6 || wait > 0}>
              {status.kind === 'verifying' ? 'Checking code' : status.kind === 'opening' ? 'Unlocked' : 'Unlock'}
            </button>
            <button
              type="button"
              className="gate-link"
              onClick={() => {
                setStatus({ kind: 'locked' });
                setError('');
                requestAnimationFrame(() => openBtn.current?.focus());
              }}
              disabled={status.kind !== 'entering'}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {status.kind === 'unlocked' && (
        <div className="gate-actions">
          <p className="gate-note" role="status">Unlocked in this browser for 24 hours. Please keep these details to yourself.</p>
          <Tooltip content="Hides these details in this browser until the code is entered again.">
            <button type="button" className="gate-link" onClick={lockAgain}>
              Lock again
            </button>
          </Tooltip>
        </div>
      )}
    </div>
  );
}

function Hidden({ fake }: { fake: string }) {
  return (
    <>
      <span className="blur" aria-hidden="true">{fake}</span>
      <span className="visually-hidden">Hidden until unlocked</span>
    </>
  );
}
