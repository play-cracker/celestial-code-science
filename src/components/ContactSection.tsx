
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle } from 'lucide-react';

const ContactSection = () => {
  const handleWhatsAppClick = () => {
    window.open('https://wa.me/919036544997?text=We%27re%20here%20to%20guide%20you%20through%20your%20astrological%20journey!', '_blank');
  };

  return (
    <section id="contact" className="py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">Begin your journey</span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">Contact Us</h2>
          <div className="gold-divider w-24 mx-auto mb-5"></div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
            Ready to unlock your cosmic potential? Speak with our expert astrologers.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <Card className="luxe-panel rounded-2xl cursor-pointer transition-all duration-300 hover:border-cosmic-amber/45 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cosmic-amber/10" onClick={handleWhatsAppClick}>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cosmic-amber/30 bg-cosmic-amber/10">
                  <MessageCircle className="h-6 w-6 text-cosmic-gold" />
                </div>
                <div>
                  <h3 className="font-display text-lg">WhatsApp</h3>
                  <p className="text-muted-foreground">+91 9036544997</p>
                  <p className="text-sm text-muted-foreground/80 mt-1">Tap to start a chat (avg reply: under 1 hour)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
