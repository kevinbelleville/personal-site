import { Link } from 'react-router-dom';
import { formatDate, musings } from '../lib/musings';
import { projects } from '../projects/registry';

export function Home() {
  const recentMusings = musings.slice(0, 4);

  return (
    <div className="home-page">
      <section className="home-intro">
        <h1>Hi, I&apos;m Kevin.</h1>
        <p>
          A small corner of the web for little browser apps, occasional musings,
          and a <Link to="/guestbook">guestbook</Link>.
        </p>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Apps</h2>
          <Link to="/projects" className="section-link">
            view all →
          </Link>
        </div>

        <div className="home-app-grid">
          {projects.map((project) =>
            project.path ? (
              <Link
                key={project.id}
                to={project.path}
                className="home-app-card is-live"
              >
                <div className="home-app-top">
                  <h3>{project.title}</h3>
                  <span className="home-app-arrow" aria-hidden="true">
                    →
                  </span>
                </div>
                <p>{project.tagline}</p>
              </Link>
            ) : (
              <div key={project.id} className="home-app-card is-upcoming">
                <div className="home-app-top">
                  <h3>{project.title}</h3>
                  <span className="home-app-status">soon</span>
                </div>
                <p>{project.tagline}</p>
              </div>
            )
          )}
        </div>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Musings</h2>
          <Link to="/musings" className="section-link">
            view all →
          </Link>
        </div>

        <div className="home-musing-list">
          {recentMusings.map((post) => (
            <Link
              key={post.slug}
              to={`/musings/${post.slug}`}
              className="home-musing-item"
            >
              <span className="home-musing-title">{post.title}</span>
              <span className="home-musing-date">{formatDate(post.date)}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
