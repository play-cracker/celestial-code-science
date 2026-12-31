import { lazy } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import './celestial-tarot.css';

const TarotSection = lazy(() => import('@/components/TarotSection'));

const Tarot = () => {
  return (
    <div className="celestial-site celestial-tool-page celestial-tarot">
      <Navigation />
      <TarotSection />
      <Footer />
    </div>
  );
};

export default Tarot;
