import { Link } from 'react-router-dom';
import { formatDate, musings } from '../lib/musings';

export function Musings() {
  return (
    <div>
      <p className="eyebrow">notebook</p>
      <h1 style={{ fontSize: 'clamp(1.85rem, 4.5vw, 2.5rem)', marginBottom: '0.6rem' }}>
        Musings
      </h1>
      <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: '1.75rem', maxWidth: '58ch' }}>
        Short essays, notes, and stray thoughts. To publish a new post, drop a{' '}
        <code>.md</code> file into <code>src/content/musings/</code>.
      </p>

      <div className="musing-list">
        {musings.map((post) => (
          <Link
            key={post.slug}
            to={`/musings/${post.slug}`}
            className="musing-row retro-card retro-card-interactive"
          >
            <div className="musing-meta">
              <span>{formatDate(post.date)}</span>
              {post.tags.map((tag) => (
                <span key={tag} className="pill">
                  #{tag}
                </span>
              ))}
            </div>
            <h2 className="musing-title">{post.title}</h2>
            <p className="musing-summary">{post.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
