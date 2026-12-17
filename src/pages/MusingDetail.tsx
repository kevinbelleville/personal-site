import { Link, useParams } from 'react-router-dom';
import { MarkdownContent } from '../components/MarkdownContent';
import { formatDate, getMusingBySlug, musings } from '../lib/musings';

function estimateReadMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function MusingDetail() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getMusingBySlug(slug) : undefined;

  if (!post) {
    return (
      <div className="editorial-card">
        <p className="eyebrow">404</p>
        <h1 className="section-heading" style={{ marginBottom: '0.75rem' }}>
          Musing not found
        </h1>
        <p className="feature-card-desc" style={{ marginBottom: '1rem' }}>
          That entry might have moved or been renamed.
        </p>
        <Link to="/musings" className="btn">
          ← Back to Musings
        </Link>
      </div>
    );
  }

  const readMins = estimateReadMinutes(post.body);
  const moreMusings = musings.filter((m) => m.slug !== post.slug).slice(0, 2);

  return (
    <div className="musing-article-wrap">
      <div>
        <Link to="/musings" className="back-link">
          <span aria-hidden="true">←</span>
          <span>Back to Musings</span>
        </Link>
      </div>

      <article className="prose-article">
        <header className="prose-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span className="pill pill-sage">{readMins} min read</span>
            <span className="pill pill-lavender">markdown</span>
            <span className="section-meta">{formatDate(post.date)}</span>
          </div>

          <h1 className="display-heading">{post.title}</h1>
          {post.summary && <p className="hero-copy">{post.summary}</p>}
        </header>

        <aside className="frontmatter-callout" aria-label="Markdown source metadata">
          <span className="frontmatter-fence">---</span>
          <span>slug: {post.slug}</span>
          {post.tags.length > 0 && <span>tags: [{post.tags.join(', ')}]</span>}
          <span className="frontmatter-fence">---</span>
        </aside>

        <div className="prose-body">
          <MarkdownContent content={post.body} />
        </div>
      </article>

      {moreMusings.length > 0 && (
        <section aria-labelledby="continue-heading" className="continue-reading">
          <div className="section-bar" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2 id="continue-heading" className="section-heading" style={{ fontSize: '24px', lineHeight: '30px' }}>
              More Musings
            </h2>
            <span className="section-meta">next in archive</span>
          </div>

          <div className="two-col-grid">
            {moreMusings.map((item, idx) => (
              <Link
                key={item.slug}
                to={`/musings/${item.slug}`}
                className={`feature-card ${idx === 0 ? 'feature-card-lavender' : 'feature-card-buttercream-hover'}`}
              >
                <div className="feature-card-top">
                  <div className="feature-card-meta">
                    <span className="feature-card-kicker">{formatDate(item.date)}</span>
                    <span className={`pill ${idx === 0 ? 'pill-lavender' : 'pill-buttercream'}`}>
                      {estimateReadMinutes(item.body)} min
                    </span>
                  </div>
                  <h3 className="feature-card-title">{item.title}</h3>
                </div>
                <p className="feature-card-desc">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
