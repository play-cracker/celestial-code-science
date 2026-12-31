import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, LockKeyhole, MessageCircle } from 'lucide-react';
import { SunPosition } from 'astronomy-engine';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import LifeSkyChart from '@/components/LifeSkyChart';
import LifeBirthZone from '@/components/LifeBirthZone';
import LifeReadingReport, { LifeReadingSummary } from '@/components/LifeReadingReport';
import { normalizeTimeZone, resolveBirthTime } from '@/lib/birthTime';
import { zodiacSigns, type ZodiacSign } from '@/lib/horoscope';
import { calculateVedicChart, type VedicChart, type VedicCoordinates } from '@/lib/kundali';
import { findBirthCity } from '@/lib/birthCities';
import { privateLifeReadingLink } from '@/lib/consultation';
import './life-reading.css';

type Birthday = { day: string; month: string; year: string };
type Reading = {
  name: string;
  birthday: Date;
  chartInstant: Date;
  generatedAt: Date;
  sign: ZodiacSign;
  chart: VedicChart;
  cityMatch?: string;
  place: string;
  time: string;
  zone: string;
};
type Errors = { name?: string; birthday?: string; place?: string; zone?: string; coordinates?: string };

const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, month, 1)),
);
const dateLabel = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
function parseBirthday({ day, month, year }: Birthday, today: Date) {
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return null;
  const yearNumber = Number(year);
  const monthIndex = Number(month) - 1;
  const dayNumber = Number(day);
  const date = new Date(Date.UTC(2000, 0, 1, 12));
  date.setUTCFullYear(yearNumber, monthIndex, dayNumber);
  const isCalendarDate = yearNumber > 0 && date.getUTCFullYear() === yearNumber
    && date.getUTCMonth() === monthIndex && date.getUTCDate() === dayNumber;
  const localToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  return isCalendarDate && date.getTime() <= localToday ? date : null;
}

export function LifeReadingExperience({ embedded = false }: { embedded?: boolean }) {
  const [now, setNow] = useState(() => new Date());
  const [birthday, setBirthday] = useState<Birthday>({ day: '', month: '', year: '' });
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('');
  const [zone, setZone] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [calculating, setCalculating] = useState(false);
  const [unknownTime, setUnknownTime] = useState(false);
  const [skyView, setSkyView] = useState<'current' | 'birth'>('birth');
  const [errors, setErrors] = useState<Errors>({});
  const [reading, setReading] = useState<Reading | null>(null);
  const experienceRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const placeRef = useRef<HTMLInputElement>(null);
  const moveFocus = useRef(false);
  const Title = embedded ? 'h2' : 'h1';
  const SectionTitle = embedded ? 'h3' : 'h2';

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const target = reading ? titleRef.current : nameRef.current;
    target?.focus({ preventScroll: true });
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (embedded) {
      const section = reading ? experienceRef.current : nameRef.current?.closest('.life-form');
      section?.scrollIntoView({ block: 'start', behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  }, [embedded, reading]);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const birthDate = useMemo(() => parseBirthday(birthday, new Date(today)), [birthday, today]);
  const birthTime = useMemo(() => birthDate && !unknownTime ? resolveBirthTime(birthDate, time, zone) : null,
    [birthDate, time, zone, unknownTime]);
  const exactInstant = birthTime && 'instant' in birthTime ? birthTime.instant : null;
  const birthdayInstant = reading?.chartInstant ?? exactInstant ?? birthDate;
  const birthSky = Boolean(birthDate && skyView === 'birth');
  const chartDate = birthSky && birthdayInstant ? birthdayInstant : now;
  const hasExactTime = reading ? Boolean(reading.time) : Boolean(exactInstant);

  function changeBirthday(field: keyof Birthday, value: string) {
    setBirthday((previous) => ({ ...previous, [field]: value }));
    setSkyView('birth');
    setErrors((previous) => ({ ...previous, birthday: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (calculating) return;
    const nextErrors: Errors = {};
    const displayName = name.trim();
    const birthPlace = place.trim();
    if (!displayName || displayName.length > 60) nextErrors.name = 'Enter your name.';
    if (!birthDate) nextErrors.birthday = 'Enter a real birthday on or before today.';
    if (!birthPlace || birthPlace.length > 100) nextErrors.place = 'Enter your birth city or town.';
    const useBirthTime = Boolean(time && !unknownTime);
    let coordinates: VedicCoordinates | undefined;
    if (useBirthTime && (latitude || longitude)) {
      const lat = Number(latitude);
      const lon = Number(longitude);
      if (!latitude || !longitude || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) >= 90 || Math.abs(lon) > 180) {
        nextErrors.coordinates = 'Enter both coordinates: latitude between −90 and 90 and longitude from −180 to 180.';
      } else {
        coordinates = { latitude: lat, longitude: lon };
      }
    }
    setErrors(nextErrors);

    if (!birthDate || nextErrors.name || nextErrors.place || nextErrors.coordinates) {
      const firstError = nextErrors.name ? nameRef.current : nextErrors.birthday ? dateRef.current : nextErrors.place
        ? placeRef.current : experienceRef.current?.querySelector<HTMLInputElement>('#life-latitude');
      const coordinateDetails = firstError?.closest('details');
      if (coordinateDetails) coordinateDetails.open = true;
      firstError?.focus();
      return;
    }

    setCalculating(true);
    try {
      const enteredZone = normalizeTimeZone(zone);
      const city = useBirthTime && (!coordinates || !enteredZone) ? await findBirthCity(birthPlace, enteredZone) : undefined;
      const effectiveZone = enteredZone || city?.timeZone || '';
      const resolved = useBirthTime ? resolveBirthTime(birthDate, time, effectiveZone) : null;
      if (resolved && !('instant' in resolved)) {
        setErrors({ zone: resolved.status === 'nonexistent'
          ? 'This local time was skipped when the clocks changed. Check your birth time.'
          : 'Choose a valid time zone for your birthplace, such as Asia/Kolkata.' });
        window.requestAnimationFrame(() => {
          experienceRef.current?.querySelector<HTMLInputElement>(resolved.status === 'nonexistent' ? '#life-time' : '#life-time-zone')?.focus();
        });
        return;
      }
      const instant = resolved && 'instant' in resolved ? resolved.instant : birthDate;
      const chart = calculateVedicChart(instant, coordinates ?? city);
      const tropicalSun = zodiacSigns[Math.floor(SunPosition(instant).elon / 30) % 12];
      if (resolved) setZone(effectiveZone);
      moveFocus.current = true;
      setSkyView('birth');
      setReading({
        name: displayName, birthday: birthDate, chartInstant: instant, generatedAt: new Date(), sign: tropicalSun,
        place: birthPlace, chart, cityMatch: !coordinates && city ? city.name : undefined,
        time: resolved ? time : '', zone: resolved ? effectiveZone : '',
      });
    } catch (error) {
      setErrors({ coordinates: error instanceof RangeError ? error.message : 'The chart could not be calculated. Check your birth details.' });
    } finally {
      setCalculating(false);
    }
  }

  function editDetails() {
    moveFocus.current = true;
    setReading(null);
  }

  function startOver() {
    setName('');
    setBirthday({ day: '', month: '', year: '' });
    setPlace('');
    setTime('');
    setZone('');
    setLatitude('');
    setLongitude('');
    setUnknownTime(false);
    setErrors({});
    editDetails();
  }

  return (
    <div ref={experienceRef} className={embedded ? 'life-reading-page life-reading-embedded' : undefined}>
      <div className={reading ? 'life-layout life-layout--result' : 'life-layout'}>
        <header className="life-intro" key={reading ? 'result' : 'intro'}>
          {!embedded && <p className="life-kicker">Life Reading</p>}
          {reading ? (
            <>
              <Title className="life-title" ref={titleRef} tabIndex={-1}>{reading.name}&rsquo;s <em>sky story.</em></Title>
              <p className="life-lede">A Vedic portrait of how you may relate to people, approach work, and respond under pressure.</p>
            </>
          ) : (
            <>
              <Title className="life-title">The sky you <em>were born under.</em></Title>
              <p className="life-lede">See where the planets were on your birthday, then explore prompts for the chapters behind you and the one ahead.</p>
            </>
          )}
          <div className="life-intro-actions">
            <a className="life-private-link" href={privateLifeReadingLink} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Ask about a private Life Reading
            </a>
            {reading ? (
              <a className="life-jump-link" href="#life-chart-details">View your Kundli <ArrowDown size={15} aria-hidden="true" /></a>
            ) : (
              <a className="life-jump-link life-jump-mobile" href="#life-details-title">Enter birth details <ArrowDown size={15} aria-hidden="true" /></a>
            )}
          </div>
        </header>

        {reading && <LifeReadingSummary chart={reading.chart} exactTime={Boolean(reading.time)} headingLevel={embedded ? 3 : 2} />}

        <section className="life-observatory" id="life-sky" aria-labelledby="life-chart-title">
          <div className="life-chart-header">
            <div>
              <p className="life-chart-status">
                <span className={birthSky ? 'life-status-dot' : 'life-status-dot is-live'} aria-hidden="true" />
                {!birthSky ? 'Live sky' : hasExactTime ? 'Birth-time chart' : 'Birthday snapshot'}
              </p>
              <SectionTitle id="life-chart-title">{birthSky ? 'Your birthday sky' : 'Planet positions today'}</SectionTitle>
            </div>
            <div className="life-view-switch" role="group" aria-label="Sky date">
              <button type="button" aria-pressed={!birthSky} onClick={() => setSkyView('current')}>Today</button>
              <button type="button" aria-pressed={birthSky} disabled={!birthDate} onClick={() => setSkyView('birth')}>Birthday</button>
            </div>
          </div>
          <LifeSkyChart date={chartDate} mode={birthSky ? 'birth' : 'current'} civilDate={birthSky ? birthDate ?? undefined : undefined} zodiac="sidereal" />
          <p className="life-chart-caption">
            {!birthSky ? 'Lahiri sidereal zodiac. Enter a birthday to see your birth sky.'
              : hasExactTime ? `Calculated for ${reading?.time ?? time} in ${reading?.zone ?? normalizeTimeZone(zone)}.`
                : 'Planet positions at 12:00 UTC on your birthday.'}
            {birthSky && birthTime?.status === 'ambiguous' && ' This time occurred twice. The chart uses the earlier occurrence.'}
          </p>
        </section>

        {reading ? (
          <section className="life-reading-details" aria-labelledby="life-details-title">
            <SectionTitle id="life-details-title">Your birth details</SectionTitle>
            <dl>
              <div><dt>Tropical Sun</dt><dd><span className="life-sign-symbol" aria-hidden="true">{`${reading.sign.symbol}\uFE0E`}</span> {reading.sign.name} · {reading.sign.element}</dd></div>
              <div><dt>Birthday</dt><dd>{dateLabel.format(reading.birthday)}</dd></div>
              <div><dt>Birthplace</dt><dd>{reading.place}{reading.cityMatch && <small className="life-city-source">Lagna uses the {reading.cityMatch} city centre.</small>}</dd></div>
              <div><dt>Birth time</dt><dd>{reading.time ? `${reading.time} · ${reading.zone}` : '12:00 UTC preview'}</dd></div>
            </dl>
            <button type="button" className="life-edit" onClick={editDetails}><ArrowLeft size={16} aria-hidden="true" /> Edit birth details</button>
          </section>
        ) : (
          <form className="life-form" onSubmit={submit} aria-busy={calculating} aria-labelledby="life-details-title" noValidate>
            <SectionTitle id="life-details-title">Birth details</SectionTitle>
            <fieldset className="life-form-fields" disabled={calculating}>
              <div className="life-field">
                <label htmlFor="life-name">Name</label>
                <div className="life-field-control">
                  <input id="life-name" ref={nameRef} autoComplete="name" maxLength={60} value={name}
                    onChange={(event) => { setName(event.target.value); setErrors((previous) => ({ ...previous, name: undefined })); }}
                    placeholder="Your name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'life-name-error' : undefined} />
                  {errors.name && <p className="life-error" id="life-name-error" role="alert">{errors.name}</p>}
                </div>
              </div>
              <div className="life-field" role="group" aria-labelledby="life-birthday-label">
                <span id="life-birthday-label">Birthday</span>
                <div className="life-field-control">
                  <div className="life-date-fields">
                    <input ref={dateRef} type="text" aria-label="Day" inputMode="numeric" autoComplete="bday-day" maxLength={2}
                      placeholder="DD" value={birthday.day} onChange={(event) => changeBirthday('day', event.target.value.replace(/[^0-9]/g, ''))}
                      required aria-invalid={Boolean(errors.birthday)} aria-describedby={errors.birthday ? 'life-birthday-error' : undefined} />
                    <select aria-label="Month" autoComplete="bday-month" value={birthday.month}
                      onChange={(event) => changeBirthday('month', event.target.value)} required aria-invalid={Boolean(errors.birthday)}
                      aria-describedby={errors.birthday ? 'life-birthday-error' : undefined}>
                      <option value="" disabled>Month</option>
                      {months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
                    </select>
                    <input type="text" aria-label="Year" inputMode="numeric" autoComplete="bday-year" maxLength={4}
                      placeholder="YYYY" value={birthday.year} onChange={(event) => changeBirthday('year', event.target.value.replace(/[^0-9]/g, ''))}
                      required aria-invalid={Boolean(errors.birthday)} aria-describedby={errors.birthday ? 'life-birthday-error' : undefined} />
                  </div>
                  {errors.birthday && <p className="life-error" id="life-birthday-error" role="alert">{errors.birthday}</p>}
                  {birthDate && (
                    <a className="life-mobile-preview" href="#life-sky" onClick={() => setSkyView('birth')}>
                      See your birthday sky <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <div className="life-field">
                <label htmlFor="life-time">Birth time <small>Optional</small></label>
                <div className="life-field-control">
                  <input id="life-time" type="time" value={time} disabled={unknownTime} onChange={(event) => { setTime(event.target.value); setErrors((previous) => ({ ...previous, zone: undefined })); }} />
                  <label className="life-checkbox">
                    <input type="checkbox" checked={unknownTime} onChange={(event) => { setUnknownTime(event.target.checked); setErrors((previous) => ({ ...previous, zone: undefined })); }} />
                    I don&rsquo;t know my birth time
                  </label>
                </div>
              </div>
              <div className="life-field">
                <label htmlFor="life-place">Birthplace</label>
                <div className="life-field-control">
                  <input id="life-place" ref={placeRef} autoComplete="address-level2" maxLength={100} value={place}
                    onChange={(event) => { setPlace(event.target.value); setErrors((previous) => ({ ...previous, place: undefined })); }}
                    placeholder="City or town, country" required aria-invalid={Boolean(errors.place)} aria-describedby={errors.place ? 'life-place-error' : undefined} />
                  {errors.place && <p className="life-error" id="life-place-error" role="alert">{errors.place}</p>}
                </div>
              </div>
              {time && !unknownTime && (
                <LifeBirthZone value={zone} error={errors.zone} help="Enter a time zone or leave this blank to use a unique match from the city list." onChange={(choice) => {
                  setZone(choice);
                  setErrors((previous) => ({ ...previous, zone: undefined }));
                }} />
              )}
              {time && !unknownTime && (
                <details className="life-coordinate-controls">
                  <summary>Set birthplace coordinates manually</summary>
                  <p>Use exact coordinates if your city is missing or you want to override the matched city centre.</p>
                  <div>
                    <label htmlFor="life-latitude">Latitude <input id="life-latitude" type="number" step="any" value={latitude} onChange={(event) => setLatitude(event.target.value)} /></label>
                    <label htmlFor="life-longitude">Longitude <input id="life-longitude" type="number" step="any" value={longitude} onChange={(event) => setLongitude(event.target.value)} /></label>
                  </div>
                </details>
              )}
              {errors.coordinates && <p className="life-error" role="alert">{errors.coordinates}</p>}
            </fieldset>
            <button className="life-submit" type="submit" disabled={calculating}>{calculating ? 'Calculating your chart…' : 'Show my reading'} <ArrowRight size={19} aria-hidden="true" /></button>
            <p className="life-city-credit">City centre data: <a href="https://www.geonames.org/export/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p>
            <p className="life-privacy"><LockKeyhole size={13} aria-hidden="true" /> Your details stay in this tab.</p>
          </form>
        )}
      </div>

      {reading && <LifeReadingReport birthday={reading.birthday} chartInstant={reading.chartInstant} chart={reading.chart}
        now={reading.generatedAt} exactTime={Boolean(reading.time)} birthTime={reading.time} onStartOver={startOver} />}
    </div>
  );
}

const LifeReading = () => (
  <div className="celestial-site life-reading-page">
    <Navigation />
    <main className="life-shell life-main" id="main-content" tabIndex={-1}>
      <LifeReadingExperience />
    </main>
    <Footer />
  </div>
);

export default LifeReading;
