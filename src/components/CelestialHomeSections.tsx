import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { astrologyToolPath } from '@/lib/astrologyTools';
import { contactEmail, contactPhone, contactPhoneLink, privateLifeReadingLink, privateSessionLink, whatsappLink } from '@/lib/consultation';
import ServicesSection from './ServicesSection';
import './celestial-home-sections.css';

const tools = [
  {
    id: 'life',
    to: astrologyToolPath('life-reading'),
    title: 'Life Reading',
    description: 'See where the planets were on your birthday and reflect on the chapters of your life.',
    symbol: '✦',
  },
  {
    id: 'horoscope',
    to: astrologyToolPath('horoscope'),
    title: 'Daily Horoscope',
    description: 'Read today’s Vedic horoscope using your Moon sign, or Rasi.',
    symbol: '☉',
  },
  {
    id: 'tarot',
    to: astrologyToolPath('tarot'),
    title: 'Tarot Reading',
    description: 'Choose a deck and draw six cards to explore a question from different angles.',
    symbol: '✧',
  },
  {
    id: 'kundli',
    to: astrologyToolPath('kundli'),
    title: 'Free Kundli',
    description: 'Explore your D1 Rasi and D9 Navamsa charts, including your Lagna and Nakshatra.',
    symbol: '✦',
  },
  {
    id: 'matching',
    to: astrologyToolPath('kundli-matching'),
    title: 'Kundli Matching',
    description: 'Compare two Vedic charts and see how the traditional matching points are calculated.',
    symbol: '◇',
  },
  {
    id: 'numerology',
    to: astrologyToolPath('numerology'),
    title: 'Numerology',
    description: 'Use your birth date or name to calculate your Life Path and Expression numbers.',
    symbol: '9',
  },
] as const;

const personalServices = [
  { title: 'Life Reading', href: privateLifeReadingLink },
  { title: 'Kundli matching', href: whatsappLink('Hi, I’d like to ask about Kundli matching.') },
  { title: 'Remedies and store', href: whatsappLink('Hi, I’d like to ask about remedies and your store.') },
];

export default function CelestialHomeSections() {
  return (
    <>
      <section className="cc-home-tools celestial-shell" id="tools" aria-labelledby="cc-tools-title">
        <h2 className="cc-home-display" id="cc-tools-title">Find your reading</h2>
        <div className="cc-home-tools__grid">
          {tools.map(({ id, to, title, description, symbol }) => (
            <Link
              key={id}
              to={to}
              className={`cc-home-tool cc-home-tool--${id}`}
              aria-labelledby={`cc-tool-title-${id}`}
              aria-describedby={`cc-tool-description-${id}`}
            >
              <span className="cc-home-tool__motif" aria-hidden="true"><span>{symbol}</span></span>
              <div className="cc-home-tool__copy">
                <h3 id={`cc-tool-title-${id}`}>{title}</h3>
                <p id={`cc-tool-description-${id}`}>{description}</p>
              </div>
              <ArrowUpRight className="cc-home-tool__arrow" size={20} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <ServicesSection />

      <section className="cc-home-about celestial-shell" id="about" aria-labelledby="cc-about-title">
        <div className="cc-home-about__picture">
          <img src="/images/celestial-observatory.webp" alt="An antique armillary sphere on a plum linen backdrop" loading="lazy" decoding="async" />
        </div>
        <div className="cc-home-about__body">
          <p className="celestial-kicker">About Celestial Code</p>
          <h2 className="cc-home-display" id="cc-about-title">The sky is a <em>starting point.</em></h2>
          <p>Celestial Code brings Vedic and Western astrology together with tarot. Start with the sky on a particular day, or bring a question you’d like to think through.</p>
          <dl className="cc-home-about__notes">
            <div>
              <dt>How we map the sky</dt>
              <dd>The interactive chart calculates where the Sun, Moon, and planets sit along the zodiac at a given time.</dd>
            </div>
            <div>
              <dt>How to use a reading</dt>
              <dd>Use the prompts to notice what resonates, wherever you are in your own story.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="cc-home-contact celestial-shell" id="contact" aria-labelledby="cc-contact-title">
        <div className="cc-home-contact__panel">
          <div className="cc-home-contact__intro">
            <h2 className="cc-home-display" id="cc-contact-title">Private sessions</h2>
            <p>Discuss your Life Reading, birth chart, or questions one-on-one with an astrologer.</p>
            <a className="cc-home-contact__primary" href={privateSessionLink} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              Ask about a private session
            </a>
            <ul className="cc-home-contact__details" aria-label="Contact details">
              <li>
                <a href={contactPhoneLink}><Phone size={16} aria-hidden="true" /><span>{contactPhone}</span></a>
              </li>
              <li>
                <a href={`mailto:${contactEmail}`}><Mail size={16} aria-hidden="true" /><span>{contactEmail}</span></a>
              </li>
            </ul>
          </div>
          <ul className="cc-home-contact__links" aria-label="Personal services">
            {personalServices.map(({ title, href }) => (
              <li key={title}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {title}
                  <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
