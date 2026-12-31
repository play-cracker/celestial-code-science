import { normalizeTimeZone } from './birthTime';

type BirthCity = { name: string; country: string; timeZone: string; latitude: number; longitude: number };

let lookup: Promise<string> | undefined;

const cityKey = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
const countryNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : undefined;

function canonicalZone(zone: string) {
  try {
    return new Intl.DateTimeFormat('en', { timeZone: normalizeTimeZone(zone) }).resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

export async function findBirthCity(place: string, preferredZone = ''): Promise<BirthCity | undefined> {
  const parts = place.split(',').map(cityKey);
  const city = parts[0];
  const country = parts.length > 1 ? parts[parts.length - 1] : undefined;
  if (!city) return undefined;
  const zone = canonicalZone(preferredZone || 'UTC');
  if (preferredZone && !zone) return undefined;

  // The same static file is downloaded for every lookup. The typed birthplace
  // never becomes part of a request.
  lookup ??= fetch('/data/birth-cities.tsv').then(async (response) => {
    if (!response.ok) throw new Error('Birth city index unavailable');
    const text = await response.text();
    if (!text.startsWith('# Derived from GeoNames') || text.length > 4_000_000) {
      throw new Error('Birth city index unavailable');
    }
    return text;
  }).catch((error: unknown) => {
    lookup = undefined;
    throw error;
  });

  try {
    const rows = await lookup;
    const matches: BirthCity[] = [];
    for (const row of rows.split('\n')) {
      if (!row || row.startsWith('#')) continue;
      const [name, code, timeZone, lat, lon, aliases] = row.split('\t');
      if (!name || !timeZone || !lat || !lon || !/^[A-Z]{2}$/.test(code)) continue;
      if (cityKey(name) !== city && !aliases?.split('|').some((alias) => cityKey(alias) === city)) continue;
      if (country && cityKey(code) !== country && cityKey(countryNames?.of(code) ?? '') !== country) continue;
      if (preferredZone && canonicalZone(timeZone) !== zone) continue;
      const latitude = Number(lat);
      const longitude = Number(lon);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) >= 90 || Math.abs(longitude) > 180) continue;
      matches.push({ name, country: code, timeZone: normalizeTimeZone(timeZone), latitude, longitude });
      if (matches.length > 1) return undefined;
    }
    return matches[0];
  } catch {
    return undefined;
  }
}
