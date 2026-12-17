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

export function Guestbook({ embedded = false }: { embedded?: boolean }) {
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

  const visibleEntries = embedded ? entries.slice(0, 6) : entries;

  return (
    <div>
      {!embedded && (
        <>
          <p className="eyebrow">sign the wall</p>
          <h1 className="display-heading" style={{ marginBottom: '0.55rem' }}>
            Guestbook
          </h1>
          <p className="hero-copy" style={{ marginBottom: '1.5rem' }}>
            Dropped by from a link or just poking around? Leave a quick hello for
            everyone else who visits.
          </p>
        </>
      )}

      <div className="guestbook-grid">
        <form className="guestbook-form" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h3 className="feature-card-title">Leave a note</h3>
            <p className="feature-card-desc" style={{ fontSize: '13px', lineHeight: '20px' }}>
              Say hello, share an anagram you found, or tell me what you&apos;re building.
            </p>
          </div>

          <label>
            <span className="field-label">Your name</span>
            <input
              id={embedded ? 'home-gb-name' : 'gb-name'}
              className="input"
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Clara from Portland"
              required
            />
          </label>

          <label>
            <span className="field-label">
              Message ({280 - message.length} left)
            </span>
            <textarea
              id={embedded ? 'home-gb-message' : 'gb-message'}
              className="textarea"
              rows={3}
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a short note..."
              required
            />
          </label>

          {/* Hidden honeypot field to catch basic spam bots */}
          <div style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor={embedded ? 'home-gb-website' : 'gb-website'}>Website</label>
            <input
              id={embedded ? 'home-gb-website' : 'gb-website'}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {error && (
            <div className="status-banner status-banner-error">{error}</div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              paddingTop: '4px',
            }}
          >
            <span className="section-meta" style={{ color: 'var(--secondary)' }}>
              {mode === 'cloudflare'
                ? 'stored in kv'
                : mode === 'loading'
                  ? 'connecting…'
                  : 'local preview'}
            </span>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || mode === 'loading'}
            >
              {submitting ? 'Signing…' : 'Sign Guestbook'}
            </button>
          </div>
        </form>

        <section aria-label="Guestbook entries" className="guestbook-entries">
          {mode === 'loading' ? (
            <div className="guestbook-entry">
              <p className="guestbook-message">Loading guestbook…</p>
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="guestbook-entry">
              <p className="guestbook-message">
                No notes yet—be the first to sign!
              </p>
            </div>
          ) : (
            visibleEntries.map((entry) => (
              <article key={entry.id} className="guestbook-entry">
                <header className="guestbook-entry-header">
                  <h3 className="guestbook-name">{entry.name}</h3>
                  <span className="guestbook-date">
                    {formatTimestamp(entry.createdAt)}
                  </span>
                </header>
                <p className="guestbook-message">{entry.message}</p>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
