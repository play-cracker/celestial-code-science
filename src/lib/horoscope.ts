// Self-contained, client-side daily horoscope engine.
// No backend / API keys required. Values are deterministic per day + sign,
// so they stay stable through the day and refresh automatically at midnight (IST).

export interface ZodiacSign {
  name: string;
  symbol: string;
  emoji: string;
  dates: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  ruler: string;
}

export const zodiacSigns: ZodiacSign[] = [
  { name: 'Aries', symbol: '♈', emoji: '🐏', dates: 'Mar 21 - Apr 19', element: 'Fire', ruler: 'Mars' },
  { name: 'Taurus', symbol: '♉', emoji: '🐂', dates: 'Apr 20 - May 20', element: 'Earth', ruler: 'Venus' },
  { name: 'Gemini', symbol: '♊', emoji: '👯', dates: 'May 21 - Jun 20', element: 'Air', ruler: 'Mercury' },
  { name: 'Cancer', symbol: '♋', emoji: '🦀', dates: 'Jun 21 - Jul 22', element: 'Water', ruler: 'Moon' },
  { name: 'Leo', symbol: '♌', emoji: '🦁', dates: 'Jul 23 - Aug 22', element: 'Fire', ruler: 'Sun' },
  { name: 'Virgo', symbol: '♍', emoji: '🌾', dates: 'Aug 23 - Sep 22', element: 'Earth', ruler: 'Mercury' },
  { name: 'Libra', symbol: '♎', emoji: '⚖️', dates: 'Sep 23 - Oct 22', element: 'Air', ruler: 'Venus' },
  { name: 'Scorpio', symbol: '♏', emoji: '🦂', dates: 'Oct 23 - Nov 21', element: 'Water', ruler: 'Pluto' },
  { name: 'Sagittarius', symbol: '♐', emoji: '🏹', dates: 'Nov 22 - Dec 21', element: 'Fire', ruler: 'Jupiter' },
  { name: 'Capricorn', symbol: '♑', emoji: '🐐', dates: 'Dec 22 - Jan 19', element: 'Earth', ruler: 'Saturn' },
  { name: 'Aquarius', symbol: '♒', emoji: '🏺', dates: 'Jan 20 - Feb 18', element: 'Air', ruler: 'Uranus' },
  { name: 'Pisces', symbol: '♓', emoji: '🐟', dates: 'Feb 19 - Mar 20', element: 'Water', ruler: 'Neptune' },
];

export interface HoroscopeReading {
  sign: string;
  name: string;
  dateISO: string;
  dateFormatted: string;
  horoscope: string;
  compatibility: string;
  luckyNumber: number;
  luckyTime: string;
  color: string;
  mood: string;
}

interface SignProfile {
  compatibility: string;
  colors: string[];
  moods: string[];
  openings: string[];
  themes: string[];
}

const profiles: Record<string, SignProfile> = {
  aries: {
    compatibility: 'Leo & Sagittarius',
    colors: ['Crimson Red', 'Scarlet', 'Burnished Gold'],
    moods: ['Dynamic & Confident', 'Bold & Driven', 'Fearless'],
    openings: [
      'Mars charges your ambition today',
      'A spark of pioneering energy moves through you',
      'Your inner fire is impossible to ignore',
    ],
    themes: [
      'lead with courage but pause before reacting on impulse — your timing matters more than your speed.',
      'a bold first move opens a door that hesitation would have kept shut.',
      'channel restless energy into one decisive action rather than many scattered ones.',
    ],
  },
  taurus: {
    compatibility: 'Virgo & Capricorn',
    colors: ['Emerald Green', 'Forest Moss', 'Rose Gold'],
    moods: ['Grounded & Serene', 'Steady', 'Sensual & Calm'],
    openings: [
      'Venus blesses your sense of stability',
      'The earth beneath you feels especially solid',
      'Comfort and quiet luxury call to you',
    ],
    themes: [
      'build slowly and deliberately — one practical step today strengthens a long-term plan.',
      'invest in what lasts; quick gains will fade, but patience compounds.',
      'let your steady, reliable nature draw the right people closer.',
    ],
  },
  gemini: {
    compatibility: 'Libra & Aquarius',
    colors: ['Bright Yellow', 'Citrine', 'Silver'],
    moods: ['Curious & Sociable', 'Quick-witted', 'Playful'],
    openings: [
      'Mercury sharpens your words today',
      'Conversation becomes your superpower',
      'Ideas arrive faster than you can write them down',
    ],
    themes: [
      'ask better questions and follow up — the right exchange opens an unexpected door.',
      'focus your scattered brilliance on a single thread and watch it unravel a solution.',
      'learning something new today will pay you back tenfold.',
    ],
  },
  cancer: {
    compatibility: 'Scorpio & Pisces',
    colors: ['Pearl Silver', 'Moonstone White', 'Sea Glass'],
    moods: ['Intuitive & Caring', 'Tender', 'Reflective'],
    openings: [
      'The Moon heightens your intuition',
      'Your emotional radar is finely tuned today',
      'Home and heart take center stage',
    ],
    themes: [
      'trust your gut about people — small acts of care bring big emotional clarity.',
      'tend to your inner world first; from there, everything outside settles too.',
      'a nurturing gesture you make will quietly return to you.',
    ],
  },
  leo: {
    compatibility: 'Aries & Sagittarius',
    colors: ['Royal Gold', 'Amber', 'Sunset Orange'],
    moods: ['Radiant & Generous', 'Magnetic', 'Warm-hearted'],
    openings: [
      'The Sun illuminates your path',
      'Your presence is magnetic today',
      'A spotlight naturally finds you',
    ],
    themes: [
      'share credit generously — your warmth attracts the recognition you seek.',
      'let creativity lead your choices; the bold, beautiful option is the right one.',
      'lead with the heart and others will gladly follow.',
    ],
  },
  virgo: {
    compatibility: 'Taurus & Capricorn',
    colors: ['Deep Navy', 'Sage', 'Pewter'],
    moods: ['Precise & Productive', 'Discerning', 'Clear-headed'],
    openings: [
      'Mercury sharpens your analytical edge',
      'Details snap into focus today',
      'Order brings you a quiet kind of power',
    ],
    themes: [
      'simplify and organize — the small fix you spot now prevents a large problem later.',
      'your methodical approach leads to a breakthrough others have missed.',
      'tend to your wellbeing; a steadier body steadies the mind.',
    ],
  },
  libra: {
    compatibility: 'Gemini & Aquarius',
    colors: ['Soft Pink', 'Champagne', 'Sky Blue'],
    moods: ['Balanced & Harmonious', 'Graceful', 'Diplomatic'],
    openings: [
      'Venus brings harmony to your relationships',
      'Beauty and balance guide your day',
      'A peacemaking instinct serves you well',
    ],
    themes: [
      'choose fairness over people-pleasing — honest words restore real harmony.',
      'a graceful compromise today turns tension into partnership.',
      'surround yourself with beauty; it realigns your inner compass.',
    ],
  },
  scorpio: {
    compatibility: 'Cancer & Pisces',
    colors: ['Deep Maroon', 'Obsidian', 'Plum'],
    moods: ['Intense & Perceptive', 'Magnetic', 'Focused'],
    openings: [
      'Pluto deepens your insight today',
      'You see clearly beneath the surface',
      'Hidden truths reveal themselves to you',
    ],
    themes: [
      'trust what you sense beneath the words and set a clear, firm boundary.',
      'depth brings the answer — investigate quietly and you will uncover it.',
      'transform something you have outgrown into fuel for what comes next.',
    ],
  },
  sagittarius: {
    compatibility: 'Aries & Leo',
    colors: ['Royal Purple', 'Turquoise', 'Bronze'],
    moods: ['Adventurous & Optimistic', 'Expansive', 'Free-spirited'],
    openings: [
      'Jupiter expands your horizons',
      'A craving for adventure stirs in you',
      'Optimism opens unexpected roads',
    ],
    themes: [
      'explore a fresh idea, but ground your big vision with one realistic next step.',
      'honesty serves you — temper it with a little tact and doors fly open.',
      'a leap toward learning or travel rewards your courage.',
    ],
  },
  capricorn: {
    compatibility: 'Taurus & Virgo',
    colors: ['Earth Brown', 'Charcoal', 'Slate Grey'],
    moods: ['Determined & Practical', 'Composed', 'Ambitious'],
    openings: [
      'Saturn rewards your discipline today',
      'Patience quietly turns into progress',
      'Your steady climb gains real ground',
    ],
    themes: [
      'prioritize what truly moves the needle and let distractions fall away.',
      'slow and strategic wins today — resist the urge to rush a key decision.',
      'an authority figure may offer the opportunity you have been working toward.',
    ],
  },
  aquarius: {
    compatibility: 'Gemini & Libra',
    colors: ['Electric Blue', 'Indigo', 'Silver Frost'],
    moods: ['Innovative & Independent', 'Visionary', 'Original'],
    openings: [
      'Uranus sparks your innovative mind',
      'A flash of original thinking strikes',
      'You see the future before others do',
    ],
    themes: [
      'share your unconventional idea with the right ally — it solves an old problem.',
      'your independence is a strength today; trust your unique angle.',
      'a group effort or friendship brings an unexpected breakthrough.',
    ],
  },
  pisces: {
    compatibility: 'Cancer & Scorpio',
    colors: ['Ocean Teal', 'Lavender', 'Sea Foam'],
    moods: ['Dreamy & Compassionate', 'Imaginative', 'Gentle'],
    openings: [
      'Neptune heightens your imagination',
      'Creativity and compassion flow freely',
      'Your intuition speaks in soft, clear signals',
    ],
    themes: [
      'protect your time and energy — avoid absorbing everyone else’s stress today.',
      'let art, music, or water restore you; inspiration is waiting there.',
      'trust a quiet psychic nudge about a person or choice.',
    ],
  },
};

const luckyTimes = [
  '6 AM – 8 AM', '8 AM – 10 AM', '10 AM – 12 PM', '12 PM – 2 PM',
  '2 PM – 4 PM', '4 PM – 6 PM', '6 PM – 8 PM', '8 PM – 10 PM',
];

// Simple deterministic string hash (FNV-1a style).
const hashString = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

// Current date in IST (YYYY-MM-DD).
export const getISTDateISO = (date = new Date()): string => {
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + istOffset).toISOString().split('T')[0];
};

export const formatISTDate = (iso: string): string => {
  const date = new Date(iso + 'T00:00:00Z');
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(date.getTime() + istOffset);
  return ist.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
};

// Normalize the index so signed-shift seeds (which can be negative) always map
// to a valid, positive position within the array.
const pick = <T,>(arr: T[], seed: number): T =>
  arr[((Math.trunc(seed) % arr.length) + arr.length) % arr.length];

// Pick an item different from `exclude` where possible.
const pickDistinct = <T,>(arr: T[], seed: number, exclude: T): T => {
  const choice = pick(arr, seed);
  if (choice !== exclude || arr.length < 2) return choice;
  const idx = ((Math.trunc(seed) % arr.length) + arr.length) % arr.length;
  return arr[(idx + 1) % arr.length];
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// `detail` controls reading depth: 'short' for teasers (home strip),
// 'full' for the dedicated Daily Horoscope page (longer, more specific).
export const getHoroscope = (
  signName: string,
  dateISO = getISTDateISO(),
  detail: 'short' | 'full' = 'short',
): HoroscopeReading => {
  const key = signName.toLowerCase();
  const profile = profiles[key];
  const meta = zodiacSigns.find((s) => s.name.toLowerCase() === key);
  const seed = hashString(`${key}-${dateISO}`);

  const opening = pick(profile.openings, seed);
  const theme = pick(profile.themes, seed >> 3);
  let horoscope = `${opening} — ${theme}`;

  if (detail === 'full') {
    const second = pickDistinct(profile.themes, seed >> 11, theme);
    const element = meta?.element ?? 'celestial';
    const ruler = meta?.ruler ?? 'the stars';
    horoscope =
      `${opening} — ${theme} ${capitalize(second)} ` +
      `As a ${element} sign ruled by ${ruler}, trust this energy to guide your choices today.`;
  }

  return {
    sign: key,
    name: meta?.name ?? signName,
    dateISO,
    dateFormatted: formatISTDate(dateISO),
    horoscope: horoscope.charAt(0).toUpperCase() + horoscope.slice(1),
    compatibility: profile.compatibility,
    luckyNumber: (seed % 60) + 1,
    luckyTime: pick(luckyTimes, seed >> 5),
    color: pick(profile.colors, seed >> 7),
    mood: pick(profile.moods, seed >> 9),
  };
};
