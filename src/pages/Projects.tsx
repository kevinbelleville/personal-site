import { Link } from 'react-router-dom';
import { projects } from '../projects/registry';

export function Projects() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '62ch' }}>
        <p className="eyebrow" style={{ margin: 0 }}>workshop · browser apps</p>
        <h1 className="display-heading">Little Web Apps</h1>
        <p className="hero-copy">
          Small experiments and interactive tools built to run right in your
          browser. New apps plug in via <code>src/projects/registry.ts</code>.
        </p>
      </header>

      <div className="card-grid">
        {projects.map((project) => (
          <article
            key={project.id}
            className="editorial-card"
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <span
                className={`pill ${
                  project.status === 'live' ? 'pill-sage' : 'pill-buttercream'
                }`}
              >
                {project.status === 'live' ? '● live' : '◌ soon'}
              </span>
              {project.tags.map((tag) => (
                <span key={tag} className="pill">
                  {tag}
                </span>
              ))}
            </div>

            <h2 className="feature-card-title" style={{ fontSize: '22px' }}>
              {project.title}
            </h2>
            <p className="feature-card-desc">{project.description}</p>

            <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
              {project.href ? (
                <a href={project.href} className="btn btn-primary">
                  Open {project.title} →
                </a>
              ) : project.path ? (
                <Link to={project.path} className="btn btn-primary">
                  Open {project.title} →
                </Link>
              ) : (
                <span className="section-meta">ready when you are</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
