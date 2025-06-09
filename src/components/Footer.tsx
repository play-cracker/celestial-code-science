
import { Star, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-card/50 border-t border-cosmic-purple/30 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Star className="h-8 w-8 text-cosmic-gold animate-twinkle" />
              <span className="text-xl font-bold gradient-text">Celestial Code</span>
            </div>
            <p className="text-muted-foreground">
              Integrating astrological principles with scientific methodologies for enhanced predictive accuracy.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-5 w-5 text-muted-foreground hover:text-cosmic-gold cursor-pointer transition-colors" />
              <Twitter className="h-5 w-5 text-muted-foreground hover:text-cosmic-gold cursor-pointer transition-colors" />
              <Instagram className="h-5 w-5 text-muted-foreground hover:text-cosmic-gold cursor-pointer transition-colors" />
              <Linkedin className="h-5 w-5 text-muted-foreground hover:text-cosmic-gold cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-cosmic-gold mb-4">Services</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Natal Chart Analysis</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Predictive Modeling</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Compatibility Analysis</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Life Timing</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-cosmic-gold mb-4">Resources</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Research Papers</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-cosmic-gold transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-cosmic-gold mb-4">Contact</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>contact@celestialcode.com</li>
              <li>+1 (555) 123-4567</li>
              <li>123 Celestial Avenue</li>
              <li>Cosmic City, CC 12345</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cosmic-purple/30 mt-8 pt-8 text-center text-muted-foreground">
          <p>&copy; 2024 Celestial Code. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
