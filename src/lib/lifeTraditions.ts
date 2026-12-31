import { EclipticGeoMoon, SearchSunLongitude, SunPosition } from 'astronomy-engine';
import { zodiacSigns } from './horoscope';
import { getVedicMoonProfile, lahiriAyanamsa } from './kundali';

export interface TraditionCard {
  title: string;
  caption: string;
  details: { label: string; value: string | number }[];
}

interface TraditionInput {
  birthday: Date;
  chartInstant: Date;
  birthTime?: string;
  preciseChart?: boolean;
  now?: Date;
}

const hour = 3_600_000;
const day = 24 * hour;
const wrap = (value: number, cycle: number) => ((value % cycle) + cycle) % cycle;
const signFor = (longitude: number) => zodiacSigns[Math.floor(wrap(longitude, 360) / 30)];

// Hong Kong Observatory uses the Lunar New Year for the change of animal year.
const chineseCalendar = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', timeZone: 'UTC' });
const chineseAnimals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const chineseStems = ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'];

function chineseYear(year: number) {
  // The cycle starts with Jia-Zi (Yang Wood Rat). 1984 is an instance of that year.
  const cycleIndex = wrap(year - 1984, 60);
  return { animal: chineseAnimals[cycleIndex % 12], stem: chineseStems[cycleIndex % 10] };
}

// Toga Shrine's birth-year table lists 1990 as 1 White Water. The star number steps down each year.
const japaneseStars = ['White Water', 'Black Earth', 'Jade Wood', 'Green Wood', 'Yellow Earth', 'White Metal', 'Red Metal', 'White Earth', 'Purple Fire'];

function japaneseYearStar(year: number) {
  const index = wrap(1990 - year, 9);
  return `${index + 1} ${japaneseStars[index]}`;
}

function japaneseBirthStar(birthday: Date, chartInstant: Date, preciseChart: boolean) {
  const year = birthday.getUTCFullYear();
  const start = new Date(birthday);
  start.setUTCMonth(0, 1);
  start.setUTCHours(0, 0, 0, 0);

  // Risshun begins when the Sun reaches 315° of tropical longitude.
  const boundary = SearchSunLongitude(315, start, 50)?.date.getTime();
  if (boundary === undefined) return 'Unavailable';
  if (preciseChart) return japaneseYearStar(chartInstant.getTime() < boundary ? year - 1 : year);

  // A civil date can span more than one UTC date when the time and time zone are unknown.
  const civilStart = Math.floor(birthday.getTime() / day) * day;
  const earliest = civilStart - 14 * hour;
  const latest = civilStart + 36 * hour;
  if (earliest >= boundary) return japaneseYearStar(year);
  if (latest <= boundary) return japaneseYearStar(year - 1);
  return `${japaneseYearStar(year - 1)} or ${japaneseYearStar(year)}`;
}

const digitSum = (value: number) => Array.from(String(value), Number).reduce((sum, digit) => sum + digit, 0);

function reduceDigits(value: number): number {
  return value < 10 ? value : reduceDigits(digitSum(value));
}

function personalYearNumber(birthday: Date, year: number) {
  return reduceDigits(digitSum(year) + digitSum(birthday.getUTCMonth() + 1) + digitSum(birthday.getUTCDate()));
}

const tzolkinSigns = [
  'Imix’', 'Ik’', 'Ak’b’al', 'K’an', 'Chikchan', 'Kimi', 'Manik’', 'Lamat', 'Muluk', 'Ok',
  'Chuwen', 'Eb’', 'B’en', 'Ix', 'Men', 'Kib’', 'Kab’an', 'Etz’nab’', 'Kawak', 'Ajaw',
];

function tzolkinDate(birthday: Date) {
  // The Smithsonian's Maya calendar guide anchors 1 January 2000 to 11 Ik’.
  const daysFromAnchor = Math.floor(birthday.getTime() / day) - Date.UTC(2000, 0, 1) / day;
  const number = wrap(10 + daysFromAnchor, 13) + 1;
  return `${number} ${tzolkinSigns[wrap(1 + daysFromAnchor, 20)]}`;
}

const burmeseAnimals = ['Garuda', 'Tiger', 'Lion', 'Elephant', 'Rat', 'Guinea pig', 'Nāga'];

function burmeseBirthAnimal(birthday: Date, birthTime: string) {
  if (birthday.getUTCDay() !== 3) return burmeseAnimals[birthday.getUTCDay()];
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime)) return 'Tusked or tuskless elephant';
  return Number(birthTime.slice(0, 2)) < 12 ? 'Tusked elephant' : 'Tuskless elephant';
}

const weekdays = new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' });

export function getLifeTraditions({ birthday, chartInstant, birthTime = '', preciseChart = false, now = new Date() }: TraditionInput) {
  const sun = SunPosition(chartInstant).elon;
  const moon = EclipticGeoMoon(chartInstant).lon;
  const ayanamsa = lahiriAyanamsa(chartInstant);
  const vedicMoon = getVedicMoonProfile(chartInstant);
  const chineseBirthYear = chineseCalendar.formatToParts(birthday).find((part) => String(part.type) === 'relatedYear');
  const lunarYear = Number(chineseBirthYear?.value);
  const chinese = Number.isInteger(lunarYear) ? chineseYear(lunarYear) : null;
  const dateDigits = digitSum(birthday.getUTCFullYear()) + digitSum(birthday.getUTCMonth() + 1) + digitSum(birthday.getUTCDate());
  const year = now.getFullYear();

  const cards: TraditionCard[] = [
    {
      title: 'Western', caption: 'The tropical zodiac measures signs from the March equinox.',
      details: [{ label: 'Sun', value: signFor(sun).name }, { label: 'Moon', value: signFor(moon).name }],
    },
    {
      title: 'Indian', caption: 'The sidereal zodiac uses the Lahiri offset. A nakshatra is the Moon’s lunar mansion.',
      details: [
        { label: 'Sun', value: signFor(sun - ayanamsa).name },
        { label: 'Rasi', value: `${vedicMoon.rasi} (${vedicMoon.moonSign})` },
        { label: 'Nakshatra', value: vedicMoon.nakshatra },
        { label: 'Pada', value: vedicMoon.pada },
      ],
    },
    {
      title: 'Chinese', caption: 'The year animal and stem follow the Lunar New Year boundary.',
      details: chinese ? [{ label: 'Animal', value: chinese.animal }, { label: 'Year stem', value: chinese.stem }] :
        [{ label: 'Lunar year', value: 'Calendar unavailable in this browser' }],
    },
    {
      title: 'Japanese', caption: 'The Nine Star Ki year begins at Risshun, the first solar term of spring.',
      details: [{ label: 'Birth year star', value: japaneseBirthStar(birthday, chartInstant, preciseChart) }],
    },
    {
      title: 'Numerology', caption: 'This reading reduces the digits of the birth date to one number from 1 to 9.',
      details: [
        { label: 'Life path', value: reduceDigits(dateDigits) },
        { label: 'Birthday number', value: reduceDigits(birthday.getUTCDate()) },
        { label: 'Personal year', value: personalYearNumber(birthday, year) },
      ],
    },
    {
      title: 'Maya', caption: 'The Tzolk’in pairs 20 day signs with 13 recurring numbers.',
      details: [{ label: 'Tzolk’in birthday', value: tzolkinDate(birthday) }],
    },
    {
      title: 'Burmese', caption: 'The weekday tradition assigns an animal to each day and splits Wednesday at noon.',
      details: [
        { label: 'Birth weekday', value: weekdays.format(birthday) },
        { label: 'Animal', value: burmeseBirthAnimal(birthday, birthTime) },
      ],
    },
  ];

  const yearlyCycles = Array.from({ length: 6 }, (_, index) => {
    const cycleYear = year + index + 1;
    return {
      year: cycleYear,
      chinese: chineseYear(cycleYear).animal,
      japanese: japaneseYearStar(cycleYear),
      personal: personalYearNumber(birthday, cycleYear),
    };
  });

  return { cards, yearlyCycles };
}
