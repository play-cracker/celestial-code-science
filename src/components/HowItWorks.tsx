import { UserRound, Search, MessagesSquare, Compass } from 'lucide-react';

const steps = [
  { icon: UserRound, title: 'Tell us about you', text: 'Date, time and place of birth — the three things every chart needs. Takes 30 seconds.' },
  { icon: Search, title: 'Browse astrologers', text: 'Filter by skill, language and price. Read real reviews and see who is online now.' },
  { icon: MessagesSquare, title: 'Chat or call instantly', text: 'No bookings, no waiting. Tap connect and you are in — pause or switch anytime.' },
  { icon: Compass, title: 'Get clarity, not guesses', text: 'Ask anything — career, love, that gut feeling. Walk away with a plan.' },
];

const HowItWorks = () => {
  return (
    <section className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">
            Simple by design
          </span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">
            Four steps from question to clarity
          </h2>
          <div className="gold-divider w-24 mx-auto" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="relative luxe-panel rounded-2xl p-7 animate-fade-up"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <span className="absolute top-5 right-6 font-display text-5xl text-cosmic-amber/15 leading-none select-none">
                {i + 1}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cosmic-amber/30 bg-cosmic-amber/10 mb-5">
                <step.icon className="h-6 w-6 text-cosmic-gold" />
              </div>
              <h3 className="text-lg font-display text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground font-sans leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
