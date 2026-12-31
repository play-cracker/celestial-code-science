
import { ArrowUpRight, Briefcase, ChartBar, ChevronDown, Clock, FileText, History, MapPin, MessageCircle, TrendingUp, Users } from 'lucide-react';
import { whatsappLink } from '@/lib/consultation';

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
    description: "Explore auspicious dates for important events.",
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
    description: "Explore how different places relate to your birth chart.",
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

export default function ServicesSection() {
  return (
    <section className="cc-home-services celestial-shell" id="services" aria-labelledby="cc-services-title">
      <div className="cc-home-services__heading">
        <h2 className="cc-home-display" id="cc-services-title">Our Services</h2>
        <p className="cc-home-services__intro">Explore personal readings, relationship astrology, and one-on-one consultations.</p>
      </div>
      <div className="cc-home-services__grid">
        {services.map(({ icon: Icon, title, description, features }) => (
          <details className="cc-home-service" name="celestial-services" key={title}>
            <summary>
              <span className="cc-home-service__icon" aria-hidden="true"><Icon size={18} strokeWidth={1.65} /></span>
              <span className="cc-home-service__preview">
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
              <ChevronDown className="cc-home-service__chevron" size={15} aria-hidden="true" />
            </summary>
            <div className="cc-home-service__details">
              <ul role="list">
                {features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <a
                href={whatsappLink(`Hi, I’d like to learn more about ${title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${title} on WhatsApp (opens in a new tab)`}
              >
                Enquire on WhatsApp <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
