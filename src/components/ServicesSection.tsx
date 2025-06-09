
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartBar, Calculator, BookOpen, Zap, Microscope, Target } from 'lucide-react';

const ServicesSection = () => {
  const services = [
    {
      icon: ChartBar,
      title: "Natal Chart Analysis",
      description: "Comprehensive birth chart interpretation using advanced mathematical algorithms and traditional astrological wisdom.",
      features: ["Precise planetary calculations", "Statistical pattern recognition", "Personality trait mapping"]
    },
    {
      icon: Calculator,
      title: "Predictive Modeling",
      description: "Future trend analysis combining astrological transits with data-driven predictive models.",
      features: ["Transit timing calculations", "Probability assessments", "Timeline optimization"]
    },
    {
      icon: BookOpen,
      title: "Compatibility Analysis",
      description: "Relationship compatibility assessment using synastry analysis and behavioral science metrics.",
      features: ["Synastry calculations", "Communication patterns", "Long-term compatibility scores"]
    },
    {
      icon: Zap,
      title: "Life Timing",
      description: "Optimal timing for major life decisions using planetary cycles and statistical analysis.",
      features: ["Career transition timing", "Investment opportunities", "Relationship milestones"]
    },
    {
      icon: Microscope,
      title: "Research Consultations",
      description: "Custom astrological research projects with scientific methodology and peer review.",
      features: ["Hypothesis testing", "Data validation", "Research documentation"]
    },
    {
      icon: Target,
      title: "Goal Optimization",
      description: "Strategic planning sessions that align personal objectives with cosmic cycles.",
      features: ["Goal setting frameworks", "Progress tracking", "Milestone planning"]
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
              className="glass hover:bg-white/20 transition-all duration-300 animate-float border-cosmic-purple/30"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader>
                <div className="flex items-center space-x-3 mb-3">
                  <service.icon className="h-8 w-8 text-cosmic-gold" />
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
                      <div className="w-1.5 h-1.5 bg-cosmic-gold rounded-full"></div>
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
