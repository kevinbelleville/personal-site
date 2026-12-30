import { Link } from 'react-router-dom';
import { ProjectGrid } from '../components/ProjectCard';
import { estimateReadMinutes } from '../lib/musings';
import { useMusings } from '../lib/musingsContext';
import { usePageMeta } from '../lib/usePageMeta';

function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const month = parsed.toLocaleDateString('en-US', { month: 'short' });
  const day = String(parsed.getDate()).padStart(2, '0');
  const year = String(parsed.getFullYear()).slice(-2);
  return `${month} ${day} '${year}`;
}

const ROW_HOVER_CLASSES = [
  'musing-row-peach',
  'musing-row-lavender',
  'musing-row-buttercream',
];

export function Home() {
  const { hasMusings, allMusings, linkedProjects } = useMusings();
  usePageMeta();

  return (
    <div>
      {/* Hero Landing Area */}
      <section
        id="intro"
        data-section="intro"
        aria-labelledby="intro-heading"
        className="home-section"
      >
        <div className="home-section-tint" aria-hidden="true" />
        <div className="home-section-inner home-hero-grid">
          <div className="home-hero-copy">
            <h1 id="intro-heading" className="home-hero-title">
              Hey, I&rsquo;m Kevin. Welcome to my corner of the web.
            </h1>

            <p className="home-hero-lead">
              I&rsquo;m a builder based in San Francisco who loves making
              playful little things for the browser, shooting 35mm film, and
              jotting down thoughts along the way.
            </p>

            <div className="home-hero-actions">
              <Link to="/#apps" className="hero-cta-primary">
                explore projects ↓
              </Link>
              {hasMusings && (
                <Link to="/#musings" className="hero-cta-secondary">
                  read musings ↓
                </Link>
              )}
            </div>
          </div>

          <div className="home-hero-photo-col">
            <figure className="hero-photo-frame">
              <div className="hero-photo-viewport">
                <img
                  src="/images/hero-sf-fog.jpg"
                  alt="Golden Gate Bridge in warm morning fog"
                  className="hero-photo-img hero-drift"
                />
              </div>
              <figcaption className="hero-photo-caption">
                <span>morning fog · sf</span>
                <span className="hero-photo-tag">35mm</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION 01: Projects */}
      <section
        id="apps"
        data-section="apps"
        aria-labelledby="section-projects-heading"
        className="home-section"
      >
        <div className="home-section-tint" aria-hidden="true" />
        <div className="home-section-inner">
          <div className="editorial-section-header">
            <h2
              id="section-projects-heading"
              className="editorial-section-title"
            >
              Projects
            </h2>
            <Link
              to="/projects"
              className="editorial-section-note editorial-section-link"
            >
              all projects →
            </Link>
          </div>

          <ProjectGrid projects={linkedProjects} headingLevel="h3" />
        </div>
      </section>

      {/* SECTION 02: Musings (hidden until at least one is published) */}
      {hasMusings && (
        <section
          id="musings"
          data-section="musings"
          aria-labelledby="section-musings-heading"
          className="home-section"
        >
          <div className="home-section-tint" aria-hidden="true" />
          <div className="home-section-inner">
            <div className="editorial-section-header">
              <h2
                id="section-musings-heading"
                className="editorial-section-title"
              >
                Musings
              </h2>
              <Link
                to="/musings"
                className="editorial-section-note editorial-section-link"
              >
                essays &amp; notes →
              </Link>
            </div>

            <div id="musings-list" className="compact-musings-list">
              {allMusings.map((post, idx) => {
                const hoverClass =
                  ROW_HOVER_CLASSES[idx % ROW_HOVER_CLASSES.length];
                const mins = estimateReadMinutes(post.body);
                const shortDate = formatShortDate(post.date);

                return (
                  <Link
                    key={post.slug}
                    to={`/musings/${post.slug}`}
                    className={`compact-musing-row ${hoverClass}`}
                  >
                    <div className="compact-musing-left">
                      <span className="compact-musing-date">{shortDate}</span>
                      <span className="compact-musing-mobile-meta">
                        {shortDate} · {mins} min
                      </span>
                      <span className="compact-musing-title">{post.title}</span>
                    </div>
                    <span className="compact-musing-mins">{mins} min</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 03: About Me */}
      <section
        id="about"
        data-section="about"
        aria-labelledby="section-about-heading"
        className="home-section"
      >
        <div className="home-section-tint" aria-hidden="true" />
        <div className="home-section-inner">
          <div className="editorial-section-header">
            <h2 id="section-about-heading" className="editorial-section-title">
              About Me
            </h2>
            <span className="editorial-section-note">hello</span>
          </div>

          <div className="about-grid">
            <div className="about-bio">
              <p className="about-bio-primary">
                I&rsquo;m Kevin Belleville, living and working in San Francisco.
                Most weekends you&rsquo;ll find me wandering the city with a
                film camera, hunting down a good cortado, or tinkering on a
                small weekend project.
              </p>
              <p className="about-bio-secondary">
                I keep this site as a quiet, unhurried place to share things
                I&rsquo;m curious about—word games, travel maps, and occasional
                notes on what I&rsquo;m learning.
              </p>
            </div>

            <dl className="about-facts">
              <div className="about-fact-row">
                <dt>based in</dt>
                <dd>San Francisco, CA</dd>
              </div>
              <div className="about-fact-row">
                <dt>lately</dt>
                <dd>35mm film &amp; espresso</dd>
              </div>
              <div className="about-fact-row">
                <dt>enjoying</dt>
                <dd>Coastal walks &amp; puzzles</dd>
              </div>
              <div className="about-fact-row about-fact-row-last">
                <dt>say hi</dt>
                <dd>
                  <a href="mailto:hello@kevinbelleville.com">
                    hello@kevinbelleville.com
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
