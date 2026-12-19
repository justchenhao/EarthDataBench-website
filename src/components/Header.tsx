import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { paperUrl } from '../lib/site';
import { Logo } from './Logo';

const navigation = [
  { to: '/', label: 'Home', end: true },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/docs/getting-started', label: 'Docs' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-inner container-wide">
        <Logo onClick={() => setOpen(false)} />
        <button
          className="menu-button icon-button"
          type="button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav id="primary-navigation" className={`primary-nav ${open ? 'is-open' : ''}`} aria-label="Primary navigation">
          <div className="nav-links">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => isActive || (item.label === 'Docs' && location.pathname.startsWith('/docs')) ? 'active' : ''}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <a className="button button-dark button-small nav-paper" href={paperUrl} target="_blank" rel="noreferrer">
            arXiv <ArrowUpRight size={15} />
          </a>
        </nav>
      </div>
    </header>
  );
}
