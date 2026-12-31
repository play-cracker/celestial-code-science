import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { zodiacSigns, getHoroscope } from '@/lib/horoscope';

const ZodiacStrip = () => {
  const [selected, setSelected] = useState('Aries');

  const sign = useMemo(
    () => zodiacSigns.find((s) => s.name === selected) ?? zodiacSigns[0],
    [selected],
  );
  const reading = useMemo(() => getHoroscope(selected), [selected]);

  return (
    <section className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">
            Your daily reading
          </span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">
            Pick your sign. Read your day.
          </h2>
          <div className="gold-divider w-24 mx-auto mb-5" />
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
            Twelve signs, one rotation. Tap yours to reveal what the stars have in store today.
          </p>
        </div>

        {/* Sign selector */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-10">
          {zodiacSigns.map((s) => {
            const active = s.name === selected;
            return (
              <button
                key={s.name}
                onClick={() => setSelected(s.name)}
                className={`group flex flex-col items-center gap-1 rounded-2xl border p-4 transition-all duration-300 ${
                  active
                    ? 'border-cosmic-amber/60 bg-cosmic-amber/10 shadow-lg shadow-cosmic-amber/10 -translate-y-0.5'
                    : 'border-cosmic-amber/15 bg-cosmic-slate/30 hover:border-cosmic-amber/40 hover:-translate-y-0.5'
                }`}
              >
                <span className={`text-2xl transition-transform group-hover:scale-110 ${active ? 'text-cosmic-gold' : 'text-foreground/70'}`}>
                  {s.symbol}
                </span>
                <span className="text-sm font-sans font-medium text-foreground">{s.name}</span>
                <span className="text-[0.65rem] text-muted-foreground font-sans">{s.dates}</span>
              </button>
            );
          })}
        </div>

        {/* Reading card */}
        <div className="luxe-panel rounded-3xl p-8 md:p-10 max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-2 md:text-center shrink-0">
              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-cosmic-amber/30 bg-cosmic-amber/10 text-4xl text-cosmic-gold">
                {sign.symbol}
              </span>
              <div className="md:mt-2">
                <h3 className="text-2xl font-display text-foreground">{sign.name}</h3>
                <p className="text-sm text-muted-foreground font-sans">{sign.dates}</p>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-cosmic-gold/80 font-sans mb-3">
                <Sparkles className="h-4 w-4" />
                {reading.dateFormatted}
              </div>
              <p className="text-lg text-foreground/90 font-sans leading-relaxed mb-5">
                {reading.horoscope}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Mood', value: reading.mood },
                  { label: 'Lucky No.', value: String(reading.luckyNumber) },
                  { label: 'Color', value: reading.color },
                  { label: 'Match', value: reading.compatibility },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-cosmic-amber/15 bg-cosmic-navy/40 p-3 text-center">
                    <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground font-sans">{stat.label}</p>
                    <p className="mt-1 text-sm font-semibold text-cosmic-gold font-sans">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link to="/horoscope">
              <Button
                variant="outline"
                className="border border-cosmic-amber/50 bg-transparent hover:bg-cosmic-amber/10 text-cosmic-gold rounded-full px-7 py-5"
              >
                See full horoscope &amp; all signs
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ZodiacStrip;
