import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

type NavItem = {
  label: string;
  to: string;
  external?: boolean;
  match?: (pathname: string, hash: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Apps',
    to: '/#apps',
    match: (pathname, hash) =>
      pathname.startsWith('/projects') || (pathname === '/' && hash === '#apps'),
  },
  {
    label: 'Photos',
    to: '/photos/',
    external: true,
  },
  {
    label: 'Phrase Chain',
    to: '/phrase-chain/',
    external: true,
  },
  {
    label: 'Redacted Chart',
    to: '/redacted-chart/',
    external: true,
  },
  {
    label: 'Musings',
    to: '/musings',
    match: (pathname, hash) =>
      pathname.startsWith('/musings') || (pathname === '/' && hash === '#musings'),
  },
  {
    label: 'Guestbook',
    to: '/#guestbook',
    match: (pathname, hash) =>
      pathname.startsWith('/guestbook') || (pathname === '/' && hash === '#guestbook'),
  },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="site-shell">
      <div className="ambient-wash" aria-hidden="true" />

      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-dot" aria-hidden="true" />
            <span>kevinbelleville.com</span>
          </NavLink>

          <nav className="nav-links" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const isActive = item.match?.(location.pathname, location.hash) ?? false;
              if (item.external) {
                return (
                  <a key={item.label} href={item.to} className="nav-link">
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={isActive ? 'nav-link active' : 'nav-link'}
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
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
          {NAV_ITEMS.map((item) => {
            const isActive = item.match?.(location.pathname, location.hash) ?? false;
            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className="mobile-nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.label}
                to={item.to}
                className={isActive ? 'mobile-nav-link active' : 'mobile-nav-link'}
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

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>© 2026 Kevin Belleville · San Francisco</span>
          <span>Built with React, TypeScript &amp; Cloudflare Workers</span>
        </div>
      </footer>
    </div>
  );
}
