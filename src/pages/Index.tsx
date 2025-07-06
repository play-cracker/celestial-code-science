import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import AboutSection from '@/components/AboutSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';
import { Separator } from '@/components/ui/separator';

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground celestial-bg">
      {/* Animated star field with connections */}
      <AnimatedStars />
      
      {/* Static twinkling stars */}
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
      <HeroSection />
      <ServicesSection />
      
      {/* Separator between Services and About */}
      <div className="relative py-8">
        <Separator className="bg-gradient-to-r from-transparent via-cosmic-amber/20 via-50% to-transparent opacity-60" />
      </div>
      
      <AboutSection />
      
      {/* Separator between About and Contact */}
      <div className="relative py-8">
        <Separator className="bg-gradient-to-r from-transparent via-cosmic-amber/20 via-50% to-transparent opacity-60" />
      </div>
      
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
