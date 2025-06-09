
import Navigation from '@/components/Navigation';
import HoroscopeSection from '@/components/HoroscopeSection';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';

const Horoscope = () => {
  return (
    <div className="min-h-screen bg-background text-foreground celestial-bg">
      <AnimatedStars />
      
      <div className="stars">
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
      </div>
      
      <Navigation />
      <HoroscopeSection />
      <Footer />
    </div>
  );
};

export default Horoscope;
