import { Link, useParams } from 'react-router-dom';
import { MarkdownContent } from '../components/MarkdownContent';
import { formatDate, getMusingBySlug } from '../lib/musings';

export function MusingDetail() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getMusingBySlug(slug) : undefined;

  if (!post) {
    return (
      <div className="retro-card">
        <p className="eyebrow">404</p>
        <h1 style={{ marginBottom: '0.75rem' }}>Musing not found</h1>
        <p style={{ color: 'var(--muted)' }}>
          That entry might have moved or been renamed.
        </p>
        <Link to="/musings" className="btn">
          ← Back to Musings
        </Link>
      </div>
    );
  }

  return (
    <article className="prose">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/musings" className="btn btn-sm">
          ← All Musings
        </Link>
      </div>

      <div className="musing-meta">
        <span>{formatDate(post.date)}</span>
        {post.tags.map((tag) => (
          <span key={tag} className="pill">
            #{tag}
          </span>
        ))}
      </div>

      <h1>{post.title}</h1>
      <p style={{ color: 'var(--muted)', fontSize: '1.08rem', marginBottom: '1.75rem' }}>
        {post.summary}
      </p>

      <div className="retro-card">
        <MarkdownContent content={post.body} />
      </div>
    </article>
  );
}
