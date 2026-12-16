import { FormEvent, useEffect, useState } from 'react';

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

type StorageMode = 'loading' | 'cloudflare' | 'local';

const LOCAL_STORAGE_KEY = 'personal_site_guestbook_local_v1';

const SEED_ENTRIES: GuestbookEntry[] = [
  {
    id: 'seed-1',
    name: 'Host',
    message:
      'Welcome to the guestbook! Leave a note, say hi, or drop your favorite pangram.',
    createdAt: '2026-12-15T18:00:00.000Z',
  },
];

function loadLocalEntries(): GuestbookEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return SEED_ENTRIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_ENTRIES;
  } catch {
    return SEED_ENTRIES;
  }
}

function saveLocalEntries(entries: GuestbookEntry[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore quota/storage errors in private browsing.
  }
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function Guestbook() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [mode, setMode] = useState<StorageMode>('loading');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('/api/guestbook', {
          headers: { Accept: 'application/json' },
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { entries?: GuestbookEntry[] };
          if (!cancelled) {
            setEntries(data.entries ?? []);
            setMode('cloudflare');
          }
          return;
        }
      } catch {
        // Fall through to local preview mode when running plain Vite dev.
      }

      if (!cancelled) {
        setEntries(loadLocalEntries());
        setMode('local');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedMessage) {
      setError('Please enter both your name and a message.');
      return;
    }

    setSubmitting(true);

    if (mode === 'cloudflare') {
      try {
        const res = await fetch('/api/guestbook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            message: trimmedMessage,
            website: honeypot,
          }),
        });
        const data = (await res.json()) as {
          entries?: GuestbookEntry[];
          error?: string;
        };

        if (!res.ok) {
          setError(data.error || 'Could not save your note. Please try again.');
        } else {
          if (data.entries) setEntries(data.entries);
          setName('');
          setMessage('');
        }
      } catch {
        setError('Network error while signing the guestbook.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Local preview fallback (plain `npm run dev` without Cloudflare KV)
    const nextEntry: GuestbookEntry = {
      id: `local-${Date.now()}`,
      name: trimmedName.slice(0, 40),
      message: trimmedMessage.slice(0, 280),
      createdAt: new Date().toISOString(),
    };
    const nextEntries = [nextEntry, ...entries].slice(0, 100);
    setEntries(nextEntries);
    saveLocalEntries(nextEntries);
    setName('');
    setMessage('');
    setSubmitting(false);
  }

  return (
    <div>
      <p className="eyebrow">sign the wall</p>
      <h1 style={{ fontSize: 'clamp(1.85rem, 4.5vw, 2.5rem)', marginBottom: '0.55rem' }}>
        Guestbook
      </h1>
      <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: '1.25rem', maxWidth: '58ch' }}>
        Dropped by from a link or just poking around? Leave a quick hello for
        everyone else who visits.
      </p>

      {mode === 'local' && (
        <div className="status-banner" style={{ marginBottom: '1.25rem' }}>
          local preview mode — entries are stored in your browser until run with
          Wrangler or deployed to Cloudflare Workers.
        </div>
      )}

      {mode === 'cloudflare' && (
        <div style={{ marginBottom: '1.25rem' }}>
          <span className="pill pill-success">● connected to cloudflare kv</span>
        </div>
      )}

      <div className="guestbook-layout">
        <form className="retro-card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
            Leave a note
          </h2>

          <div style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="gb-name" className="field-label">
              your name
            </label>
            <input
              id="gb-name"
              className="input"
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aunt Linda"
              required
            />
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="gb-message" className="field-label">
              message ({280 - message.length} left)
            </label>
            <textarea
              id="gb-message"
              className="textarea"
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Say hi, recommend a book, or brag about an anagram..."
              required
            />
          </div>

          {/* Hidden honeypot field to catch basic spam bots */}
          <div style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor="gb-website">Website</label>
            <input
              id="gb-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {error && (
            <div
              className="status-banner status-banner-error"
              style={{ marginBottom: '0.85rem' }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || mode === 'loading'}
          >
            {submitting ? 'Signing...' : 'Sign Guestbook'}
          </button>
        </form>

        <section aria-label="Guestbook entries">
          <div className="section-header">
            <h2>Recent Notes</h2>
            <span className="pill">{entries.length} total</span>
          </div>

          {mode === 'loading' ? (
            <div className="retro-card">
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Loading guestbook...
              </p>
            </div>
          ) : entries.length === 0 ? (
            <div className="retro-card">
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                No notes yet—be the first to sign!
              </p>
            </div>
          ) : (
            <div className="guestbook-entries">
              {entries.map((entry) => (
                <article key={entry.id} className="retro-card">
                  <div className="guestbook-entry-header">
                    <span className="guestbook-name">{entry.name}</span>
                    <span className="guestbook-date">
                      {formatTimestamp(entry.createdAt)}
                    </span>
                  </div>
                  <p className="guestbook-message">{entry.message}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
