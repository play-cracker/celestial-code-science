import Navigation from '@/components/Navigation';
import HoroscopeSection from '@/components/HoroscopeSection';
import Footer from '@/components/Footer';
import './celestial-tools.css';

const Horoscope = () => (
  <div className="celestial-site celestial-tool-page">
    <Navigation />
    <main id="main-content" tabIndex={-1} className="celestial-shell celestial-tool-main">
      <HoroscopeSection />
    </main>
    <Footer />
  </div>
);

export default Horoscope;
