
import { Button } from '@/components/ui/button';
import { Telescope, Star, Atom, ArrowRight, Sparkles, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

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

  const scrollToContact = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative celestial-bg pt-24 md:pt-28">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cosmic-purple/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cosmic-blue/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="space-y-12">
          {/* Main Tagline */}
          <div className="space-y-8">
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold leading-tight tracking-tight">
              <span className="block bg-gradient-to-r from-cosmic-amber via-white to-cosmic-amber bg-clip-text text-transparent drop-shadow-2xl whitespace-nowrap">
                Unlock the Secrets
              </span>
              <span className="block text-white/90 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light mt-4 mb-4">
                of your
              </span>
              <span className="block bg-gradient-to-r from-white via-cosmic-amber to-white bg-clip-text text-transparent animate-pulse drop-shadow-2xl">
                Cosmic Destiny
              </span>
            </h1>
            
            {/* Refined decorative stars */}
            <div className="relative h-16">
              <div className="absolute top-0 left-1/4 w-4 h-4 bg-cosmic-amber rounded-full animate-twinkle shadow-2xl shadow-cosmic-amber/70 blur-sm"></div>
              <div className="absolute top-4 right-1/3 w-3 h-3 bg-white rounded-full animate-glow shadow-xl shadow-white/50" style={{animationDelay: '1s'}}></div>
              <div className="absolute bottom-2 left-1/3 w-2 h-2 bg-cosmic-amber rounded-full animate-twinkle shadow-lg shadow-cosmic-amber/60" style={{animationDelay: '2s'}}></div>
              <div className="absolute bottom-0 right-1/4 w-4 h-4 bg-white rounded-full animate-glow shadow-2xl shadow-white/70" style={{animationDelay: '0.5s'}}></div>
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-cosmic-amber rounded-full animate-twinkle" style={{animationDelay: '1.5s'}}></div>
            </div>
          </div>

          {/* Main description */}
          <div className="space-y-4">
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

          {/* Feature highlights section */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto my-12">
            <div className="glass p-6 rounded-xl border border-cosmic-purple/30">
              <div className="flex items-center space-x-3 mb-4">
                <Calendar className="h-8 w-8 text-cosmic-gold" />
                <h3 className="text-xl font-semibold gradient-text">Daily Horoscope</h3>
              </div>
              <p className="text-muted-foreground mb-4">
                Get personalized daily predictions for all 12 zodiac signs. Discover what the stars have in store for your love, career, health, and finances.
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                <li>• Love & Relationships</li>
                <li>• Career & Finance</li>
                <li>• Health & Wellness</li>
                <li>• Lucky Numbers & Colors</li>
              </ul>
              <Link to="/horoscope">
                <Button variant="outline" className="w-full border-cosmic-gold text-cosmic-gold hover:bg-cosmic-gold hover:text-cosmic-navy">
                  Check Your Horoscope
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="glass p-6 rounded-xl border border-cosmic-blue/30">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="h-8 w-8 text-cosmic-purple" />
                <h3 className="text-xl font-semibold gradient-text">Kundali Analysis</h3>
              </div>
              <p className="text-muted-foreground mb-4">
                Generate your complete birth chart with detailed planetary positions and house placements based on your birth details.
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                <li>• Sun, Moon & Rising Signs</li>
                <li>• Planetary Positions</li>
                <li>• 12 House Analysis</li>
                <li>• Personalized Insights</li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full border-cosmic-purple text-cosmic-purple hover:bg-cosmic-purple hover:text-white"
                onClick={scrollToContact}
              >
                Get Your Kundali Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Enhanced CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg" 
              className="group relative bg-gradient-to-r from-cosmic-purple to-cosmic-blue hover:from-cosmic-purple/80 hover:to-cosmic-blue/80 text-white px-10 py-6 text-lg font-semibold rounded-xl shadow-2xl border border-cosmic-purple/30 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-cosmic-purple/25"
              onClick={scrollToServices}
            >
              <Sparkles className="w-5 h-5 mr-2 group-hover:animate-pulse" />
              Explore Services
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cosmic-gold/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="group relative border-2 border-cosmic-gold bg-transparent hover:bg-cosmic-gold text-cosmic-gold hover:text-cosmic-navy px-10 py-6 text-lg font-semibold rounded-xl shadow-xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-cosmic-gold/25"
              onClick={scrollToAbout}
            >
              <Star className="w-5 h-5 mr-2 group-hover:animate-twinkle" />
              Learn More
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cosmic-purple/10 to-cosmic-blue/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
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
