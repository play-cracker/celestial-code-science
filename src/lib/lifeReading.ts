import { Body, Ecliptic, GeoVector, SunPosition } from 'astronomy-engine';
import { zodiacSigns, type ZodiacSign } from './horoscope';
import { getVedicRasiPredictions, lahiriAyanamsa, VEDIC_NAKSHATRAS, VEDIC_RASI_NAMES, type VedicChart } from './kundali';
import { birthStarPortraits, signPortraits } from './lifePortraitNotes';

export type LifeAheadCategory = 'Career' | 'Money' | 'Love' | 'Home' | 'Travel' | 'Personal';

export interface LifeTimelineStage {
  id: string;
  title: string;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  current: boolean;
  prompt: string;
}

export interface LifeAheadWindow {
  id: string;
  title: string;
  start: Date;
  end: Date;
  category: LifeAheadCategory;
  prompt: string;
  basis: string;
}

export interface LifeTopic {
  category: 'Career' | 'Love' | 'Money' | 'Wellbeing';
  title: string;
  description: string;
  basis: string;
  prompt: string;
}

export interface LifeLuckyPick {
  label: string;
  value: string;
  description: string;
}

export interface LifeReadingData {
  currentAge: number;
  past: LifeTimelineStage[];
  ahead: LifeAheadWindow[];
  topics: LifeTopic[];
  lucky: LifeLuckyPick[];
}

interface LifeReadingInput {
  /** The entered calendar date, with the date parts represented in UTC. */
  birthday: Date;
  chart: VedicChart;
  exactTime: boolean;
  now: Date;
}

const dayMs = 24 * 60 * 60 * 1000;
const stages = [
  { age: 0, title: 'The early years', prompt: 'What do family stories or old photos tell you about the places and people you grew up around?' },
  { age: 6, title: 'A world outside home', prompt: 'Who helped you feel included, and what made you eager to go back the next day?' },
  { age: 12, title: 'Finding your voice', prompt: 'What did you discover you cared about before anyone expected you to?' },
  { age: 18, title: 'Choosing a direction', prompt: 'Think of a choice that opened up your world. What made you ready to make it?' },
  { age: 25, title: 'Deciding what to keep', prompt: 'Which habits, places, or relationships began to feel like your own?' },
  { age: 35, title: 'Making room for change', prompt: 'Where did your idea of a good life change? What did you make room for as a result?' },
  { age: 50, title: 'Making experience count', prompt: 'What have you learned that you now share with others? What are you still curious about?' },
  { age: 65, title: 'Protecting what matters', prompt: 'What would you keep doing even if nobody expected it of you?' },
];

const themes = [
  { category: 'Career', moving: Body.Sun, house: 10, title: 'Review your commitments', prompt: 'Choose one responsibility you want to grow into and one to renegotiate.' },
  { category: 'Money', moving: Body.Venus, house: 2, title: 'Give spending a purpose', prompt: 'Name one thing you want your money to make possible, then review what you spend on it.' },
  { category: 'Love', moving: Body.Venus, house: 7, title: 'Notice what makes you feel close', prompt: 'Tell someone one specific thing you appreciate. Ask what helps them feel cared for.' },
  { category: 'Home', moving: Body.Sun, house: 4, title: 'Make daily life more comfortable', prompt: 'Change one part of your home or routine that often feels like an obstacle.' },
  { category: 'Travel', moving: Body.Mercury, house: 9, title: 'Explore an unfamiliar idea', prompt: 'Plan a short outing, start a course, or have a conversation that can widen your frame of reference.' },
  { category: 'Personal', moving: Body.Sun, house: 1, title: 'Check in with yourself', prompt: 'Ask which of your priorities still feel like yours. Give one of them time this week.' },
] as const;

const lookAheadDays = 365;
const windowsPerTheme = 2;
const readingTopics = [
  { category: 'Career', title: 'How you approach work', portrait: 'work', prompt: 'career', house: 10, houseLabel: '10th house', planet: 'Mercury' },
  { category: 'Love', title: 'How you build closeness', portrait: 'connection', prompt: 'love', house: 7, houseLabel: '7th house', planet: 'Venus' },
  { category: 'Money', title: 'What you value', portrait: 'resources', prompt: 'finance', house: 2, houseLabel: '2nd house', planet: null },
  { category: 'Wellbeing', title: 'How you respond under pressure', portrait: 'underPressure', prompt: 'health', house: null, houseLabel: null, planet: null },
] as const;

type TransitBody = (typeof themes)[number]['moving'];

function transitSign(body: TransitBody, instant: Date) {
  const tropical = body === Body.Sun ? SunPosition(instant).elon : Ecliptic(GeoVector(body, instant, true)).elon;
  return Math.floor(((tropical - lahiriAyanamsa(instant) + 360) % 360) / 30);
}

function ageAt(birthday: Date, today: Date) {
  const birthMonth = birthday.getUTCMonth();
  const birthDay = birthday.getUTCDate();
  const beforeBirthday = today.getUTCMonth() < birthMonth
    || (today.getUTCMonth() === birthMonth && today.getUTCDate() < birthDay);
  return Math.max(0, today.getUTCFullYear() - birthday.getUTCFullYear() - Number(beforeBirthday));
}

function buildPast(birthYear: number, nowYear: number, age: number): LifeTimelineStage[] {
  return stages.flatMap((stage, index) => {
    if (stage.age > age) return [];
    const nextStageAge = stages[index + 1]?.age ?? Infinity;
    const current = age < nextStageAge;
    const endAge = current ? age : nextStageAge - 1;
    return [{
      id: `age-${stage.age}`,
      title: stage.title,
      startAge: stage.age,
      endAge,
      startYear: birthYear + stage.age,
      endYear: current ? nowYear : birthYear + endAge,
      current,
      prompt: stage.prompt,
    }];
  });
}

function buildAhead(rasiIndex: number, now: Date): LifeAheadWindow[] {
  const startDay = new Date(now);
  startDay.setUTCHours(12, 0, 0, 0);
  const days = Array.from({ length: lookAheadDays + 1 }, (_, i) => new Date(startDay.getTime() + i * dayMs));
  const movingBodies = new Set(themes.map(({ moving }) => moving));
  const transits = new Map([...movingBodies].map((body) => [body, days.map((day) => (transitSign(body, day) - rasiIndex + 12) % 12 + 1)]));

  return themes.flatMap((theme): LifeAheadWindow[] => {
    const samples = transits.get(theme.moving) ?? [];
    const windows: LifeAheadWindow[] = [];
    let inWindow = false;
    let startIndex = 0;

    // Close each run when the daily sample leaves the sign counted from the birth Moon.
    for (let i = 0; i <= samples.length && windows.length < windowsPerTheme; i += 1) {
      const matches = samples[i] === theme.house;
      if (matches === inWindow) continue;
      if (inWindow) {
        windows.push({
          id: `${theme.category}-${days[startIndex].toISOString().slice(0, 10)}`,
          title: theme.title,
          start: days[startIndex],
          end: days[i - 1],
          category: theme.category,
          prompt: theme.prompt,
          basis: `${theme.moving} in sign ${theme.house} of 12, counting from ${VEDIC_RASI_NAMES[rasiIndex]} as one. Sampled daily.`,
        });
      }
      startIndex = i;
      inWindow = matches;
    }
    return windows;
  }).sort((a, b) => a.start.getTime() - b.start.getTime());
}

const luckyThemes: Record<ZodiacSign['element'], { color: string; stone: string; habit: string }> = {
  Fire: { color: 'Burnt orange', stone: 'Carnelian', habit: 'Start one small task before opening your messages.' },
  Earth: { color: 'Moss green', stone: 'Jasper', habit: 'Clear a small surface you see every day.' },
  Air: { color: 'Pale blue', stone: 'Agate', habit: 'Write down a question you would like to ask someone.' },
  Water: { color: 'Sea green', stone: 'Aquamarine', habit: 'Spend five quiet minutes naming what you feel.' },
};

const weekdayFormatter = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' });

function buildLucky(birthday: Date, moonSign: ZodiacSign): LifeLuckyPick[] {
  const theme = luckyThemes[moonSign.element];
  const birthDay = birthday.getUTCDate();
  const month = birthday.getUTCMonth() + 1;
  return [
    { label: 'Day', value: weekdayFormatter.format(birthday), description: 'The weekday you were born. Use it as a recurring time for a short check-in.' },
    { label: 'Colour', value: theme.color, description: `A shade inspired by the ${moonSign.element.toLowerCase()} element of your Vedic Moon sign.` },
    { label: 'Numbers', value: `${birthDay} and ${month}`, description: 'Your birth day and month numbers. Use them as personal reminders.' },
    { label: 'Stone', value: theme.stone, description: 'A keepsake suggestion inspired by the colour of your element.' },
    { label: 'Habit', value: theme.habit, description: 'A simple practice to try this week.' },
  ];
}

export function getLifeChartSummary(chart: VedicChart, exactTime: boolean) {
  const moon = chart.planets.find(({ name }) => name === 'Moon');
  const venus = exactTime ? chart.planets.find(({ name }) => name === 'Venus') : undefined;
  const nakshatra = VEDIC_NAKSHATRAS.find((star) => star === chart.nakshatra);
  const lagna = exactTime ? chart.ascendant : undefined;
  const moonPortrait = signPortraits[chart.moonSign];
  const nature = nakshatra ? `${moonPortrait.nature} ${birthStarPortraits[nakshatra]}` : moonPortrait.nature;
  const placements = [
    {
      label: 'Rasi · Moon sign',
      value: `${chart.rasi} (${chart.moonSign})${moon ? ` · ${moon.degree}` : ''}`,
    },
    {
      label: 'Nakshatra · Birth star',
      value: `${chart.nakshatra} · Pada ${chart.pada}`,
    },
  ];

  if (venus) placements.push({ label: 'Venus · Relationships', value: venus.sign });
  if (lagna) {
    placements.push({ label: 'Lagna · Rising sign', value: lagna });
  }

  const calculationNote = !exactTime
    ? 'This birthday preview uses 12:00 UTC. Your birth time can change the Moon sign, Nakshatra and Pada.'
    : lagna ? 'Based on your birth time and location, using the Lahiri sidereal zodiac.'
      : 'Based on your birth time. Add birthplace coordinates to see your Lagna and houses.';

  return {
    nature,
    connection: signPortraits[venus?.sign ?? chart.moonSign].connection,
    underPressure: moonPortrait.underPressure,
    placements,
    calculationNote,
  };
}

export function buildLifeReading({ birthday, chart, exactTime, now }: LifeReadingInput): LifeReadingData {
  if (![birthday, now].every((date) => Number.isFinite(date.getTime()))) {
    throw new RangeError('Use valid dates to build a life reading.');
  }
  const currentAge = ageAt(birthday, now);
  const { rasi, moonSign } = chart;
  const rasiIndex = VEDIC_RASI_NAMES.findIndex((name) => name === rasi);
  const moonPrompts = getVedicRasiPredictions(moonSign);
  const topics = readingTopics.map((topic): LifeTopic => {
    const house = exactTime && chart.ascendant ? chart.houses.find((entry) => entry.house === topic.house) : undefined;
    const planet = exactTime && !house && topic.planet ? chart.planets.find(({ name }) => name === topic.planet) : undefined;
    const sign = house?.sign ?? planet?.sign ?? moonSign;
    const basis = house ? `${topic.houseLabel} in ${house.sign}`
      : planet ? `${planet.name} in ${planet.sign}`
        : `${rasi} (${moonSign}) · ${exactTime ? 'Moon Rasi' : 'Estimated Moon Rasi'}`;

    return { category: topic.category, title: topic.title, description: signPortraits[sign][topic.portrait], basis, prompt: moonPrompts[topic.prompt] };
  });

  return {
    currentAge,
    past: buildPast(birthday.getUTCFullYear(), now.getUTCFullYear(), currentAge),
    ahead: buildAhead(rasiIndex, now),
    topics,
    lucky: buildLucky(birthday, zodiacSigns[rasiIndex]),
  };
}
