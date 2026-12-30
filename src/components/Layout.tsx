import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useMusings } from '../lib/musingsContext';
import { useSectionScroll } from '../lib/useSectionScroll';

type NavItem = {
  label: string;
  to: string;
  match: (pathname: string, section: string | null) => boolean;
};

const PROJECTS_ITEM: NavItem = {
  label: 'Projects',
  to: '/#apps',
  match: (pathname, section) => pathname.startsWith('/projects') || section === 'apps',
};

const MUSINGS_ITEM: NavItem = {
  label: 'Musings',
  to: '/#musings',
  match: (pathname, section) => pathname.startsWith('/musings') || section === 'musings',
};

const ABOUT_ITEM: NavItem = {
  label: 'About',
  to: '/#about',
  match: (_pathname, section) => section === 'about',
};

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigationType = useNavigationType();
  const { hasMusings, storageMode } = useMusings();
  const contentReady = storageMode !== 'loading';
  const navItems = hasMusings
    ? [PROJECTS_ITEM, MUSINGS_ITEM, ABOUT_ITEM]
    : [PROJECTS_ITEM, ABOUT_ITEM];

  const isHome = location.pathname === '/';
  const { activeId: section, scrollToSection } = useSectionScroll(isHome, hasMusings);
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Wait for content so late-loading musings don't push the target section away.
  useEffect(() => {
    if (!contentReady) return;
    const samePage = previousPath.current === location.pathname;
    previousPath.current = location.pathname;
    const isLinkOnHome = isHome && samePage && navigationType !== 'POP';
    if (isLinkOnHome && scrollToSection(location.hash.slice(1) || 'intro')) return;
    if (!location.hash) {
      // Back/forward and reloads keep the browser's restored position.
      if (navigationType !== 'POP') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      // Arriving from another page: start on the section, don't fly past the others.
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    // location.key: choosing the same link again should still scroll.
  }, [
    contentReady,
    navigationType,
    location.key,
    location.pathname,
    location.hash,
    isHome,
    scrollToSection,
  ]);

  return (
    <div className={isHome ? 'site-shell is-home' : 'site-shell'}>
      {!isHome && <div className="ambient-wash" aria-hidden="true" />}

      <header className="site-header" data-section={section ?? undefined}>
        <div className="site-header-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-dot" aria-hidden="true" />
            <span>kevinbelleville.com</span>
          </NavLink>

          <nav className="nav-links" aria-label="Primary">
            {navItems.map((item) => {
              const isActive = item.match(location.pathname, section);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={isActive ? 'nav-link active' : 'nav-link'}
                  aria-current={isActive ? (isHome ? 'location' : 'page') : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="7" y2="7" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="17" y2="17" />
              </svg>
            )}
            <span>Menu</span>
          </button>
        </div>

        <nav
          id="mobile-nav-drawer"
          aria-label="Primary mobile"
          className="mobile-nav-drawer"
          hidden={!menuOpen}
        >
          {navItems.map((item) => {
            const isActive = item.match(location.pathname, section);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={isActive ? 'mobile-nav-link active' : 'mobile-nav-link'}
                aria-current={isActive ? (isHome ? 'location' : 'page') : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main id="top" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer" data-section={isHome ? 'about' : undefined}>
        <div className="site-footer-inner">
          <span className="footer-owner-line">
            <span>© 2026 Kevin Belleville</span>
            <a
              href="/admin"
              aria-label="Owner studio"
              title="Owner studio"
              className="footer-secret-dot"
            >
              ·
            </a>
            <span>San Francisco</span>
          </span>
          <span>Thanks for stopping by</span>
        </div>
      </footer>
    </div>
  );
}
