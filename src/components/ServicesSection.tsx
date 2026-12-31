
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartBar, Users, MessageCircle, Clock, Briefcase, FileText, MapPin, History, TrendingUp } from 'lucide-react';

const ServicesSection = () => {
  const services = [
    {
      icon: ChartBar,
      title: "Birth Chart Readings",
      description: "Explore personality, strengths, and challenges.",
      features: ["Complete natal chart analysis", "Personality insights", "Life path guidance"]
    },
    {
      icon: Users,
      title: "Comparative Astrology", 
      description: "Relationship insights via dual chart readings.",
      features: ["Synastry analysis", "Compatibility assessment", "Relationship dynamics"]
    },
    {
      icon: MessageCircle,
      title: "Consultations",
      description: "Personal sessions for life guidance.",
      features: ["One-on-one guidance", "Life direction advice", "Question & answer sessions"]
    },
    {
      icon: Clock,
      title: "Electional Astrology",
      description: "Pick the perfect time for events.",
      features: ["Optimal timing selection", "Event planning", "Auspicious moments"]
    },
    {
      icon: Briefcase,
      title: "Career & Business",
      description: "Strategic planning using planetary data.",
      features: ["Career guidance", "Business timing", "Professional development"]
    },
    {
      icon: FileText,
      title: "Astrological Reports",
      description: "Detailed written insights across themes.",
      features: ["Comprehensive reports", "Multiple life areas", "Written documentation"]
    },
    {
      icon: MapPin,
      title: "Astrocartography",
      description: "Location-based destiny exploration.",
      features: ["Geographic influences", "Relocation guidance", "Place-based insights"]
    },
    {
      icon: History,
      title: "Past Life Reading",
      description: "Connect past life themes to today's path.",
      features: ["Past life exploration", "Karmic patterns", "Soul journey insights"]
    },
    {
      icon: TrendingUp,
      title: "Transits & Progressions",
      description: "Stay in sync with cosmic movements.",
      features: ["Current influences", "Future timing", "Planetary cycles"]
    }
  ];

  return (
    <section id="services" className="py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">What we offer</span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">Our Services</h2>
          <div className="gold-divider w-24 mx-auto mb-5"></div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
            Bridging ancient astrological wisdom with modern scientific methodology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card 
              key={service.title} 
              className="group luxe-panel rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-cosmic-amber/45 hover:shadow-2xl hover:shadow-cosmic-amber/10 animate-fade-up"
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              <CardHeader>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cosmic-amber/25 to-cosmic-goldDeep/20 border border-cosmic-amber/30 group-hover:from-cosmic-amber/40 transition-colors">
                    <service.icon className="h-6 w-6 text-cosmic-gold" />
                  </div>
                  <CardTitle className="text-xl font-display">{service.title}</CardTitle>
                </div>
                <CardDescription className="text-muted-foreground">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm font-sans">
                      <div className="w-1.5 h-1.5 bg-cosmic-gold rounded-full"></div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
