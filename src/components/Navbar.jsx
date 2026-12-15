import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#studio', label: 'Timelapse Studio' },
  { href: '#phases', label: 'Build Phases' },
  { href: '#specs', label: 'Sequence Specs' },
];

export function Navbar({ progressPercent, isComplete }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <a href="#top" className="brand" aria-label="Apex Tower Timelapse Home">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-text">
            APEX<span className="brand-accent">TIMELAPSE</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="buffer-pill" title="Frame cache status">
            <span
              className={`status-dot ${isComplete ? 'status-dot--ready' : 'status-dot--loading'}`}
              aria-hidden="true"
            />
            <span className="mono">
              {isComplete ? '240 / 240 CACHED' : `BUFFER ${progressPercent}%`}
            </span>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-nav-link"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
