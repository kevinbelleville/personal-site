import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectEntry } from '../projects/registry';

const LETTER_TILES = ['L', 'I', 'S', 'T', 'E', 'N'];

function ProjectPreview({ project }: { project: ProjectEntry }) {
  if (project.imageUrl) {
    return (
      <div className="project-preview-box">
        <img src={project.imageUrl} alt="" className="project-preview-img" />
      </div>
    );
  }

  if (project.preview === 'letter-toy') {
    return (
      <div className="project-preview-box project-preview-center" aria-hidden="true">
        <div className="preview-letter-tiles">
          {LETTER_TILES.map((letter, idx) => (
            <span
              key={letter}
              className={`preview-serif-tile ${idx === 2 ? 'is-accent' : ''}`}
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="project-preview-box project-preview-center" aria-hidden="true">
      <span className="preview-minimal-title">{project.title}</span>
    </div>
  );
}

interface ProjectCardProps {
  project: ProjectEntry;
  /** Lays the card out full width, with the image beside the text. */
  featured?: boolean;
  /** Shows the long description and tags instead of the tagline. */
  detailed?: boolean;
  headingLevel: 'h2' | 'h3';
}

function ProjectCard({
  project,
  featured = false,
  detailed = false,
  headingLevel: Heading,
}: ProjectCardProps) {
  const className = `project-card${featured ? ' is-featured' : ''}`;
  const opensNewTab = Boolean(project.href && project.external);
  const isLinked = Boolean(project.href || project.path);

  const content: ReactNode = (
    <>
      <ProjectPreview project={project} />
      <div className="project-card-body">
        <Heading className="project-card-title">{project.title}</Heading>
        <p className="project-card-desc">
          {detailed ? project.description || project.tagline : project.tagline}
        </p>
        {detailed && project.tags.length > 0 && (
          <span className="tag-row">
            {project.tags.map((tag) => (
              <span key={tag} className="pill">
                {tag}
              </span>
            ))}
          </span>
        )}
        {isLinked && (
          <span className="project-card-cta">
            {project.cta || `Open ${project.title}`}{' '}
            <span aria-hidden="true">{opensNewTab ? '↗' : '→'}</span>
            {opensNewTab && <span className="visually-hidden">(opens in a new tab)</span>}
          </span>
        )}
      </div>
    </>
  );

  if (project.href) {
    return (
      <a
        href={project.href}
        target={opensNewTab ? '_blank' : undefined}
        rel={opensNewTab ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {content}
      </a>
    );
  }

  if (project.path) {
    return (
      <Link to={project.path} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}

interface ProjectGridProps {
  projects: ProjectEntry[];
  detailed?: boolean;
  headingLevel: 'h2' | 'h3';
}

/** Two-column grid. With an odd count, the first project goes full width so no gap is left. */
export function ProjectGrid({ projects, detailed, headingLevel }: ProjectGridProps) {
  const featureFirst = projects.length % 2 === 1;

  return (
    <div className="project-grid">
      {projects.map((project, idx) => (
        <ProjectCard
          key={project.id}
          project={project}
          featured={featureFirst && idx === 0}
          detailed={detailed}
          headingLevel={headingLevel}
        />
      ))}
    </div>
  );
}
