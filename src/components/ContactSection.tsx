
import { Card, CardContent } from '@/components/ui/card';
import { Phone, MessageCircle } from 'lucide-react';

const ContactSection = () => {
  const handleWhatsAppClick = () => {
    window.open('https://wa.me/919036544997?text=We%27re%20here%20to%20guide%20you%20through%20your%20astrological%20journey!', '_blank');
  };

  return (
    <section id="contact" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Contact Us</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Ready to unlock your cosmic potential? Get in touch with our expert astrologers
          </p>
        </div>

        <div className="max-w-md mx-auto space-y-6">
          <Card className="glass border-cosmic-purple/30">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <Phone className="h-8 w-8 text-cosmic-gold" />
                <div>
                  <h3 className="font-semibold">Phone</h3>
                  <p className="text-muted-foreground">+1 (555) 123-4567</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-cosmic-purple/30 cursor-pointer hover:bg-white/10 transition-colors" onClick={handleWhatsAppClick}>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <MessageCircle className="h-8 w-8 text-cosmic-gold" />
                <div>
                  <h3 className="font-semibold">WhatsApp</h3>
                  <p className="text-muted-foreground">+91 9036544997</p>
                  <p className="text-sm text-muted-foreground/80 mt-1">Click to chat with us</p>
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
