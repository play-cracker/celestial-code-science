import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';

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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card className="glass border-cosmic-purple/30">
            <CardHeader>
              <CardTitle className="text-2xl gradient-text">Send us a message</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">First Name</label>
                  <Input placeholder="Enter your first name" className="bg-background/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Last Name</label>
                  <Input placeholder="Enter your last name" className="bg-background/50" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input type="email" placeholder="Enter your email" className="bg-background/50" />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Birth Date & Time</label>
                <Input placeholder="MM/DD/YYYY, HH:MM AM/PM" className="bg-background/50" />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Birth Location</label>
                <Input placeholder="City, State/Country" className="bg-background/50" />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Message</label>
                <Textarea 
                  placeholder="Tell us about your astrological interests or questions..."
                  className="bg-background/50 min-h-[120px]"
                />
              </div>
              
              <Button className="w-full bg-cosmic-purple hover:bg-cosmic-purple/80 text-white">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-8">
            <Card className="glass border-cosmic-purple/30">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <Mail className="h-8 w-8 text-cosmic-gold" />
                  <div>
                    <h3 className="font-semibold">Email</h3>
                    <p className="text-muted-foreground">contact@celestialcode.com</p>
                  </div>
                </div>
              </CardContent>
            </Card>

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

            <Card className="glass border-cosmic-purple/30">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <MapPin className="h-8 w-8 text-cosmic-gold" />
                  <div>
                    <h3 className="font-semibold">Address</h3>
                    <p className="text-muted-foreground">
                      123 Celestial Avenue<br />
                      Cosmic City, CC 12345
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-gradient-to-r from-cosmic-purple/20 to-cosmic-blue/20 p-6 rounded-lg glass">
              <h3 className="text-xl font-semibold gradient-text mb-3">Office Hours</h3>
              <div className="space-y-2 text-muted-foreground">
                <p>Monday - Friday: 9:00 AM - 7:00 PM</p>
                <p>Saturday: 10:00 AM - 4:00 PM</p>
                <p>Sunday: By appointment only</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
