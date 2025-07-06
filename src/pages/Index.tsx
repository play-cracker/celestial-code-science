
import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import AboutSection from '@/components/AboutSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';
import PlanetBackground from '@/components/PlanetBackground';
import { Separator } from '@/components/ui/separator';

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground celestial-bg">
      {/* Animated planet background */}
      <PlanetBackground />
      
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
      
      {/* Enhanced celestial separator between Services and About */}
      <div className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full max-w-4xl relative">
            {/* Animated glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cosmic-amber/20 to-transparent animate-pulse"></div>
            
            {/* Main separator line with enhanced gradient */}
            <Separator className="bg-gradient-to-r from-transparent via-cosmic-amber/60 to-transparent h-px relative z-10" />
            
            {/* Decorative stars along the separator */}
            <div className="absolute top-1/2 left-1/4 transform -translate-y-1/2 w-2 h-2 bg-cosmic-amber rounded-full animate-twinkle shadow-lg shadow-cosmic-amber/50"></div>
            <div className="absolute top-1/2 right-1/4 transform -translate-y-1/2 w-2 h-2 bg-cosmic-amber rounded-full animate-twinkle shadow-lg shadow-cosmic-amber/50" style={{animationDelay: '1s'}}></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-cosmic-amber rounded-full animate-glow shadow-xl shadow-cosmic-amber/60"></div>
            
            {/* Orbital rings around center star */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 border border-cosmic-amber/30 rounded-full animate-spin" style={{animationDuration: '20s'}}></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-cosmic-amber/20 rounded-full animate-spin" style={{animationDuration: '15s', animationDirection: 'reverse'}}></div>
          </div>
        </div>
      </div>
      
      <AboutSection />
      
      {/* Enhanced celestial separator between About and Contact */}
      <div className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full max-w-4xl relative">
            {/* Animated glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cosmic-amber/20 to-transparent animate-pulse" style={{animationDelay: '1s'}}></div>
            
            {/* Main separator line with enhanced gradient */}
            <Separator className="bg-gradient-to-r from-transparent via-cosmic-amber/60 to-transparent h-px relative z-10" />
            
            {/* Different decorative pattern for variety */}
            <div className="absolute top-1/2 left-1/3 transform -translate-y-1/2 w-2 h-2 bg-cosmic-amber rounded-full animate-twinkle shadow-lg shadow-cosmic-amber/50" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute top-1/2 right-1/3 transform -translate-y-1/2 w-2 h-2 bg-cosmic-amber rounded-full animate-twinkle shadow-lg shadow-cosmic-amber/50" style={{animationDelay: '1.5s'}}></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-gradient-to-r from-cosmic-amber to-cosmic-platinum rounded-full animate-glow shadow-xl shadow-cosmic-amber/60"></div>
            
            {/* Diamond shape around center */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 border border-cosmic-amber/30 rotate-45 animate-pulse" style={{animationDuration: '3s'}}></div>
          </div>
        </div>
      </div>
      
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
