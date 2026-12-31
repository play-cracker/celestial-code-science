import { Link } from 'react-router-dom';
import { CelestialBrand } from './Navigation';
import { astrologyToolPath } from '@/lib/astrologyTools';

export default function Footer() {
  return (
    <footer className="celestial-footer">
      <div className="celestial-shell">
        <div className="celestial-footer-main">
          <CelestialBrand />
          <nav aria-label="Footer navigation" className="celestial-footer-links">
            <Link to="/astrology">Astrology Hub</Link>
            <Link to={astrologyToolPath('life-reading')}>Life Reading</Link>
            <Link to="/#services">Services</Link>
            <Link to="/#about">About</Link>
            <Link to="/#contact">Contact</Link>
            <a href="/third-party-notices.txt">Software credits</a>
          </nav>
        </div>
        <p className="celestial-footer-copy">© {new Date().getFullYear()} Celestial Code</p>
      </div>
    </footer>
  );
}
