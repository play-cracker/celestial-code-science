import { EclipticGeoMoon } from 'astronomy-engine';
import { lahiriAyanamsa } from './kundali';

// The sequence starts at Ashwini and repeats through all 27 nakshatras.
const dashaPeriods = [
  { ruler: 'Ketu', years: 7 },
  { ruler: 'Venus', years: 20 },
  { ruler: 'Sun', years: 6 },
  { ruler: 'Moon', years: 10 },
  { ruler: 'Mars', years: 7 },
  { ruler: 'Rahu', years: 18 },
  { ruler: 'Jupiter', years: 16 },
  { ruler: 'Saturn', years: 19 },
  { ruler: 'Mercury', years: 17 },
] as const;

const nakshatraCount = 27;
const cycleYears = 120;
const yearMilliseconds = 365.2425 * 86_400_000;

export type DashaRuler = (typeof dashaPeriods)[number]['ruler'];

export interface DashaPhase {
  ruler: DashaRuler;
  start: Date;
  end: Date;
}

export interface DashaChapter extends DashaPhase {
  phases: DashaPhase[];
}

function buildPhases(fullStart: number, fullEnd: number, rulerIndex: number, birth: number, end: number): DashaPhase[] {
  const phases: DashaPhase[] = [];
  let phaseStart = fullStart;
  let elapsedWeight = 0;

  for (let offset = 0; offset < dashaPeriods.length; offset++) {
    const subperiod = dashaPeriods[(rulerIndex + offset) % dashaPeriods.length];
    elapsedWeight += subperiod.years;
    // Share each rounded boundary between consecutive phases.
    const phaseEnd = elapsedWeight === cycleYears
      ? fullEnd
      : fullStart + Math.round((fullEnd - fullStart) * elapsedWeight / cycleYears);
    const visibleStart = Math.max(birth, phaseStart);

    if (visibleStart >= end) break;
    if (visibleStart < phaseEnd) {
      phases.push({ ruler: subperiod.ruler, start: new Date(visibleStart), end: new Date(phaseEnd) });
    }
    phaseStart = phaseEnd;
  }

  return phases;
}

export function buildVimshottariTimeline(birthInstant: Date, end: Date): DashaChapter[] {
  const birth = birthInstant.getTime();
  const cutoff = end.getTime();
  if (!Number.isFinite(birth) || !Number.isFinite(cutoff) || cutoff <= birth) return [];

  const lunarLongitude = EclipticGeoMoon(birthInstant).lon - lahiriAyanamsa(birthInstant);
  if (!Number.isFinite(lunarLongitude)) return [];

  const siderealLongitude = ((lunarLongitude % 360) + 360) % 360;
  const position = siderealLongitude * nakshatraCount / 360;
  const nakshatraIndex = Math.floor(position);
  let rulerIndex = nakshatraIndex % dashaPeriods.length;
  // The angular fraction gives the elapsed part of the first full chapter.
  // Keep that start for phase timing and clip only the displayed dates at birth.
  const elapsedAtBirth = (position - nakshatraIndex) * dashaPeriods[rulerIndex].years * yearMilliseconds;
  let fullStart = birth - Math.round(elapsedAtBirth);
  const chapters: DashaChapter[] = [];

  while (fullStart < cutoff) {
    const period = dashaPeriods[rulerIndex];
    const fullEnd = fullStart + period.years * yearMilliseconds;
    const visibleStart = Math.max(birth, fullStart);

    if (visibleStart < fullEnd) {
      chapters.push({
        ruler: period.ruler,
        start: new Date(visibleStart),
        end: new Date(fullEnd),
        phases: buildPhases(fullStart, fullEnd, rulerIndex, birth, cutoff),
      });
    }

    fullStart = fullEnd;
    rulerIndex = (rulerIndex + 1) % dashaPeriods.length;
  }

  return chapters;
}
