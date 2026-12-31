import { Link } from 'react-router-dom';
import { Sun, Layers, FileText, HeartHandshake, Sparkles, Gem, ArrowUpRight } from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/919036544997?text=Hi%2C%20I%27d%20like%20a%20reading.';

type Tile = {
  icon: typeof Sun;
  title: string;
  text: string;
  to?: string;
  href?: string;
};

const tiles: Tile[] = [
  { icon: Sun, title: 'Daily Horoscope', text: 'Your personalised daily star forecast.', to: '/horoscope' },
  { icon: Layers, title: 'Tarot Reading', text: 'Draw the cards and reveal their guidance.', to: '/tarot' },
  { icon: FileText, title: 'Free Kundli', text: 'Generate your birth chart in 30 seconds.', to: '/kundali' },
  { icon: HeartHandshake, title: 'Kundli Match', text: 'Compatibility scan across 36 gunas.', href: WHATSAPP_URL },
  { icon: Sparkles, title: 'Compatibility', text: 'Check your zodiac compatibility.', to: '/horoscope' },
  { icon: Gem, title: 'Remedies & Store', text: 'Gemstones, rudraksh and rituals.', href: WHATSAPP_URL },
];

const TileInner = ({ icon: Icon, title, text }: Tile) => (
  <>
    <div className="flex items-center justify-between mb-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cosmic-amber/25 to-cosmic-goldDeep/20 border border-cosmic-amber/30 group-hover:from-cosmic-amber/40 transition-colors">
        <Icon className="h-6 w-6 text-cosmic-gold" />
      </div>
      <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-cosmic-gold group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
    </div>
    <h3 className="text-xl font-display text-foreground mb-1.5">{title}</h3>
    <p className="text-sm text-muted-foreground font-sans leading-relaxed">{text}</p>
  </>
);

const FeatureTiles = () => {
  return (
    <section id="services" className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">
            Explore your cosmos
          </span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">
            Six ways to get life answers
          </h2>
          <div className="gold-divider w-24 mx-auto mb-5" />
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
            From a quick daily reading to a full birth-chart consultation — choose your path to clarity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiles.map((tile, i) =>
            tile.to ? (
              <Link
                key={tile.title}
                to={tile.to}
                className="group luxe-panel rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-cosmic-amber/45 animate-fade-up"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <TileInner {...tile} />
              </Link>
            ) : (
              <a
                key={tile.title}
                href={tile.href}
                target="_blank"
                rel="noreferrer"
                className="group luxe-panel rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-cosmic-amber/45 animate-fade-up"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <TileInner {...tile} />
              </a>
            ),
          )}
        </div>
      </div>
    </section>
  );
};

export default FeatureTiles;
