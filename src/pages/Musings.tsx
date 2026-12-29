import { Link } from 'react-router-dom';
import { estimateReadMinutes, formatDate } from '../lib/musings';
import { useMusings } from '../lib/musingsContext';
import { usePageMeta } from '../lib/usePageMeta';

const INTRO = 'Short essays, notes, and stray thoughts.';

const CARD_HOVER_CLASSES = [
  'feature-card-peach',
  'feature-card-lavender',
  'feature-card-buttercream',
];

export function Musings() {
  const { allMusings, storageMode } = useMusings();
  usePageMeta('Musings', INTRO);

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1 className="display-heading">Musings</h1>
        <p className="hero-copy">{INTRO}</p>
      </header>

      {storageMode === 'loading' ? (
        <p className="section-meta" role="status">Loading…</p>
      ) : allMusings.length === 0 ? (
        <div className="editorial-card message-card">
          <h2 className="feature-card-title">Nothing here just yet</h2>
          <p className="feature-card-desc">
            I haven&rsquo;t published any musings. In the meantime, have a play
            with something I&rsquo;ve made.
          </p>
          <Link to="/projects" className="btn btn-primary">
            See projects →
          </Link>
        </div>
      ) : (
        <div className="two-col-grid">
          {allMusings.map((post, idx) => (
            <Link
              key={post.slug}
              to={`/musings/${post.slug}`}
              className={`feature-card ${CARD_HOVER_CLASSES[idx % CARD_HOVER_CLASSES.length]}`}
            >
              <div className="feature-card-top">
                <span className="section-meta">
                  {formatDate(post.date)} · {estimateReadMinutes(post.body)} min read
                </span>
                <h2 className="feature-card-title">{post.title}</h2>
                <p className="feature-card-desc">{post.summary}</p>
              </div>
              <div className="tag-row">
                {post.tags.map((tag) => (
                  <span key={tag} className="pill">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
