import { ArrowDown, ArrowUpRight, ChartBar, Layers, Moon, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { astrologyToolPath } from '@/lib/astrologyTools';

const methodology = [
  {
    title: 'Calculate the sky',
    description: 'We calculate the positions of the Sun, Moon, and planets for the selected time. If you only know your birth date, you can start with a birthday preview.',
  },
  {
    title: 'Read the chart',
    description: 'Our Vedic readings use the Lahiri sidereal zodiac to find your Rasi (Moon sign) and Nakshatra (birth star). Birth time and place also help determine your Lagna and houses.',
  },
  {
    title: 'Put it in context',
    description: 'Your Life Reading uses chart placements to offer themes to reflect on. When you enter a birth time, it also maps the Vimshottari planetary periods in your timeline.',
  },
];

const highlights = [
  { tool: 'kundli', icon: ChartBar, number: '2', label: 'Kundli charts', detail: 'D1 Rasi and D9 Navamsa' },
  { tool: 'horoscope', icon: Moon, number: '12', label: 'Vedic Moon signs', detail: 'Daily horoscopes by Rasi' },
  { tool: 'kundli-matching', icon: Users, number: '8', label: 'Matching factors', detail: 'Ashtakoota, up to 36 points' },
  { tool: 'tarot', icon: Layers, number: '6', label: 'Cards per tarot spread', detail: 'Choose from four decks' },
] as const;

export default function AboutSection() {
  return (
    <section className="cc-home-about celestial-shell" id="about" aria-labelledby="cc-about-title">
      <div className="cc-home-about__intro">
        <div className="cc-home-about__picture">
          <img src="/images/celestial-observatory.webp" alt="An antique armillary sphere on a plum linen backdrop" loading="lazy" decoding="async" />
        </div>
        <div className="cc-home-about__body">
          <p className="celestial-kicker">About Celestial Code</p>
          <h2 className="cc-home-display" id="cc-about-title">The sky is a <em>starting point.</em></h2>
          <p>Celestial Code brings Vedic and Western astrology together with tarot. Start with the sky on a particular day, or bring a question you’d like to think through.</p>
          <Link className="celestial-text-link" to="/#methodology">
            How we build your reading <ArrowDown size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section className="cc-home-methodology" id="methodology" aria-labelledby="cc-methodology-title">
        <div className="cc-home-methodology__body">
          <h3 className="cc-home-display" id="cc-methodology-title">Our Methodology</h3>
          <p>Each chart combines calculated sky positions with the astrological tradition used to interpret them.</p>
          <dl className="cc-home-methodology__steps">
            {methodology.map(({ title, description }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="cc-home-methodology__highlights">
          {highlights.map(({ tool, icon: Icon, number, label, detail }) => (
            <Link
              className={`cc-home-methodology__highlight cc-home-methodology__highlight--${tool}`}
              key={tool}
              to={astrologyToolPath(tool)}
            >
              <span className="cc-home-methodology__icons" aria-hidden="true">
                <Icon size={24} strokeWidth={1.6} />
                <ArrowUpRight size={17} strokeWidth={1.6} />
              </span>
              <strong>{number}</strong>
              <span className="cc-home-methodology__label">{label}</span>
              <span className="cc-home-methodology__detail">{detail}</span>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
