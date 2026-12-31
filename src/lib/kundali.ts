// Browser-side Vedic charts use geocentric planetary positions and the site's
// Lahiri (Chitrapaksha) ayanamsa approximation. Only the Free Kundli form uses
// a city lookup. The shared chart calculation requires no network access.

import * as Astronomy from 'astronomy-engine';
import { meanLunarNode, normalizeTimeZone, resolveBirthTime } from './birthTime';

export interface KundaliInput {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  place: string;
}

export interface VedicCoordinates {
  latitude: number;
  longitude: number;
}

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export type VedicMoonSign = (typeof SIGNS)[number];

export interface VedicPlanet {
  name: string;
  sign: VedicMoonSign;
  navamsaSign: VedicMoonSign;
  house?: number;
  degree: string;
  retro: boolean;
}

export interface VedicChart {
  ayanamsa: number;
  sunSign: VedicMoonSign;
  moonSign: VedicMoonSign;
  rasi: string;
  nakshatra: string;
  pada: number;
  ascendant?: VedicMoonSign;
  ascendantNavamsa?: VedicMoonSign;
  planets: VedicPlanet[];
  houses: { house: number; sign: VedicMoonSign }[];
}

interface LocatedVedicChart extends VedicChart {
  ascendant: VedicMoonSign;
  ascendantNavamsa: VedicMoonSign;
  planets: (VedicPlanet & { house: number })[];
}

export interface VedicRasiPredictions {
  career: string;
  love: string;
  health: string;
  finance: string;
}

export interface KundaliResult extends LocatedVedicChart, VedicCoordinates, KundaliInput {
  resolvedPlace: string;
  timezone: string;
  timeAmbiguous: boolean;
  chart: LocatedVedicChart;
  predictions: VedicRasiPredictions;
}

export const VEDIC_RASI_NAMES = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
  'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
] as const;

const PLANETS = [
  { name: 'Mars', body: Astronomy.Body.Mars },
  { name: 'Mercury', body: Astronomy.Body.Mercury },
  { name: 'Jupiter', body: Astronomy.Body.Jupiter },
  { name: 'Venus', body: Astronomy.Body.Venus },
  { name: 'Saturn', body: Astronomy.Body.Saturn },
] as const;

export const VEDIC_NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
  'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
] as const;

const SIGN_DEG = 30;

const norm360 = (x: number): number => ((x % 360) + 360) % 360;
const toDeg = (r: number): number => (r * 180) / Math.PI;

const julianDay = (date: Date): number => date.getTime() / 86400000 + 2440587.5;

// Lahiri (Chitrapaksha) ayanamsa in degrees: ~23.853° at J2000, precessing ~50.29"/yr.
export const lahiriAyanamsa = (date: Date): number => {
  const years = (julianDay(date) - 2451545.0) / 365.25;
  return 23.853 + 0.0139667 * years;
};

const signIndex = (longitude: number): number => Math.floor(norm360(longitude) / SIGN_DEG);

// Brihat Parashara Hora Shastra, chapter 6: nine equal divisions per sign.
// The D9 sequence runs from Aries through Pisces, then repeats.
const divisionIndex = (longitude: number): number => Math.floor(norm360(longitude) * 108 / 360);
const navamsaSign = (longitude: number): VedicMoonSign => SIGNS[divisionIndex(longitude) % SIGNS.length];

// Degrees within the sign, formatted as e.g. 12°34'.
const formatDegInSign = (lon: number): string => {
  const within = norm360(lon) % SIGN_DEG;
  const deg = Math.floor(within);
  const min = Math.floor((within - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}'`;
};

function describeVedicMoon(siderealLongitude: number) {
  const longitude = norm360(siderealLongitude);
  const sign = signIndex(longitude);
  // Each of the 27 lunar mansions has four equal quarters (108 padas total).
  const quarter = divisionIndex(longitude);
  return {
    moonSign: SIGNS[sign],
    rasi: VEDIC_RASI_NAMES[sign],
    nakshatra: VEDIC_NAKSHATRAS[Math.floor(quarter / 4)],
    pada: quarter % 4 + 1,
    degree: formatDegInSign(longitude),
  };
}

export function getVedicMoonProfile(instant: Date) {
  return describeVedicMoon(Astronomy.EclipticGeoMoon(instant).lon - lahiriAyanamsa(instant));
}

interface GeoResult extends VedicCoordinates {
  timezone: string;
  label: string;
}

// Resolve "City, Country" to coordinates + IANA timezone via Open-Meteo (no key).
const geocodePlace = async (place: string): Promise<GeoResult> => {
  const query = place.split(',')[0].trim() || place.trim();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not reach the location service. Please try again.');
  const data: unknown = await res.json();
  const hit: unknown = data && typeof data === 'object' && 'results' in data && Array.isArray(data.results)
    ? data.results[0] : undefined;
  if (!hit) throw new Error(`Couldn't find "${place}". Try "City, Country".`);
  if (typeof hit !== 'object' || !('latitude' in hit) || !('longitude' in hit) || !('timezone' in hit)
    || typeof hit.latitude !== 'number' || typeof hit.longitude !== 'number'
    || typeof hit.timezone !== 'string' || !hit.timezone.trim()) {
    throw new Error('The location service did not provide a time zone and coordinates for this city.');
  }

  const label = ['name', 'admin1', 'country'].map((field) => {
    const value = (hit as Record<string, unknown>)[field];
    return typeof value === 'string' ? value : '';
  }).filter(Boolean).join(', ');
  return {
    latitude: hit.latitude,
    longitude: hit.longitude,
    timezone: normalizeTimeZone(hit.timezone),
    label,
  };
};

// These sign-based interpretations are reflection prompts, separate from the chart math.
const rasiPredictions: Record<VedicMoonSign, VedicRasiPredictions> = {
  Aries: {
    career: 'Choose one project where you can take the lead and get feedback early.',
    love: 'Make a direct invitation and give the other person room to respond.',
    health: 'Notice which breaks help you slow down after a busy stretch.',
    finance: 'Pause before an impulse purchase and check it against your priorities.',
  },
  Taurus: {
    career: 'Pick one steady skill to develop and make time to practise it regularly.',
    love: 'Show care with a small gesture you can repeat.',
    health: 'Choose a consistent wind-down routine that feels comfortable.',
    finance: 'Review your recurring expenses and decide which still serve you.',
  },
  Gemini: {
    career: 'Test an idea in conversation, then give it a clear next step.',
    love: 'Ask a question that gives someone space to surprise you.',
    health: 'Try a screen-free break when your attention feels scattered.',
    finance: 'Write down your options before deciding what a purchase is worth to you.',
  },
  Cancer: {
    career: 'Consider which work environments make it easier to contribute and speak up.',
    love: 'Name what helps you feel at ease and ask what helps the other person.',
    health: 'Make time for an ordinary, comforting routine when life feels crowded.',
    finance: 'Review how household spending fits the priorities you share.',
  },
  Leo: {
    career: 'Share one piece of work you are proud of and credit the people who helped.',
    love: 'Offer encouragement and ask how the other person likes to receive it.',
    health: 'Include time to recharge after plans that demand a lot of energy.',
    finance: 'Set aside an amount for experiences you value before making bigger commitments.',
  },
  Virgo: {
    career: 'Simplify one recurring task and share the improvement with your team.',
    love: 'Ask what kind of help is welcome before stepping in.',
    health: 'Try a small habit you can sustain on a busy day.',
    finance: 'Check one part of your budget against what you actually spent.',
  },
  Libra: {
    career: 'Bring both sides of an unresolved question into a practical discussion.',
    love: 'Share a preference you have held back and invite the other person’s view.',
    health: 'Make room in your week for quiet time as well as plans with others.',
    finance: 'Write down what feels fair before discussing a shared expense.',
  },
  Scorpio: {
    career: 'Give one difficult task your full attention and share only the decisions others need.',
    love: 'Build trust through a manageable conversation about a boundary.',
    health: 'Notice which routines help you decompress after a demanding day.',
    finance: 'Look through the terms and total cost before agreeing to any commitment.',
  },
  Sagittarius: {
    career: 'Try a new skill or direction through a small project with an end date.',
    love: 'Plan a shared activity that also leaves room for separate interests.',
    health: 'Choose movement you enjoy and give yourself time to rest afterwards.',
    finance: 'Work out the full cost of an experience before making plans.',
  },
  Capricorn: {
    career: 'Break a long goal into a milestone you can review this week.',
    love: 'Follow through on a promise and make time for an unplanned conversation.',
    health: 'Treat rest as something to schedule alongside work.',
    finance: 'Review progress towards one savings goal and adjust the timeline if needed.',
  },
  Aquarius: {
    career: 'Try a new approach with one collaborator and compare the results.',
    love: 'Make an effort to understand someone’s different way of showing care.',
    health: 'Build one reliable pause into an unpredictable routine.',
    finance: 'Compare a new option with the one you already use, including ongoing costs.',
  },
  Pisces: {
    career: 'Give a creative idea a concrete first step and a time to review it.',
    love: 'Share how you feel in plain words and listen before drawing conclusions.',
    health: 'Set aside a quiet transition between the day’s obligations and rest.',
    finance: 'Note when a purchase is prompted by mood and revisit it later.',
  },
};

export function getVedicRasiPredictions(moonSign: VedicMoonSign): VedicRasiPredictions {
  return rasiPredictions[moonSign];
}

// Apparent geocentric ecliptic longitude of date. EclipticLongitude is heliocentric.
function planetTropicalLongitude(body: Astronomy.Body, instant: Date): number {
  return Astronomy.Ecliptic(Astronomy.GeoVector(body, instant, true)).elon;
}

function isRetrograde(body: Astronomy.Body, instant: Date): boolean {
  const halfHour = 30 * 60 * 1000;
  const before = planetTropicalLongitude(body, new Date(instant.getTime() - halfHour));
  const after = planetTropicalLongitude(body, new Date(instant.getTime() + halfHour));
  return norm360(after - before + 180) - 180 < 0;
}

function ascendantTropicalLongitude(instant: Date, { latitude, longitude }: VedicCoordinates): number {
  if (!Number.isFinite(latitude) || Math.abs(latitude) >= 90
    || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError('Enter a latitude between −90° and 90° (excluding the poles) and a longitude from −180° to 180°.');
  }

  const time = Astronomy.MakeTime(instant);
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const horizonToEcliptic = Astronomy.CombineRotation(
    Astronomy.Rotation_HOR_EQD(time, observer),
    Astronomy.Rotation_EQD_ECT(time),
  );
  const zenith = Astronomy.RotateVector(horizonToEcliptic, new Astronomy.Vector(0, 0, 1, time));
  const west = Astronomy.RotateVector(horizonToEcliptic, new Astronomy.Vector(0, 1, 0, time));

  // The planes meet in the direction perpendicular to both the zenith and the ecliptic pole.
  const x = -zenith.y;
  const y = zenith.x;
  const westward = x * west.x + y * west.y;
  if (Math.abs(westward) < 1e-12) {
    throw new RangeError('The ecliptic does not have a distinct rising point for this time and location.');
  }
  const eastward = westward > 0 ? -1 : 1;
  return norm360(toDeg(Math.atan2(eastward * y, eastward * x)));
}

// D1 uses whole-sign houses when a birth location is supplied. Without a
// location, the sign placements are still available in both D1 and D9.
export function calculateVedicChart(instant: Date, coordinates: VedicCoordinates): LocatedVedicChart;
export function calculateVedicChart(instant: Date, coordinates?: VedicCoordinates): VedicChart;
export function calculateVedicChart(instant: Date, coordinates?: VedicCoordinates): VedicChart {
  if (!Number.isFinite(instant.getTime())) throw new RangeError('Enter a valid birth date and time.');

  const ayanamsa = lahiriAyanamsa(instant);
  const ascendantLongitude = coordinates
    ? norm360(ascendantTropicalLongitude(instant, coordinates) - ayanamsa)
    : undefined;
  const sun = norm360(Astronomy.SunPosition(instant).elon - ayanamsa);
  const moon = norm360(Astronomy.EclipticGeoMoon(instant).lon - ayanamsa);
  const rahu = norm360(meanLunarNode(instant) - ayanamsa);
  const placements = [
    { name: 'Sun', longitude: sun, retro: false },
    { name: 'Moon', longitude: moon, retro: false },
    ...PLANETS.map(({ name, body }) => ({
      name,
      longitude: norm360(planetTropicalLongitude(body, instant) - ayanamsa),
      retro: isRetrograde(body, instant),
    })),
    { name: 'Rahu', longitude: rahu, retro: true },
    { name: 'Ketu', longitude: norm360(rahu + 180), retro: true },
  ];
  const planets = placements.map(({ name, longitude, retro }) => ({
    name,
    sign: SIGNS[signIndex(longitude)],
    navamsaSign: navamsaSign(longitude),
    degree: formatDegInSign(longitude),
    retro,
  }));
  const { moonSign, rasi, nakshatra, pada } = describeVedicMoon(moon);
  const chart: VedicChart = {
    ayanamsa,
    sunSign: SIGNS[signIndex(sun)],
    moonSign,
    rasi,
    nakshatra,
    pada,
    planets,
    houses: [],
  };

  if (ascendantLongitude === undefined) return chart;

  const ascIndex = signIndex(ascendantLongitude);
  return {
    ...chart,
    ascendant: SIGNS[ascIndex],
    ascendantNavamsa: navamsaSign(ascendantLongitude),
    planets: planets.map((planet, index) => ({
      ...planet,
      house: ((signIndex(placements[index].longitude) - ascIndex + 12) % 12) + 1,
    })),
    houses: SIGNS.map((_, index) => ({
      house: index + 1,
      sign: SIGNS[(ascIndex + index) % 12],
    })),
  };
}

export const generateKundali = async (input: KundaliInput): Promise<KundaliResult> => {
  const birthday = new Date(`${input.date}T12:00:00Z`);
  if (!Number.isFinite(birthday.getTime()) || birthday.toISOString().split('T')[0] !== input.date) {
    throw new Error('Enter a valid birth date.');
  }
  const geo = await geocodePlace(input.place);

  const birthTime = resolveBirthTime(birthday, input.time, geo.timezone);
  if (!('instant' in birthTime)) {
    throw new Error(birthTime.status === 'nonexistent'
      ? 'This local time was skipped when the clocks changed. Check your birth time.'
      : 'Check your birth time and birthplace.');
  }

  const chart = calculateVedicChart(birthTime.instant, geo);
  return {
    ...chart,
    name: input.name,
    date: input.date,
    time: input.time,
    place: input.place,
    resolvedPlace: geo.label,
    latitude: geo.latitude,
    longitude: geo.longitude,
    timezone: geo.timezone,
    timeAmbiguous: birthTime.status === 'ambiguous',
    chart,
    predictions: getVedicRasiPredictions(chart.moonSign),
  };
};
