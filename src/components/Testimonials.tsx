import { Star, Quote } from 'lucide-react';

interface Review {
  name: string;
  sign: string;
  text: string;
}

const reviews: Review[] = [
  { name: 'Ananya R.', sign: 'Libra', text: 'I almost didn’t ask, but the reading was scarily accurate. Got real clarity on a career decision I’d been stuck on for months.' },
  { name: 'Vikram S.', sign: 'Scorpio', text: 'No vague predictions — just honest, practical guidance. The astrologer answered within minutes and felt genuinely caring.' },
  { name: 'Meera J.', sign: 'Cancer', text: 'The Kundli matching report was detailed and easy to understand. It helped my family have a much calmer conversation.' },
  { name: 'Rohan T.', sign: 'Aries', text: 'I was skeptical at first, but the timing predictions were spot on. Landed the job exactly in the window they mentioned.' },
  { name: 'Priya N.', sign: 'Pisces', text: 'The reading felt like a warm conversation with someone who truly understood me. I left feeling calm and hopeful.' },
  { name: 'Karthik M.', sign: 'Capricorn', text: 'Practical remedies that actually fit my routine. No fear-mongering, just clear steps. Highly recommend.' },
  { name: 'Sneha P.', sign: 'Virgo', text: 'My daily horoscope here is the first thing I read every morning. Subtle, thoughtful, and surprisingly on point.' },
  { name: 'Aditya K.', sign: 'Leo', text: 'Got my full birth chart explained in plain language. Finally understand why I react the way I do under pressure.' },
  { name: 'Divya S.', sign: 'Taurus', text: 'The compatibility insights helped me communicate better with my partner. Small shifts, big difference.' },
  { name: 'Manish G.', sign: 'Gemini', text: 'Quick, kind, and refreshingly honest. They told me what I needed to hear, not just what I wanted to.' },
  { name: 'Ritu A.', sign: 'Aquarius', text: 'I’ve tried other apps, but the guidance here feels personal and grounded. It never feels generic.' },
  { name: 'Sahil V.', sign: 'Sagittarius', text: 'The career reading gave me the push to finally start my own thing. Six months in and it’s going great.' },
  { name: 'Neha D.', sign: 'Cancer', text: 'Compassionate and precise. The remedies were simple and I actually felt lighter within a couple of weeks.' },
  { name: 'Arjun B.', sign: 'Scorpio', text: 'Deep, intuitive, and accurate. They picked up on things I hadn’t told anyone. Genuinely impressed.' },
  { name: 'Pooja R.', sign: 'Libra', text: 'Balanced advice that respected my own judgment. I felt guided, not told what to do.' },
  { name: 'Vivek S.', sign: 'Aries', text: 'Straightforward and energizing. Helped me prioritize what actually matters this year.' },
  { name: 'Lakshmi K.', sign: 'Virgo', text: 'The detail in the analysis was incredible. Every prediction had a clear reason behind it.' },
  { name: 'Tarun M.', sign: 'Capricorn', text: 'Disciplined, no-nonsense guidance that matched my personality perfectly. Worth every minute.' },
  { name: 'Ishita J.', sign: 'Pisces', text: 'Gentle and reassuring during a tough phase. The reading gave me a sense of direction I badly needed.' },
  { name: 'Nikhil P.', sign: 'Leo', text: 'Charismatic and confident delivery, but backed by real insight. I keep coming back for the clarity.' },
  { name: 'Anjali T.', sign: 'Taurus', text: 'Steady, practical, and warm. The financial timing tips were genuinely useful.' },
  { name: 'Gaurav S.', sign: 'Gemini', text: 'Loved how curious and thorough the session was. Every question got a thoughtful answer.' },
  { name: 'Shreya N.', sign: 'Aquarius', text: 'Fresh perspective that helped me think differently about an old problem. Truly a breakthrough.' },
];

const midpoint = Math.ceil(reviews.length / 2);
const rowOne = reviews.slice(0, midpoint);
const rowTwo = reviews.slice(midpoint);

const ReviewCard = ({ review }: { review: Review }) => (
  <div className="luxe-panel rounded-2xl p-7 flex flex-col w-[300px] sm:w-[340px] h-[260px] shrink-0">
    <Quote className="h-8 w-8 text-cosmic-amber/40 mb-3 shrink-0" />
    <p className="text-foreground/90 font-sans leading-relaxed flex-1 overflow-hidden line-clamp-4">{review.text}</p>
    <div className="mt-6 flex items-center justify-between">
      <div>
        <p className="font-display text-foreground">{review.name}</p>
        <p className="text-xs text-muted-foreground font-sans">{review.sign}</p>
      </div>
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, s) => (
          <Star key={s} className="h-4 w-4 fill-cosmic-gold text-cosmic-gold" />
        ))}
      </div>
    </div>
  </div>
);

const MarqueeRow = ({
  items,
  reverse = false,
  duration = 60,
}: {
  items: Review[];
  reverse?: boolean;
  duration?: number;
}) => (
  <div className="marquee">
    <div
      className={`marquee__track gap-6 ${reverse ? 'marquee__track--reverse' : ''}`}
      style={{ ['--marquee-duration' as string]: `${duration}s` }}
    >
      {[...items, ...items].map((review, i) => (
        <ReviewCard key={`${review.name}-${i}`} review={review} />
      ))}
    </div>
  </div>
);

const Testimonials = () => {
  return (
    <section className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block text-xs uppercase tracking-[0.35em] text-cosmic-gold/80 font-sans mb-4">
            From people who almost didn’t ask
          </span>
          <h2 className="text-4xl md:text-5xl font-display gradient-text mb-4">
            Loved by seekers like you
          </h2>
          <div className="gold-divider w-24 mx-auto" />
        </div>

        <div className="space-y-6">
          <MarqueeRow items={rowOne} duration={70} />
          <MarqueeRow items={rowTwo} reverse duration={80} />
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
