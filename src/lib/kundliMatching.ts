// Base Ashtakoota scores from Muhurta Chintamani, Vivaha-prakarana 21–34.
// Vashya uses the four-group chart (commentary p. 332) and Yoni uses the
// classical chart (p. 335), with two documented corrections. Use the reading
// notes in KundliMatching for edition links and scope.

import { VEDIC_NAKSHATRAS, VEDIC_RASI_NAMES } from './kundali';

export const matchingNakshatras = VEDIC_NAKSHATRAS;

const animals = ['Buffalo', 'Cat', 'Cow', 'Deer', 'Dog', 'Elephant', 'Horse', 'Lion', 'Mongoose', 'Monkey', 'Rat', 'Serpent', 'Sheep', 'Tiger'] as const;
type Animal = (typeof animals)[number];

// Rows are bride-side and columns are groom-side. Both use the animal order above.
const yoniPoints: Record<Animal, readonly number[]> = {
  Buffalo: [4, 2, 3, 2, 2, 3, 0, 3, 2, 2, 2, 2, 3, 1],
  Cat: [2, 4, 2, 2, 1, 2, 2, 2, 2, 2, 0, 2, 3, 1],
  Cow: [3, 2, 4, 3, 2, 2, 3, 1, 3, 2, 2, 1, 3, 0],
  Deer: [2, 2, 3, 4, 0, 2, 3, 2, 2, 2, 2, 2, 3, 1],
  Dog: [2, 1, 2, 0, 4, 2, 2, 1, 2, 2, 1, 2, 2, 1],
  Elephant: [3, 3, 3, 2, 2, 4, 2, 0, 2, 2, 3, 2, 3, 2],
  Horse: [0, 3, 3, 3, 2, 2, 4, 1, 2, 2, 3, 2, 3, 1],
  Lion: [3, 2, 1, 2, 1, 0, 1, 4, 2, 2, 1, 2, 1, 2],
  Mongoose: [2, 2, 3, 2, 2, 2, 2, 2, 4, 2, 2, 0, 3, 2],
  Monkey: [2, 2, 2, 2, 2, 3, 2, 3, 2, 4, 2, 2, 0, 1],
  Rat: [2, 0, 2, 2, 1, 2, 2, 1, 2, 2, 4, 1, 2, 2],
  Serpent: [2, 2, 1, 2, 2, 2, 2, 2, 0, 2, 1, 4, 3, 2],
  Sheep: [3, 3, 3, 3, 2, 3, 3, 1, 3, 0, 1, 3, 4, 1],
  Tiger: [1, 1, 0, 2, 1, 2, 1, 2, 2, 1, 2, 2, 1, 4],
};

const starAnimals: readonly Animal[] = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer', 'Dog',
  'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];

const devaStars = new Set([0, 4, 6, 7, 12, 14, 16, 21, 26]);
const manushyaStars = new Set([1, 3, 5, 10, 11, 19, 20, 24, 25]);
const ganaPoints = {
  Deva: { Deva: 6, Manushya: 5, Rakshasa: 1 },
  Manushya: { Deva: 6, Manushya: 6, Rakshasa: 0 },
  Rakshasa: { Deva: 0, Manushya: 0, Rakshasa: 6 },
};

const elements = ['Fire', 'Earth', 'Air', 'Water'] as const;
const varnaRank = { Water: 4, Fire: 3, Earth: 2, Air: 1 };
const vashyaGroups = [
  'Chatushpada', 'Chatushpada', 'Dvipada', 'Jalachara', 'Chatushpada', 'Dvipada',
  'Dvipada', 'Keeta', 'Chatushpada', 'Jalachara', 'Jalachara', 'Jalachara',
] as const;

const signLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'] as const;
type Lord = (typeof signLords)[number];
const affinities: Record<Lord, { friends: readonly Lord[]; rivals: readonly Lord[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], rivals: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], rivals: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], rivals: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], rivals: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], rivals: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], rivals: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], rivals: ['Sun', 'Moon', 'Mars'] },
};

type Affinity = 'friend' | 'neutral' | 'rival';
const affinityPoints: Record<Affinity, Record<Affinity, number>> = {
  friend: { friend: 5, neutral: 4, rival: 1 },
  neutral: { friend: 4, neutral: 3, rival: 0.5 },
  rival: { friend: 1, neutral: 0.5, rival: 0 },
};

function affinity(from: Lord, to: Lord): Affinity {
  const { friends, rivals } = affinities[from];
  if (friends.includes(to)) return 'friend';
  return rivals.includes(to) ? 'rival' : 'neutral';
}

export type MatchingMoon = {
  nakshatra: (typeof matchingNakshatras)[number];
  pada: number;
};

function moonProperties(moon: MatchingMoon) {
  const star = matchingNakshatras.indexOf(moon.nakshatra);
  if (star < 0 || !Number.isInteger(moon.pada) || moon.pada < 1 || moon.pada > 4) {
    throw new RangeError('Choose a valid Nakshatra and Pada.');
  }

  // One Nakshatra contains four padas and one Rasi contains nine.
  const sign = Math.floor((star * 4 + moon.pada - 1) / 9);
  return {
    star,
    sign,
    rasi: VEDIC_RASI_NAMES[sign],
    element: elements[sign % elements.length],
    vashya: vashyaGroups[sign],
    animal: starAnimals[star],
    lord: signLords[sign],
    gana: devaStars.has(star) ? 'Deva' : manushyaStars.has(star) ? 'Manushya' : 'Rakshasa',
    nadi: ['Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi'][star % 6],
  } as const;
}

function taraCount(from: number, to: number) {
  return ((to - from + 27) % 27) % 9 + 1;
}

export function scoreKundliMatch(brideSide: MatchingMoon, groomSide: MatchingMoon) {
  const bride = moonProperties(brideSide);
  const groom = moonProperties(groomSide);
  const hasHumanClass = bride.vashya === 'Dvipada' || groom.vashya === 'Dvipada';
  const hasInsectClass = bride.vashya === 'Keeta' || groom.vashya === 'Keeta';
  const vashya = bride.vashya === groom.vashya || !hasHumanClass ? 2 : hasInsectClass ? 1 : 0.5;
  const aToB = taraCount(bride.star, groom.star);
  const bToA = taraCount(groom.star, bride.star);
  const tara = [aToB, bToA].filter((count) => ![3, 5, 7].includes(count)).length * 1.5;
  const separation = (groom.sign - bride.sign + 12) % 12;
  const bhakoot = [1, 4, 5, 7, 8, 11].includes(separation) ? 0 : 7;

  const factors = [
    { name: 'Varna', basis: `${bride.element} and ${groom.element} Moon signs`, score: Number(varnaRank[groom.element] >= varnaRank[bride.element]), max: 1 },
    { name: 'Vashya', basis: `${bride.vashya} and ${groom.vashya} sign classes`, score: vashya, max: 2 },
    { name: 'Tara', basis: `Star counts ${aToB} and ${bToA} in the nine-star cycle`, score: tara, max: 3 },
    { name: 'Yoni', basis: `${bride.animal} and ${groom.animal} star symbols`, score: yoniPoints[bride.animal][animals.indexOf(groom.animal)], max: 4 },
    { name: 'Graha Maitri', basis: `${bride.lord} and ${groom.lord} as sign rulers`, score: bride.lord === groom.lord ? 5 : affinityPoints[affinity(bride.lord, groom.lord)][affinity(groom.lord, bride.lord)], max: 5 },
    { name: 'Gana', basis: `${bride.gana} and ${groom.gana} star groups`, score: ganaPoints[bride.gana][groom.gana], max: 6 },
    { name: 'Bhakoot', basis: `${bride.rasi} and ${groom.rasi}, counted around the zodiac`, score: bhakoot, max: 7 },
    { name: 'Nadi', basis: `${bride.nadi} and ${groom.nadi} star groups`, score: bride.nadi === groom.nadi ? 0 : 8, max: 8 },
  ];

  return {
    factors,
    total: factors.reduce((sum, factor) => sum + factor.score, 0),
    max: factors.reduce((sum, factor) => sum + factor.max, 0),
    brideRasi: bride.rasi,
    groomRasi: groom.rasi,
  };
}
