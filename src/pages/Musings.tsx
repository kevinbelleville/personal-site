import { Link } from 'react-router-dom';
import { formatDate, musings } from '../lib/musings';

function estimateReadMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const CARD_THEMES = [
  { hoverClass: 'feature-card-peach', pillClass: 'pill-sage' },
  { hoverClass: 'feature-card-lavender', pillClass: 'pill-lavender' },
  { hoverClass: 'feature-card-buttercream-hover', pillClass: 'pill-buttercream' },
];

export function Musings() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '62ch' }}>
        <p className="eyebrow" style={{ margin: 0 }}>notebook · markdown essays</p>
        <h1 className="display-heading">Musings</h1>
        <p className="hero-copy">
          Short essays, notes, and stray thoughts. To publish a new post, drop a{' '}
          <code>.md</code> file into <code>src/content/musings/</code>.
        </p>
      </header>

      <div className="two-col-grid">
        {musings.map((post, idx) => {
          const theme = CARD_THEMES[idx % CARD_THEMES.length];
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
                  <span className={`pill ${theme.pillClass}`}>{mins} min read</span>
                </div>
                <h2 className="feature-card-title">{post.title}</h2>
                <p className="feature-card-desc">{post.summary}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {post.tags.map((tag) => (
                    <span key={tag} className="pill">
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="feature-card-cta">
                  Read Musing <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
