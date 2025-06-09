
import Navigation from '@/components/Navigation';
import KundaliSection from '@/components/KundaliSection';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';

const Kundali = () => {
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
      <KundaliSection />
      <Footer />
    </div>
  );
};

export default Kundali;
