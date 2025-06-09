
import { Button } from '@/components/ui/button';
import { Telescope, Star, Atom } from 'lucide-react';

const HeroSection = () => {
  const scrollToServices = () => {
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToAbout = () => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative celestial-bg">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cosmic-purple/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cosmic-blue/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="space-y-8">
          {/* Main heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold gradient-text animate-glow">
              Celestial Code
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Integrating astrological principles with scientific methodologies to enhance predictive accuracy
            </p>
          </div>

          {/* Feature icons */}
          <div className="flex justify-center space-x-8 my-12">
            <div className="flex flex-col items-center space-y-2 animate-float">
              <Telescope className="h-12 w-12 text-cosmic-gold" />
              <span className="text-sm text-muted-foreground">Scientific</span>
            </div>
            <div className="flex flex-col items-center space-y-2 animate-float" style={{ animationDelay: '0.5s' }}>
              <Star className="h-12 w-12 text-cosmic-purple" />
              <span className="text-sm text-muted-foreground">Mystical</span>
            </div>
            <div className="flex flex-col items-center space-y-2 animate-float" style={{ animationDelay: '1s' }}>
              <Atom className="h-12 w-12 text-cosmic-blue" />
              <span className="text-sm text-muted-foreground">Precise</span>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-cosmic-purple hover:bg-cosmic-purple/80 text-white px-8 py-4 text-lg"
              onClick={scrollToServices}
            >
              Explore Services
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-cosmic-gold text-cosmic-gold hover:bg-cosmic-gold hover:text-white px-8 py-4 text-lg"
              onClick={scrollToAbout}
            >
              Learn More
            </Button>
          </div>

          {/* Subtitle */}
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Where ancient wisdom meets modern science to unlock the mysteries of your cosmic blueprint
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
