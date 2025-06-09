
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
    <section id="services" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Our Services</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Bridging the gap between ancient astrological wisdom and modern scientific methodology
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card 
              key={service.title} 
              className="glass hover:bg-white/20 transition-all duration-300 animate-float border-cosmic-amber/30"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader>
                <div className="flex items-center space-x-3 mb-3">
                  <service.icon className="h-8 w-8 text-cosmic-amber" />
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                </div>
                <CardDescription className="text-muted-foreground">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-cosmic-amber rounded-full"></div>
                      <span>{feature}</span>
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
