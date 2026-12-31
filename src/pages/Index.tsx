import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';
import LifeSkyChart from '@/components/LifeSkyChart';
import CelestialHomeSections from '@/components/CelestialHomeSections';

function HomeSky() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="celestial-home-sky" id="home-sky" aria-labelledby="home-sky-title">
      <header className="celestial-home-sky-header">
        <h2 id="home-sky-title">Planet positions today</h2>
        <span className="celestial-home-live"><span aria-hidden="true" /> Live sky</span>
      </header>
      <LifeSkyChart date={now} zodiac="sidereal" variant="home" />
      <p className="celestial-home-sky-caption">
        <span>Lahiri sidereal zodiac</span>
        <span>Select a planet to see its position.</span>
      </p>
    </section>
  );
}

export default function Index() {
  return (
    <div className="celestial-site celestial-home">
      <AnimatedStars className="celestial-home__stars" tone="light" />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <div className="celestial-home-hero">
          <div className="celestial-shell celestial-home-grid">
            <div className="celestial-home-intro">
              <p className="celestial-kicker">Astrology · Tarot · Numerology</p>
              <h1>Your sky.<br /><em>Your story.</em></h1>
              <p className="celestial-home-lede">Read your daily horoscope, explore your birth chart, or try Tarot, numerology and Kundli matching in one place.</p>
              <div className="celestial-home-actions">
                <Link className="celestial-button" to="/astrology">Open the Astrology Hub <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link className="celestial-text-link" to="/#services">Explore all tools <ArrowDown size={16} aria-hidden="true" /></Link>
              </div>
            </div>
            <HomeSky />
          </div>
        </div>
        <CelestialHomeSections />
      </main>
      <Footer />
    </div>
  );
}
