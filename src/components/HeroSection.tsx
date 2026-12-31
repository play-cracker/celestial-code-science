
import { Button } from '@/components/ui/button';
import { Star, ArrowRight, Calendar, MessageCircle, ShieldCheck, Clock, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import ZodiacWheel from '@/components/ZodiacWheel';

const WHATSAPP_URL = 'https://wa.me/919036544997?text=Hi%2C%20I%27d%20like%20to%20talk%20to%20an%20astrologer.';

const HeroSection = () => {
  const trust = [
    { icon: ShieldCheck, title: 'Verified, not viral', text: 'Every astrologer clears a 3-stage screening — credentials, blind tests, customer audits.' },
    { icon: Clock, title: 'Answers in minutes', text: 'No appointments, no queues. Connect with an expert who is online right now.' },
    { icon: Globe, title: 'In your language', text: 'Hindi, English, Tamil, Telugu, Bengali and more — your stars, your tongue.' },
  ];

  return (
    <section id="home" className="min-h-screen flex items-center relative celestial-bg pt-28 md:pt-32 pb-16 z-10">
      {/* Soft luxe background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cosmic-amber/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cosmic-steel/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-8 items-center">
          {/* Left: copy */}
          <div className="text-center lg:text-left space-y-7 animate-fade-up">
            {/* Live status pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-cosmic-amber/25 bg-cosmic-slate/40 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-sm font-sans">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400/70"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-400"></span>
              </span>
              <span className="text-foreground/90">Astrologers online now</span>
            </div>

            {/* Headline */}
            <h1 className="font-display font-semibold leading-[1.05] text-5xl sm:text-6xl md:text-7xl">
              <span className="block text-foreground">Talk to expert</span>
              <span className="block gradient-text">astrologers, right now</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
              Real answers for love, career and life — guided by ancient wisdom and modern science. Chat instantly or read your free daily horoscope.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-1">
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                <Button
                  size="lg"
                  className="group w-full sm:w-auto bg-gradient-to-r from-cosmic-goldDeep via-cosmic-amber to-cosmic-gold text-cosmic-navy font-semibold px-9 py-6 text-base rounded-full shadow-xl shadow-cosmic-amber/25 transition-all duration-300 hover:scale-[1.03] hover:shadow-cosmic-amber/40"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Chat with an Astrologer
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </a>
              <Link to="/horoscope">
                <Button
                  variant="outline"
                  size="lg"
                  className="group w-full sm:w-auto border border-cosmic-amber/50 bg-transparent hover:bg-cosmic-amber/10 text-cosmic-gold px-9 py-6 text-base rounded-full backdrop-blur-sm transition-all duration-300 hover:scale-[1.03]"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Read Today's Horoscope
                </Button>
              </Link>
            </div>

            {/* Inline social proof */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-3 pt-3 text-sm font-sans text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-cosmic-gold text-cosmic-gold" />
                <span className="font-semibold text-foreground">4.9</span> average rating
              </span>
              <span className="hidden sm:inline h-4 w-px bg-cosmic-amber/30"></span>
              <span><span className="font-semibold text-foreground">10,000+</span> readings delivered</span>
              <span className="hidden sm:inline h-4 w-px bg-cosmic-amber/30"></span>
              <span><span className="font-semibold text-foreground">15+</span> years</span>
            </div>
          </div>

          {/* Right: rotating universe */}
          <div className="relative animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <ZodiacWheel />
          </div>
        </div>

        {/* Trust cards */}
        <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto pt-16">
          {trust.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="luxe-panel rounded-2xl p-6 text-left animate-fade-up"
              style={{ animationDelay: `${0.1 + i * 0.08}s` }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cosmic-amber/30 bg-cosmic-amber/10 mb-4">
                <Icon className="h-5 w-5 text-cosmic-gold" />
              </div>
              <h3 className="text-lg font-display text-foreground mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground font-sans leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
