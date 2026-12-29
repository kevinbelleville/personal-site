import { Link, useParams } from 'react-router-dom';
import { MarkdownContent } from '../components/MarkdownContent';
import { estimateReadMinutes, formatDate } from '../lib/musings';
import { useMusings } from '../lib/musingsContext';
import { usePageMeta } from '../lib/usePageMeta';

export function MusingDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { allMusings, getBySlug, storageMode } = useMusings();
  const isLoading = storageMode === 'loading';
  const post = slug && !isLoading ? getBySlug(slug) : undefined;

  usePageMeta(
    post?.title ?? (isLoading ? 'Musings' : 'Musing not found'),
    post?.summary
  );

  if (isLoading) {
    return <p className="section-meta" role="status">Loading…</p>;
  }

  if (!post) {
    return (
      <div className="editorial-card message-card">
        <h1 className="section-heading">Musing not found</h1>
        <p className="feature-card-desc">
          That entry might have moved or been renamed.
        </p>
        <Link to="/musings" className="btn">
          ← Back to Musings
        </Link>
      </div>
    );
  }

  const moreMusings = allMusings.filter((m) => m.slug !== post.slug).slice(0, 2);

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
          <span className="section-meta">
            {formatDate(post.date)} · {estimateReadMinutes(post.body)} min read
          </span>
          <h1 className="display-heading">{post.title}</h1>
          {post.summary && <p className="hero-copy">{post.summary}</p>}
          {post.tags.length > 0 && (
            <div className="tag-row">
              {post.tags.map((tag) => (
                <span key={tag} className="pill">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="prose-body">
          <MarkdownContent content={post.body} />
        </div>
      </article>

      {moreMusings.length > 0 && (
        <section aria-labelledby="continue-heading" className="continue-reading">
          <h2 id="continue-heading" className="editorial-section-title">
            More Musings
          </h2>

          <div className="two-col-grid">
            {moreMusings.map((item, idx) => (
              <Link
                key={item.slug}
                to={`/musings/${item.slug}`}
                className={`feature-card ${idx === 0 ? 'feature-card-lavender' : 'feature-card-buttercream'}`}
              >
                <div className="feature-card-top">
                  <span className="section-meta">
                    {formatDate(item.date)} · {estimateReadMinutes(item.body)} min read
                  </span>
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
