'use client';

import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';

type Props = { guide: string; name: string; wickUrl: string; initialToken: string; logout: boolean };

const STORAGE_PREFIX = 'wick:';

const colors = {
  paper: '#141210',
  card: '#231f1b',
  line: '#2a2520',
  ink: '#f0ebe0',
  muted: '#b3a99f',
  gold: '#b08d57',
  ember: '#c9a46a',
  error: '#d98a72',
};

const CHANGE_EVENT = 'wick-login-change';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function saveToken(guide: string, token: string | null) {
  try {
    if (token) window.localStorage.setItem(STORAGE_PREFIX + guide, token);
    else window.localStorage.removeItem(STORAGE_PREFIX + guide);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function readSaved(guide: string): string {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + guide) || '';
  } catch {
    return '';
  }
}

export default function WickLogin({ guide, name, wickUrl, initialToken, logout }: Props) {
  // The saved login on this phone. null while the page is still loading.
  // The cookie (read on the server) is the main record; this phone's storage is a backup.
  const stored = useSyncExternalStore(subscribe, () => readSaved(guide), () => null);
  const token = logout ? stored : initialToken || stored;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // gothicwalks.com/wick/<name>?logout forgets this phone's login.
    if (logout) {
      saveToken(guide, null);
      fetch(`/api/wick-login?guide=${encodeURIComponent(guide)}`, { method: 'DELETE' }).catch(() => {});
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [guide, logout]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/wick-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guide, code: code.trim() }),
      });
      const data: { ok?: boolean; token?: string; error?: string } = await res.json();
      if (data.ok && data.token) {
        saveToken(guide, data.token);
      } else {
        setError(data.error || 'That code doesn\u2019t match.');
        setCode('');
      }
    } catch {
      setError('Could not reach WICK. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  const frame = {
    position: 'fixed' as const,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    background: colors.paper,
  };

  if (token === null) return <div style={frame} />;

  if (token) {
    return (
      <div style={frame}>
        <iframe
          src={`${wickUrl}?g=${encodeURIComponent(token)}`}
          title="WICK"
          allow="clipboard-write"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...frame,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        fontFamily: 'var(--font-garamond), Georgia, serif',
        color: colors.ink,
      }}
    >
      <form
        onSubmit={submit}
        style={{ width: '100%', maxWidth: 340, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}
      >
        <svg viewBox="0 0 34 46" width="34" height="46" aria-hidden="true"
          style={{ filter: 'drop-shadow(0 0 10px rgba(201,164,106,.45))' }}>
          <path d="M17 2 C21 9 22 13 17 19 C12 13 13 9 17 2 Z" fill="#e7c98f" />
          <path d="M17 7 C19 11 19 14 17 17 C15 14 15 11 17 7 Z" fill="#fff4dc" />
          <line x1="17" y1="19" x2="17" y2="22" stroke="#3a2f22" strokeWidth="1.4" />
          <rect x="11" y="22" width="12" height="16" rx="1.5" fill="none" stroke={colors.gold} strokeWidth="1.4" />
          <ellipse cx="17" cy="40.5" rx="14" ry="3" fill="none" stroke={colors.gold} strokeWidth="1.4" />
        </svg>
        <div style={{ fontFamily: 'var(--font-playfair), Georgia, serif', fontSize: 34, letterSpacing: '0.38em', paddingLeft: '0.38em' }}>
          WICK
        </div>
        <div style={{ fontFamily: 'Arial, sans-serif', fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.muted }}>
          Walk Info &amp; Calendar Keeper
        </div>
        <div style={{ fontStyle: 'italic', color: colors.muted, fontSize: 22, marginTop: 10, textAlign: 'center' }}>
          Welcome, {name}. Enter your code.
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={8}
          aria-label="Your WICK code"
          autoFocus
          style={{
            width: '100%',
            textAlign: 'center',
            fontFamily: 'var(--font-playfair), Georgia, serif',
            fontSize: 34,
            letterSpacing: '0.4em',
            padding: '12px 0 12px 0.4em',
            background: colors.card,
            color: colors.ink,
            border: `1px solid ${error ? colors.error : colors.line}`,
            borderRadius: 10,
            outline: 'none',
          }}
        />
        {error ? <div style={{ color: colors.error, fontSize: 19, textAlign: 'center' }}>{error}</div> : null}
        <button
          type="submit"
          disabled={busy || !code.trim()}
          style={{
            width: '100%',
            padding: '13px 16px',
            borderRadius: 8,
            border: `1px solid ${colors.gold}`,
            background: colors.gold,
            color: colors.paper,
            fontFamily: 'Arial, sans-serif',
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            opacity: busy || !code.trim() ? 0.5 : 1,
          }}
        >
          {busy ? 'Lighting the lamp\u2026' : 'Enter'}
        </button>
        <div style={{ color: colors.muted, fontSize: 17, textAlign: 'center', marginTop: 14, lineHeight: 1.45 }}>
          Tip: save WICK to your home screen. On iPhone, tap Safari&rsquo;s <b>Share</b> button, then <b>Add to Home Screen</b>.
          On Android, tap Chrome&rsquo;s <b>&#8942;</b> menu, then <b>Add to Home screen</b>.
        </div>
        <div style={{ fontStyle: 'italic', color: '#6a6158', marginTop: 10, fontSize: 19 }}>Keep the night alive.</div>
      </form>
    </div>
  );
}
