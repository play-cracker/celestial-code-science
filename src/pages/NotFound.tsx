import { Link } from 'react-router-dom';
import { ArrowLeft, Orbit } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './celestial-tools.css';

const NotFound = () => (
  <div className="celestial-site celestial-tool-page">
    <Navigation />
    <main id="main-content" tabIndex={-1} className="celestial-shell celestial-tool-main celestial-missing-page">
      <div className="celestial-missing-orbit" aria-hidden="true">
        <Orbit size={108} strokeWidth={0.75} />
      </div>
      <div className="celestial-tool-intro">
        <p className="celestial-kicker">404</p>
        <h1>We couldn&rsquo;t find this page.</h1>
        <p className="celestial-tool-lede">Head home to explore your readings and birth chart.</p>
        <Link to="/" className="celestial-button">
          <ArrowLeft size={18} aria-hidden="true" /> Back to home
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
