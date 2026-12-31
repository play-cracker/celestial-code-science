import Navigation from '@/components/Navigation';
import KundaliGenerator from '@/components/KundaliGenerator';
import Footer from '@/components/Footer';
import './celestial-tools.css';

const Kundali = () => (
  <div className="celestial-site celestial-tool-page">
    <Navigation />
    <main id="main-content" tabIndex={-1} className="celestial-shell celestial-tool-main">
      <KundaliGenerator />
    </main>
    <Footer />
  </div>
);

export default Kundali;
