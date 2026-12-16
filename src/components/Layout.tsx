import { NavLink, Outlet } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'home', end: true },
  { to: '/musings', label: 'musings' },
  { to: '/projects', label: 'projects' },
  { to: '/guestbook', label: 'guestbook' },
];

export function Layout() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-mark" aria-hidden="true">
              *
            </span>
            <span>kevin.web</span>
          </NavLink>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>hand-built with react + typescript</span>
          <span>best viewed on any screen · no cookies, just vibes</span>
        </div>
      </footer>
    </div>
  );
}
