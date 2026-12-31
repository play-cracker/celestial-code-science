
import { Quote } from 'lucide-react';

const AboutSection = () => {
  return (
    <section id="about" className="py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6">
            <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans">The Celestial approach</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display gradient-text leading-tight pb-2">
              Our Methodology
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed font-sans">
              At Celestial Code, we revolutionize astrology by combining time-tested astrological principles 
              with cutting-edge scientific methodologies. Our approach ensures unprecedented accuracy in 
              predictions and insights.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-gold rounded-full mt-2 shadow-lg shadow-cosmic-amber/50"></div>
                <div>
                  <h3 className="font-display text-lg text-cosmic-gold">Data-Driven Analysis</h3>
                  <p className="text-muted-foreground">
                    We utilize advanced mathematical models and statistical analysis to validate 
                    and enhance traditional astrological interpretations.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-gold rounded-full mt-2 shadow-lg shadow-cosmic-amber/50"></div>
                <div>
                  <h3 className="font-display text-lg text-cosmic-gold">Scientific Validation</h3>
                  <p className="text-muted-foreground">
                    Every prediction undergoes rigorous testing and peer review to ensure 
                    the highest standards of accuracy and reliability.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-gold rounded-full mt-2 shadow-lg shadow-cosmic-amber/50"></div>
                <div>
                  <h3 className="font-display text-lg text-cosmic-gold">Personalized Insights</h3>
                  <p className="text-muted-foreground">
                    Our algorithms create highly personalized readings that adapt to your 
                    unique cosmic signature and life circumstances.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Promise panel */}
          <div className="luxe-panel rounded-3xl p-8 md:p-10">
            <Quote className="h-10 w-10 text-cosmic-amber/40 mb-5" />
            <p className="text-2xl md:text-3xl font-serif italic text-foreground/90 leading-relaxed">
              “Astrology, the way it should have been all along — verified, precise, and written in your own language.”
            </p>
            <div className="gold-divider w-20 my-6" />
            <p className="text-muted-foreground font-sans">
              No personality, just precision. Every reading is grounded in calculation and delivered with care, so you walk away with a plan — not a guess.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
