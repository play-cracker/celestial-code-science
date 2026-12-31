import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { privateSessionLink } from '@/lib/consultation';
import Logo from './Logo';
import { SiteMusicButton } from './SiteMusic';

export function CelestialBrand() {
  return (
    <Link className="celestial-brand" to="/" aria-label="Celestial Code home">
      <Logo />
    </Link>
  );
}

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <header className="celestial-header">
      <a href="#main-content" className="celestial-skip">Skip to content</a>
      <div className="celestial-shell celestial-header-inner">
        <CelestialBrand />
        <div className="celestial-header-actions">
          <button
            ref={toggleRef}
            type="button"
            className="celestial-menu-toggle"
            aria-expanded={open}
            aria-controls="celestial-primary-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((previous) => !previous)}
          >
            {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
          <nav className="celestial-navigation" id="celestial-primary-navigation" aria-label="Main navigation" data-open={open}>
            <NavLink className="celestial-nav-link" to="/astrology" onClick={() => setOpen(false)}>Astrology Hub</NavLink>
            <Link className="celestial-nav-link" to="/#services" onClick={() => setOpen(false)}>Services</Link>
            <Link className="celestial-nav-link" to="/#about" onClick={() => setOpen(false)}>About</Link>
            <Link className="celestial-nav-link" to="/#contact" onClick={() => setOpen(false)}>Contact</Link>
          </nav>
          <SiteMusicButton />
          <a className="celestial-nav-contact" href={privateSessionLink} target="_blank" rel="noopener noreferrer">
            Private session <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
