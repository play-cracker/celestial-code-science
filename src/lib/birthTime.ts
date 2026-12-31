export type BirthTimeResolution =
  | { status: 'exact' | 'ambiguous'; instant: Date }
  | { status: 'missing' | 'invalid' | 'nonexistent' };

const hourMs = 60 * 60 * 1_000;
const dayMs = 24 * hourMs;
const kolkataTimeZone = 'Asia/Kolkata';

export function normalizeTimeZone(timeZone: string) {
  const zone = timeZone.trim();
  return /^asia\/(calcutta|kolkata)$/i.test(zone) ? kolkataTimeZone : zone;
}

export function getBirthTimeZoneOptions() {
  // Older browsers may list or report the Calcutta alias through Intl.
  const intl = Intl as typeof Intl & { supportedValuesOf?: (key: 'timeZone') => string[] };
  const detectedZone = normalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');
  const supportedZones = intl.supportedValuesOf?.('timeZone') ?? [];
  const zones = new Set([kolkataTimeZone, 'UTC', ...supportedZones.map(normalizeTimeZone)]);
  if (detectedZone) zones.add(detectedZone);
  return { detectedZone, zones: [...zones] };
}

function utcMilliseconds(year: number, month: number, day: number, hour: number, minute: number, second = 0) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second, 0);
  return date.getTime();
}

function wallClockAsUtc(formatter: Intl.DateTimeFormat, instant: number) {
  const parts = new Map(formatter.formatToParts(instant).map(({ type, value }) => [type, value]));
  const displayedYear = Number(parts.get('year'));
  const year = parts.get('era') === 'BC' ? 1 - displayedYear : displayedYear;
  return utcMilliseconds(
    year, Number(parts.get('month')), Number(parts.get('day')),
    Number(parts.get('hour')), Number(parts.get('minute')), Number(parts.get('second')),
  );
}

export function resolveBirthTime(birthday: Date, time: string, timeZone: string): BirthTimeResolution {
  const zone = timeZone.trim();
  if (!time || !zone) return { status: 'missing' };
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) || !/^[A-Za-z0-9_+/-]{1,80}$/.test(zone) || !Number.isFinite(birthday.getTime())) {
    return { status: 'invalid' };
  }

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-US-u-ca-iso8601-nu-latn', {
      timeZone: zone,
      era: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
  } catch {
    return { status: 'invalid' };
  }

  const [hour, minute] = time.split(':').map(Number);
  const wallTime = utcMilliseconds(birthday.getUTCFullYear(), birthday.getUTCMonth() + 1, birthday.getUTCDate(), hour, minute);

  // Capture offsets on either side of a clock change. A round trip filters out
  // nonexistent local times and retains both instants when an hour repeats.
  const offsets = new Set<number>();
  for (let hours = -36; hours <= 36; hours += 6) {
    const sample = wallTime + hours * hourMs;
    offsets.add(wallClockAsUtc(formatter, sample) - sample);
  }
  const matches = [...offsets]
    .map((offset) => wallTime - offset)
    .filter((instant) => wallClockAsUtc(formatter, instant) === wallTime)
    .sort((a, b) => a - b);

  if (!matches.length) return { status: 'nonexistent' };
  return { status: matches.length === 1 ? 'exact' : 'ambiguous', instant: new Date(matches[0]) };
}

// Meeus, Astronomical Algorithms, chapter 22. Mean ascending lunar node in
// tropical degrees measured from the mean equinox of date, as used in Kundli.
export function meanLunarNode(date: Date): number {
  const centuries = (date.getTime() / dayMs + 2440587.5 - 2451545) / 36525;
  const longitude = 125.04452 + centuries * (-1934.136261 + centuries * (0.0020708 + centuries / 450000));
  return ((longitude % 360) + 360) % 360;
}
