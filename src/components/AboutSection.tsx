
import { Card, CardContent } from '@/components/ui/card';
import { Award, Users, TrendingUp, Clock } from 'lucide-react';

const AboutSection = () => {
  const stats = [
    { icon: Users, value: "1000+", label: "Clients Served" },
    { icon: TrendingUp, value: "95%", label: "Accuracy Rate" },
    { icon: Award, value: "15+", label: "Years Experience" },
    { icon: Clock, value: "24/7", label: "Support Available" }
  ];

  return (
    <section id="about" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold gradient-text leading-relaxed pb-2">
              Our Methodology
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              At Celestial Code, we revolutionize astrology by combining time-tested astrological principles 
              with cutting-edge scientific methodologies. Our approach ensures unprecedented accuracy in 
              predictions and insights.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-gold rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-cosmic-gold">Data-Driven Analysis</h3>
                  <p className="text-muted-foreground">
                    We utilize advanced mathematical models and statistical analysis to validate 
                    and enhance traditional astrological interpretations.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-purple rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-cosmic-purple">Scientific Validation</h3>
                  <p className="text-muted-foreground">
                    Every prediction undergoes rigorous testing and peer review to ensure 
                    the highest standards of accuracy and reliability.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-cosmic-blue rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-cosmic-blue">Personalized Insights</h3>
                  <p className="text-muted-foreground">
                    Our algorithms create highly personalized readings that adapt to your 
                    unique cosmic signature and life circumstances.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-6">
            {stats.map((stat, index) => (
              <Card 
                key={stat.label} 
                className="glass border-cosmic-purple/30 text-center p-6 animate-float"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <CardContent className="p-0">
                  <stat.icon className="h-12 w-12 text-cosmic-gold mx-auto mb-4" />
                  <div className="text-3xl font-bold gradient-text mb-2">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
