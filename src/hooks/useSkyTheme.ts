import { useEffect, useState } from 'react';
import { getSunTimes } from '@/lib/sun';

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

// How long around sunrise/sunset counts as the dawn / dusk (golden hour) phase.
const TWILIGHT_MS = 45 * 60 * 1000;

// Fallback: map a local hour (0-23) to a sky phase using fixed ranges.
// Uses the visitor's own device clock, which is already localized correctly
// anywhere in the world — no external time API needed.
export const getSkyPhase = (date = new Date()): SkyPhase => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
};

// Derive the phase from actual sunrise/sunset times for the visitor's location.
// Falls back to fixed hours if the sun times are undefined (e.g. polar regions).
export const getSkyPhaseFromSun = (
  now: Date,
  lat: number,
  lng: number,
): SkyPhase => {
  const { sunrise, sunset } = getSunTimes(now, lat, lng);
  const rise = sunrise.getTime();
  const set = sunset.getTime();
  if (Number.isNaN(rise) || Number.isNaN(set)) return getSkyPhase(now);

  const t = now.getTime();
  if (t >= rise - TWILIGHT_MS && t < rise + TWILIGHT_MS) return 'dawn';
  if (t >= set - TWILIGHT_MS && t < set + TWILIGHT_MS) return 'dusk';
  if (t >= rise + TWILIGHT_MS && t < set - TWILIGHT_MS) return 'day';
  return 'night';
};

// Applies a `data-sky` attribute to <html> based on the time of day.
// Prefers real sunrise/sunset from the visitor's location (computed locally,
// no API). If location permission is denied/unavailable, falls back to fixed
// local-hour ranges. Re-checks every minute so phases transition live.
export const useSkyTheme = () => {
  useEffect(() => {
    let coords: { lat: number; lng: number } | null = null;

    const apply = () => {
      const now = new Date();
      const phase = coords
        ? getSkyPhaseFromSun(now, coords.lat, coords.lng)
        : getSkyPhase(now);
      document.documentElement.dataset.sky = phase;
    };

    apply();
    const id = window.setInterval(apply, 60_000);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          apply();
        },
        () => {
          /* permission denied or error — keep the fixed-hour fallback */
        },
        { timeout: 8000, maximumAge: 60 * 60 * 1000 },
      );
    }

    return () => window.clearInterval(id);
  }, []);
};

// Reads the current sky phase from <html data-sky="..."> and stays in sync
// as the theming hook updates it (e.g. dusk -> night). Lets components react
// to time of day without recomputing it themselves.
export const useSkyPhase = (): SkyPhase => {
  const [phase, setPhase] = useState<SkyPhase>(
    (typeof document !== 'undefined' && (document.documentElement.dataset.sky as SkyPhase)) || 'night',
  );

  useEffect(() => {
    const read = () => {
      const value = document.documentElement.dataset.sky as SkyPhase | undefined;
      if (value) setPhase(value);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-sky'],
    });
    return () => observer.disconnect();
  }, []);

  return phase;
};
