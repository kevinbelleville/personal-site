import { ProjectGrid } from '../components/ProjectCard';
import { useMusings } from '../lib/musingsContext';
import { usePageMeta } from '../lib/usePageMeta';

const INTRO =
  'Small experiments and interactive tools built to run right in your browser.';

export function Projects() {
  const { linkedProjects } = useMusings();
  usePageMeta('Projects', INTRO);

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1 className="display-heading">Projects</h1>
        <p className="hero-copy">{INTRO}</p>
      </header>

      <ProjectGrid projects={linkedProjects} detailed headingLevel="h2" />
    </div>
  );
}
