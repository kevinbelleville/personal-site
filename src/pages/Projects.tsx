import { Link } from 'react-router-dom';
import { projects } from '../projects/registry';

export function Projects() {
  return (
    <div>
      <p className="eyebrow">workshop</p>
      <h1 style={{ fontSize: 'clamp(1.85rem, 4.5vw, 2.5rem)', marginBottom: '0.6rem' }}>
        Little Web Apps
      </h1>
      <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: '1.75rem', maxWidth: '60ch' }}>
        Small experiments and interactive tools built to run right in your
        browser. New apps plug in via <code>src/projects/registry.ts</code>.
      </p>

      <div className="card-grid">
        {projects.map((project) => (
          <article
            key={project.id}
            className={`retro-card ${project.path ? 'retro-card-interactive' : ''}`}
            style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}
          >
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                className={`pill ${
                  project.status === 'live' ? 'pill-success' : 'pill-highlight'
                }`}
              >
                {project.status === 'live' ? '● live' : '◌ slot ready'}
              </span>
              {project.tags.map((tag) => (
                <span key={tag} className="pill">
                  {tag}
                </span>
              ))}
            </div>

            <h2 style={{ fontSize: '1.45rem' }}>{project.title}</h2>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.95rem' }}>
              {project.description}
            </p>

            <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
              {project.path ? (
                <Link to={project.path} className="btn btn-primary">
                  Open {project.title} →
                </Link>
              ) : (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    color: 'var(--muted)',
                  }}
                >
                  ready when you are
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
