import { minorMeanings, thothPipMeanings } from './tarotDeckData';

export type TarotDeckId = 'celestial' | 'rider-waite-smith' | 'marseille' | 'thoth';
export type ArcanaMode = 'full' | 'major';

export interface TarotCard {
  id: number;
  name: string;
  symbol: string;
  keywords: string[];
  upright: string;
  reversed: string;
}

export interface DrawnCard extends TarotCard {
  reversed_orientation: boolean;
  position?: string;
}

export interface DeckCard extends TarotCard {
  arcana: 'major' | 'minor';
  numberLabel: string;
  suit?: string;
  subtitle?: string;
}

export type DealtCard = DrawnCard & DeckCard;

export interface TarotDeck {
  id: TarotDeckId;
  label: string;
  description: string;
  symbol: string;
  usesReversals: boolean;
  artworkCredit: string;
  source?: { label: string; href: string };
  cards: readonly DeckCard[];
}

export const majorArcana: TarotCard[] = [
  { id: 0, name: 'The Fool', symbol: '🃏', keywords: ['New beginnings', 'Spontaneity', 'Faith'],
    upright: 'A fresh start awaits. Step forward with an open heart and trust the journey, even if the path is unknown.',
    reversed: 'Hesitation or recklessness holds you back. Look before you leap, and weigh the risk you are about to take.' },
  { id: 1, name: 'The Magician', symbol: '✨', keywords: ['Manifestation', 'Willpower', 'Skill'],
    upright: 'You have all the tools you need. Focus your intention and turn your ideas into reality now.',
    reversed: 'Scattered energy or self-doubt blocks your power. Realign your actions with your true goals.' },
  { id: 2, name: 'The High Priestess', symbol: '🌙', keywords: ['Intuition', 'Mystery', 'Inner voice'],
    upright: 'Trust your intuition. The answers you seek lie within — listen to the quiet wisdom beneath the noise.',
    reversed: 'You are ignoring your inner voice. Reconnect with your instincts before deciding.' },
  { id: 3, name: 'The Empress', symbol: '👑', keywords: ['Abundance', 'Nurturing', 'Creativity'],
    upright: 'Creativity and abundance flow. Nurture your projects and relationships and watch them flourish.',
    reversed: 'Creative blocks or neglect of self-care. Return to what truly nourishes you.' },
  { id: 4, name: 'The Emperor', symbol: '🏛️', keywords: ['Structure', 'Authority', 'Stability'],
    upright: 'Bring order and discipline to your plans. Leadership and structure create lasting results.',
    reversed: 'Rigidity or loss of control. Loosen your grip and lead with flexibility.' },
  { id: 5, name: 'The Hierophant', symbol: '📜', keywords: ['Tradition', 'Guidance', 'Wisdom'],
    upright: 'Seek wisdom from tradition or a trusted mentor. Time-honoured paths offer stability now.',
    reversed: 'Question the rules. Your own path may diverge from convention — and that is alright.' },
  { id: 6, name: 'The Lovers', symbol: '💞', keywords: ['Union', 'Choices', 'Harmony'],
    upright: 'A meaningful connection or important choice arrives. Align your decisions with your values.',
    reversed: 'Disharmony or a difficult choice. Restore balance and communicate openly.' },
  { id: 7, name: 'The Chariot', symbol: '🛡️', keywords: ['Drive', 'Willpower', 'Victory'],
    upright: 'Determination drives you to victory. Stay focused and steer your ambition with control.',
    reversed: 'Lack of direction or self-discipline. Regain control before pushing ahead.' },
  { id: 8, name: 'Strength', symbol: '🦁', keywords: ['Courage', 'Patience', 'Compassion'],
    upright: 'Inner strength and gentle courage win the day. Lead with patience, not force.',
    reversed: 'Self-doubt or raw emotion. Be kind to yourself and gather your resolve.' },
  { id: 9, name: 'The Hermit', symbol: '🔦', keywords: ['Reflection', 'Solitude', 'Insight'],
    upright: 'Step back for reflection. Solitude brings the clarity and insight you need.',
    reversed: 'Isolation or avoidance. It may be time to re-engage with the world.' },
  { id: 10, name: 'Wheel of Fortune', symbol: '🎡', keywords: ['Cycles', 'Luck', 'Change'],
    upright: 'A turn of fortune is coming. Embrace change — the cycle is moving in your favour.',
    reversed: 'Resistance to change or a run of bad luck. Hold steady; the wheel keeps turning.' },
  { id: 11, name: 'Justice', symbol: '⚖️', keywords: ['Fairness', 'Truth', 'Balance'],
    upright: 'Truth and fairness prevail. Your actions carry consequences — act with integrity.',
    reversed: 'Unfairness or avoidance of accountability. Face the truth honestly.' },
  { id: 12, name: 'The Hanged Man', symbol: '🙃', keywords: ['Surrender', 'New perspective', 'Pause'],
    upright: 'Pause and see things differently. Surrender brings unexpected insight.',
    reversed: 'Stalling or needless sacrifice. Let go of what no longer serves you.' },
  { id: 13, name: 'Death', symbol: '🦋', keywords: ['Transformation', 'Endings', 'Renewal'],
    upright: 'An ending makes way for transformation. Release the old to welcome the new.',
    reversed: 'Resistance to necessary change. Holding on only prolongs the transition.' },
  { id: 14, name: 'Temperance', symbol: '🕊️', keywords: ['Balance', 'Moderation', 'Patience'],
    upright: 'Find balance through moderation and patience. Blend opposing forces with grace.',
    reversed: 'Excess or imbalance. Recentre and bring harmony back to your life.' },
  { id: 15, name: 'The Devil', symbol: '⛓️', keywords: ['Attachment', 'Temptation', 'Shadow'],
    upright: 'Notice what binds you — habits, fears or attachments. Awareness is the first step to freedom.',
    reversed: 'You are breaking free from limiting patterns. Reclaim your power.' },
  { id: 16, name: 'The Tower', symbol: '🗼', keywords: ['Upheaval', 'Revelation', 'Awakening'],
    upright: 'Sudden change shakes the foundations, revealing truth. From disruption comes renewal.',
    reversed: 'You are avoiding an inevitable shift. Embrace the lesson before it forces itself.' },
  { id: 17, name: 'The Star', symbol: '⭐', keywords: ['Hope', 'Healing', 'Inspiration'],
    upright: 'Hope and healing shine on you. Trust the future — inspiration is on its way.',
    reversed: 'Doubt or disconnection. Reconnect with what gives you hope.' },
  { id: 18, name: 'The Moon', symbol: '🌕', keywords: ['Illusion', 'Intuition', 'Dreams'],
    upright: 'Things are not as they seem. Trust intuition over appearances and let dreams guide you.',
    reversed: 'Confusion lifts and clarity returns. Hidden truths come to light.' },
  { id: 19, name: 'The Sun', symbol: '☀️', keywords: ['Joy', 'Success', 'Vitality'],
    upright: 'Joy, success and vitality surround you. Celebrate this bright, fortunate season.',
    reversed: 'Temporary clouds over your optimism. Reconnect with simple joys.' },
  { id: 20, name: 'Judgement', symbol: '🎺', keywords: ['Awakening', 'Reckoning', 'Renewal'],
    upright: 'A moment of awakening calls you to rise. Reflect, forgive and step into your next chapter.',
    reversed: 'Self-doubt or avoidance of a calling. Listen to what is asking to be acknowledged.' },
  { id: 21, name: 'The World', symbol: '🌍', keywords: ['Completion', 'Achievement', 'Wholeness'],
    upright: 'A cycle completes in triumph. Celebrate how far you have come — wholeness is yours.',
    reversed: 'A goal is nearly complete. Tie up loose ends to reach true closure.' },
];

export const defaultTarotDeckId: TarotDeckId = 'celestial';

const romanNumerals = [
  '0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI',
];
const majorGlyphs = [
  '◇', '✦', '☾', '♕', '♔', '✥', '♡', '➳', '∞', '✧', '⊛',
  '⚖︎', '↟', '◐', '≋', '♄', 'ϟ', '☆', '☽', '☉', '◈', '◎',
];
const marseilleNumerals: Record<number, string> = { 0: '—', 4: 'IIII', 9: 'VIIII', 14: 'XIIII', 19: 'XVIIII' };
const alternateMajorOrder: Record<number, number> = { 8: 11, 11: 8 };

const elements = ['fire', 'water', 'air', 'earth'] as const;
const elementalSymbols = ['🜂', '🜄', '🜁', '🜃'];
const elementalThemes = ['Action', 'Feeling', 'Thought', 'Resources'];
const pips = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const marseillePips = ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];

const commonSuits = ['Wands', 'Cups', 'Swords', 'Pentacles'];
const commonCourt = ['Page', 'Knight', 'Queen', 'King'];

const celestialMajors: Record<number, string> = {
  0: 'The Skyfarer',
  1: 'The Starwright',
  2: 'The Veilkeeper',
  3: 'The Living Garden',
  7: 'The Comet',
  9: 'The Lantern',
  10: 'The Turning Sky',
  12: 'The Still Point',
  13: 'The Eclipse',
  14: 'The Alchemist',
  20: 'The Signal',
  21: 'The Constellation',
};

const marseilleMajors = [
  'Le Mat', 'Le Bateleur', 'La Papesse', 'L’Impératrice', 'L’Empereur', 'Le Pape',
  'L’Amoureux', 'Le Chariot', 'La Force', 'L’Hermite', 'La Roue de Fortune', 'La Justice',
  'Le Pendu', 'L’Arcane sans nom', 'Tempérance', 'Le Diable', 'La Maison Dieu',
  'L’Étoile', 'La Lune', 'Le Soleil', 'Le Jugement', 'Le Monde',
];

const thothMajors: Record<number, string> = {
  1: 'The Magus',
  2: 'The Priestess',
  8: 'Lust',
  10: 'Fortune',
  11: 'Adjustment',
  14: 'Art',
  20: 'The Aeon',
  21: 'The Universe',
};

const thothMajorReadings: Record<number, Pick<TarotCard, 'keywords' | 'upright'>> = {
  8: {
    keywords: ['Vitality', 'Desire', 'Courage'],
    upright: 'A strong desire is carrying useful energy. Give it an honest purpose and decide how far you choose to follow it.',
  },
  11: {
    keywords: ['Balance', 'Precision', 'Consequences'],
    upright: 'A small adjustment to your actions may restore balance. Notice what your choices ask of you and of those around you.',
  },
  14: {
    keywords: ['Synthesis', 'Experiment', 'Integration'],
    upright: 'Two qualities can combine into something neither could make alone. Try an experiment that needs what each brings.',
  },
  20: {
    keywords: ['Renewal', 'Awareness', 'Transition'],
    upright: 'Something has changed enough to ask for a new account of your life. Let events you now understand shape the next chapter.',
  },
};

interface DeckDefinition extends Omit<TarotDeck, 'cards'> {
  suits: string[];
  court: string[];
  majorTitles?: Record<number, string>;
}

const deckDefinitions: DeckDefinition[] = [
  {
    id: 'celestial',
    label: 'Celestial Code',
    description: 'Our house deck pairs reimagined archetypes with four suits of Embers, Tides, Blades and Orbits.',
    symbol: '✧',
    usesReversals: true,
    artworkCredit: 'Original artwork by Celestial Code.',
    suits: ['Embers', 'Tides', 'Blades', 'Orbits'],
    court: ['Seeker', 'Voyager', 'Keeper', 'Guide'],
    majorTitles: celestialMajors,
  },
  {
    id: 'rider-waite-smith',
    label: 'Rider–Waite–Smith',
    description: 'A familiar starting point with Strength VIII, Justice XI and the classic four suits.',
    symbol: '☉',
    usesReversals: true,
    artworkCredit: 'Pamela Colman Smith, 1909. Scans by Saskia Jansen. Public-domain artwork.',
    suits: commonSuits,
    court: commonCourt,
    source: {
      label: '1909 Roses & Lilies deck',
      href: 'https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies)',
    },
  },
  {
    id: 'marseille',
    label: 'Tarot de Marseille',
    description: 'A historic French tradition with Justice VIII, Force XI and an unnumbered Le Mat.',
    symbol: '❋',
    usesReversals: true,
    artworkCredit: 'Jean-Pierre Payen, 1713 design, c. 1760 printing. Courtesy of the Yale University Library.',
    suits: ['Bâtons', 'Coupes', 'Épées', 'Deniers'],
    court: ['Valet', 'Cavalier', 'Reine', 'Roi'],
    majorTitles: marseilleMajors,
    source: {
      label: 'Payen deck at the Beinecke Library',
      href: 'https://collections.library.yale.edu/catalog/32296393',
    },
  },
  {
    id: 'thoth',
    label: 'Thoth',
    description: 'The Crowley–Harris tradition features Adjustment VIII, Lust XI and an upright-only spread.',
    symbol: '✶',
    usesReversals: false,
    artworkCredit: 'Original Celestial Code illustrations for the Thoth reading system.',
    suits: ['Wands', 'Cups', 'Swords', 'Disks'],
    court: ['Princess', 'Prince', 'Queen', 'Knight'],
    majorTitles: thothMajors,
    source: {
      label: 'Thoth booklet from U.S. Games Systems',
      href: 'https://www.usgamesinc.com/files/attachments/875/PMC78_Booklet.pdf',
    },
  },
];

const buildDeck = ({ suits, court, majorTitles, ...deck }: DeckDefinition): TarotDeck => {
  const isMarseille = deck.id === 'marseille';
  const isThoth = deck.id === 'thoth';
  const trumps = majorArcana.map((card): DeckCard => {
    const number = isMarseille || isThoth ? (alternateMajorOrder[card.id] ?? card.id) : card.id;
    return {
      ...card,
      ...(isThoth ? thothMajorReadings[card.id] : undefined),
      id: number,
      arcana: 'major',
      name: majorTitles?.[card.id] ?? card.name,
      numberLabel: (isMarseille ? marseilleNumerals[number] : undefined) ?? romanNumerals[number],
      symbol: majorGlyphs[card.id],
    };
  }).sort((first, second) => first.id - second.id);

  const ranks = [...(isMarseille ? marseillePips : pips), ...court];
  const minors = elements.flatMap((element, suitIndex) => {
    const suit = suits[suitIndex];
    const suitLabel = isMarseille ? (suit === 'Épées' ? 'd’Épées' : `de ${suit}`) : `of ${suit}`;
    return minorMeanings[element].map(([theme, upright, reversed], rankIndex): DeckCard => {
      const rank = ranks[rankIndex];
      const thothReading = isThoth ? thothPipMeanings[element][rankIndex - 1] : undefined;
      return {
        id: majorArcana.length + suitIndex * ranks.length + rankIndex,
        arcana: 'minor',
        name: `${rank} ${suitLabel}`,
        suit,
        subtitle: thothReading?.[0],
        numberLabel: rankIndex === 0 ? rank : rankIndex < pips.length ? String(rankIndex + 1) : rank,
        symbol: elementalSymbols[suitIndex],
        keywords: [thothReading?.[0] ?? theme, elementalThemes[suitIndex]],
        upright: thothReading?.[1] ?? upright,
        reversed,
      };
    });
  });

  return { ...deck, cards: [...trumps, ...minors] };
};

export const tarotDecks: readonly TarotDeck[] = deckDefinitions.map(buildDeck);

export interface SpreadAnalysis {
  uprightCount: number;
  reversedCount: number;
  sentiment: 'bright' | 'balanced' | 'shadowed';
  themes: string[];
  summary: string;
}

const lower = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const firstSentence = (s: string) => {
  const match = s.match(/^[^.]*\.?/);
  return (match ? match[0] : s).trim().replace(/\.$/, '');
};

// Weaves the chosen cards (with their positions) into one cohesive reading.
export const analyseSpread = (cards: DrawnCard[], usesReversals = true): SpreadAnalysis => {
  const total = cards.length;
  const uprightCount = cards.filter((c) => !c.reversed_orientation).length;
  const reversedCount = total - uprightCount;

  const sentiment: SpreadAnalysis['sentiment'] =
    !usesReversals ? 'balanced'
      : uprightCount / total >= 0.66 ? 'bright' : reversedCount / total >= 0.66 ? 'shadowed' : 'balanced';

  // Most recurring keywords across the spread.
  const counts = new Map<string, number>();
  cards.forEach((c) => c.keywords.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1)));
  const themes = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => k);

  const orient = (c: DrawnCard) => (c.reversed_orientation ? 'reversed' : 'upright');
  const meaning = (c: DrawnCard) => lower(firstSentence(c.reversed_orientation ? c.reversed : c.upright));

  const heart = cards[0];
  const outcome = cards[total - 1];

  if (!heart || !outcome) return { uprightCount, reversedCount, sentiment, themes, summary: '' };

  const tone =
    sentiment === 'bright'
      ? 'an encouraging, forward-moving current'
      : sentiment === 'shadowed'
      ? 'a reflective, inward current that asks for patience'
      : 'a balanced current of light and shadow';

  const advice =
    sentiment === 'bright'
      ? 'Lean into this momentum and act with quiet confidence.'
      : sentiment === 'shadowed'
      ? 'Slow down, reflect, and tend to what needs healing before pushing ahead.'
      : 'Hold steady, honour both the light and the shadow, and move with intention.';

  const summary = [
    usesReversals
      ? `Across your spread, ${uprightCount} fall upright and ${reversedCount} reversed — ${tone}.`
      : 'This spread reads each card upright and considers how the cards speak to each other.',
    `It opens at ${heart.position ?? 'the heart of the matter'} with ${heart.name} (${orient(heart)}), where ${meaning(heart)}.`,
    `By ${outcome.position ?? 'the outcome'}, ${outcome.name} (${orient(outcome)}) points toward a place where ${meaning(outcome)}.`,
    `The threads weaving through the spread — ${themes.map(lower).join(', ')} — shape the message. ${advice}`,
  ].join(' ');

  return { uprightCount, reversedCount, sentiment, themes, summary };
};

export type SpreadType = 'single' | 'three';

export const spreads: Record<SpreadType, { label: string; positions: string[] }> = {
  single: { label: 'Card of the Day', positions: ['Today'] },
  three: { label: 'Past · Present · Future', positions: ['Past', 'Present', 'Future'] },
};

const shuffle = <T,>(arr: readonly T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// Return the whole deck shuffled, each card pre-assigned an orientation.
// Used for the "pick your own cards" experience.
export const shuffleDeck = (deckId?: TarotDeckId, arcana: ArcanaMode = 'major'): DealtCard[] => {
  const deck = tarotDecks.find(({ id }) => id === (deckId ?? 'rider-waite-smith')) ?? tarotDecks[0];
  const pool = arcana === 'full' ? deck.cards : deck.cards.filter((card) => card.arcana === 'major');
  const isLegacyDraw = deckId === undefined && arcana === 'major';

  return shuffle(pool).map((card) => ({
    ...card,
    symbol: isLegacyDraw ? majorArcana[card.id].symbol : card.symbol,
    reversed_orientation: deck.usesReversals && Math.random() < 0.35,
  }));
};

export const drawCards = (spread: SpreadType): DrawnCard[] => {
  const positions = spreads[spread].positions;
  const picked = shuffle(majorArcana).slice(0, positions.length);
  return picked.map((card, i) => ({
    ...card,
    reversed_orientation: Math.random() < 0.35,
    position: positions[i],
  }));
};

// Deterministic "card of the day" (stable per calendar day, IST).
export const getDailyCard = (): DrawnCard => {
  const todayIST = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }),
  );
  const seed =
    todayIST.getFullYear() * 10000 + (todayIST.getMonth() + 1) * 100 + todayIST.getDate();
  const card = majorArcana[seed % majorArcana.length];
  return { ...card, reversed_orientation: seed % 3 === 0, position: 'Today' };
};
