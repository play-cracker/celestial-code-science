import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowRight, Briefcase, Coins, Compass, Heart, Moon, Star, Sun } from 'lucide-react';
import VedicCharts from './VedicCharts';
import VedicDailyReading from './VedicDailyReading';
import { generateKundali, type KundaliInput, type KundaliResult } from '@/lib/kundali';

const KundaliGenerator = ({ embedded = false }: { embedded?: boolean }) => {
  const Heading = embedded ? 'h2' : 'h1';
  const Subheading = embedded ? 'h3' : 'h2';
  const [form, setForm] = useState<KundaliInput>({ name: '', date: '', time: '', place: '' });
  const [result, setResult] = useState<KundaliResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result) resultTitle.current?.focus();
  }, [result]);

  const updateField = (field: keyof KundaliInput) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value;
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (generating) return;

    const birthDetails = { ...form, name: form.name.trim(), place: form.place.trim() };
    if (!birthDetails.name || !birthDetails.place) {
      setError('Enter your full name and place of birth.');
      setResult(null);
      return;
    }

    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      setResult(await generateKundali(birthDetails));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong generating your chart.');
    } finally {
      setGenerating(false);
    }
  };

  const summary = result && [
    { icon: Sun, label: 'Sun sign', value: result.sunSign },
    { icon: Moon, label: 'Rasi (Moon sign)', value: `${result.rasi} (${result.moonSign})` },
    { icon: Compass, label: 'Ascendant', value: result.ascendant },
    { icon: Star, label: 'Nakshatra', value: `${result.nakshatra} · Pada ${result.pada}` },
  ];

  const predictions = result && [
    { icon: Briefcase, label: 'Career', text: result.predictions.career },
    { icon: Heart, label: 'Love', text: result.predictions.love },
    { icon: Activity, label: 'Wellbeing', text: result.predictions.health },
    { icon: Coins, label: 'Finance', text: result.predictions.finance },
  ];

  return (
    <section aria-labelledby="kundli-title">
      <header className="celestial-tool-intro">
        <p className="celestial-kicker">Vedic astrology</p>
        <Heading id="kundli-title">Free Kundli</Heading>
        <p className="celestial-tool-lede">Use your birth date, time and place to calculate your Vedic birth chart.</p>
      </header>

      <div className="celestial-kundli-layout">
        <form className="celestial-kundli-form" aria-labelledby="birth-details-title" onSubmit={onSubmit}>
          <Subheading id="birth-details-title">Birth details</Subheading>
          <label className="celestial-form-field">
            <span>Full name</span>
            <input name="name" value={form.name} onChange={updateField('name')} autoComplete="name" placeholder="Your full name" maxLength={120} required />
          </label>
          <div className="celestial-kundli-date-time">
            <label className="celestial-form-field">
              <span>Date of birth</span>
              <input name="date" type="date" value={form.date} onChange={updateField('date')} autoComplete="bday" required />
            </label>
            <label className="celestial-form-field">
              <span>Time of birth</span>
              <input name="time" type="time" value={form.time} onChange={updateField('time')} required />
            </label>
          </div>
          <label className="celestial-form-field">
            <span>Place of birth</span>
            <input name="place" value={form.place} onChange={updateField('place')} placeholder="City, Country" maxLength={160} aria-describedby="kundli-location-note" required />
          </label>
          <p id="kundli-location-note" className="celestial-form-note">
            <a href="https://open-meteo.com/en/docs/geocoding-api#attribution" className="underline underline-offset-2">Open-Meteo</a> matches your birth city with
            coordinates and a time zone using <a href="https://www.geonames.org/" className="underline underline-offset-2">GeoNames</a> data
            (<a href="https://creativecommons.org/licenses/by/4.0/" className="underline underline-offset-2">CC BY 4.0</a>).
          </p>
          <button type="submit" className="celestial-button celestial-kundli-submit" disabled={generating}>
            {generating ? 'Calculating your chart…' : 'Generate Kundli'}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>

        <div className="celestial-kundli-result">
          {!result && (
            <div className="celestial-kundli-preview">
              <div className="celestial-kundli-orbit" aria-hidden="true">
                <div><Compass size={76} strokeWidth={0.85} /></div>
                <Sun size={23} strokeWidth={1.2} />
                <Moon size={20} strokeWidth={1.2} />
              </div>
              <div className="celestial-kundli-preview-text">
                {error ? (
                  <p role="alert" className="celestial-kundli-error">{error}</p>
                ) : generating ? (
                  <p role="status">Calculating your chart…</p>
                ) : (
                  <>
                    <Subheading>Your chart</Subheading>
                    <p>See your Rasi, Nakshatra, Pada, ascendant and planetary placements.</p>
                  </>
                )}
              </div>
            </div>
          )}

          {result && (
            <>
              <article className="celestial-kundli-summary">
                <header>
                  <Subheading tabIndex={-1} ref={resultTitle}>{result.name}&rsquo;s chart</Subheading>
                  <p>{result.date} · {result.time} · {result.resolvedPlace || result.place}</p>
                  <small>
                    {result.latitude.toFixed(2)}°, {result.longitude.toFixed(2)}° · {result.timezone} · Lahiri ayanamsa {result.ayanamsa.toFixed(2)}°
                  </small>
                    {result.timeAmbiguous && <p>This local time occurred twice. The chart uses the earlier occurrence.</p>}
                </header>
                <dl className="celestial-kundli-signs">
                  {summary?.map(({ icon: Icon, label, value }) => (
                    <div key={label}>
                      <dt><Icon size={19} strokeWidth={1.5} aria-hidden="true" />{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>

              <VedicDailyReading rasi={result.rasi} headingLevel={embedded ? 3 : 2} />
              <VedicCharts chart={result.chart} exactTime headingLevel={embedded ? 3 : 2} />
              <Subheading className="celestial-kundli-themes">Themes for {result.rasi} Rasi</Subheading>
              <div className="celestial-kundli-insights">
                {predictions?.map(({ icon: Icon, label, text }) => (
                  <article key={label}>
                    <Subheading><Icon size={18} strokeWidth={1.5} aria-hidden="true" /> {label}</Subheading>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default KundaliGenerator;
