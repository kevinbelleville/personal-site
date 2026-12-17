import { Link } from 'react-router-dom';
import { formatDate, musings } from '../lib/musings';
import { LetterToy } from '../projects/letter-toy/LetterToy';
import { Guestbook } from './Guestbook';

function estimateReadMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const MUSING_CARD_THEMES = [
  { hoverClass: 'feature-card-peach', pillClass: 'pill-sage' },
  { hoverClass: 'feature-card-lavender', pillClass: 'pill-lavender' },
  { hoverClass: 'feature-card-buttercream-hover', pillClass: 'pill-buttercream' },
];

export function Home() {
  const recentMusings = musings.slice(0, 3);

  return (
    <div className="home-stack">
      {/* Hero / Intro */}
      <section aria-labelledby="intro-heading" className="hero-section">
        <div className="hero-badge">
          <span className="status-dot" aria-hidden="true" />
          <span>react · typescript · cloudflare workers</span>
        </div>

        <h1 id="intro-heading" className="display-heading">
          A quiet corner for small browser apps, essays, and notes.
        </h1>

        <p className="hero-copy">
          I&apos;m Kevin Belleville. I like building lightweight client-side toys
          that open in a blink, writing Markdown-driven musings, and keeping a
          tiny live guestbook at the edge.
        </p>
      </section>

      {/* Section 1: Client-side Browser Apps */}
      <section id="apps" aria-labelledby="apps-heading" className="home-section">
        <div className="section-bar">
          <h2 id="apps-heading" className="section-heading">
            Browser Apps
          </h2>
          <span className="section-meta">01 · client-side tools</span>
        </div>

        <LetterToy embedded />

        <div className="three-col-grid">
          <a
            href="/photos/"
            className="feature-card feature-card-buttercream"
          >
            <div className="feature-card-top">
              <div className="feature-card-meta">
                <span className="feature-card-kicker">darkroom</span>
                <span
                  className="pill"
                  style={{
                    background: 'var(--surface-container-lowest)',
                    color: 'var(--on-surface)',
                  }}
                >
                  4×6 &amp; polaroid
                </span>
              </div>
              <h3 className="feature-card-title">Photos Roll</h3>
              <p className="feature-card-desc">
                Flip 4×6 and Polaroid prints, write notes on the front or back,
                spread them across the desk, or slide 35mm negatives.
              </p>
            </div>
            <span className="feature-card-cta">
              Open Film Envelopes <span aria-hidden="true">→</span>
            </span>
          </a>

          <a
            href="/phrase-chain/"
            className="feature-card feature-card-peach"
          >
            <div className="feature-card-top">
              <div className="feature-card-meta">
                <span className="feature-card-kicker">daily puzzle</span>
                <span className="pill pill-peach">word ladder</span>
              </div>
              <h3 className="feature-card-title">Phrase Chain</h3>
              <p className="feature-card-desc">
                Bridge everyday words in five minutes where every adjacent pair
                forms a common compound phrase.
              </p>
            </div>
            <span className="feature-card-cta">
              Play Phrase Chain <span aria-hidden="true">→</span>
            </span>
          </a>

          <a
            href="/redacted-chart/"
            className="feature-card feature-card-lavender"
          >
            <div className="feature-card-top">
              <div className="feature-card-meta">
                <span className="feature-card-kicker">daily issue</span>
                <span className="pill pill-lavender">data puzzle</span>
              </div>
              <h3 className="feature-card-title">Redacted Chart</h3>
              <p className="feature-card-desc">
                Study the curves, years, and magnitudes to un-redact the chart
                headline, axis, and legend series.
              </p>
            </div>
            <span className="feature-card-cta">
              Play Redacted Chart <span aria-hidden="true">→</span>
            </span>
          </a>
        </div>
      </section>

      {/* Section 2: Markdown-Driven Musings */}
      <section id="musings" aria-labelledby="musings-heading" className="home-section">
        <div className="section-bar">
          <h2 id="musings-heading" className="section-heading">
            Musings
          </h2>
          <Link to="/musings" className="section-meta" style={{ textDecoration: 'none' }}>
            02 · markdown essays →
          </Link>
        </div>

        <div className="three-col-grid">
          {recentMusings.map((post, idx) => {
            const theme = MUSING_CARD_THEMES[idx % MUSING_CARD_THEMES.length];
            const mins = estimateReadMinutes(post.body);
            return (
              <Link
                key={post.slug}
                to={`/musings/${post.slug}`}
                className={`feature-card ${theme.hoverClass}`}
              >
                <div className="feature-card-top">
                  <div className="feature-card-meta">
                    <span className="feature-card-kicker">{formatDate(post.date)}</span>
                    <span className={`pill ${theme.pillClass}`}>{mins} min</span>
                  </div>
                  <h3 className="feature-card-title">{post.title}</h3>
                  <p className="feature-card-desc">{post.summary}</p>
                </div>
                <span className="feature-card-cta">
                  Read Musing <span aria-hidden="true">→</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 3: Live Cloudflare KV Guestbook */}
      <section id="guestbook" aria-labelledby="guestbook-heading" className="home-section">
        <div className="section-bar">
          <h2 id="guestbook-heading" className="section-heading">
            Guestbook
          </h2>
          <span className="section-meta">
            <span className="status-dot" aria-hidden="true" />
            <span>03 · cloudflare kv · live</span>
          </span>
        </div>

        <Guestbook embedded />
      </section>
    </div>
  );
}
