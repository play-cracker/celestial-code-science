import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { astrologyToolPath } from '@/lib/astrologyTools';
import { getRasiHoroscope, rasiSigns } from '@/lib/rasiHoroscope';

const HoroscopeSection = ({ embedded = false }: { embedded?: boolean }) => {
  const [selectedSign, setSelectedSign] = useState(rasiSigns[0]);
  const [now, setNow] = useState(() => new Date());
  const Heading = embedded ? 'h2' : 'h1';
  const Subheading = embedded ? 'h3' : 'h2';
  const reading = getRasiHoroscope(selectedSign.rasi, now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-labelledby="horoscope-title">
      <header className="celestial-tool-intro celestial-horoscope-intro">
        <div>
          <Heading id="horoscope-title">Daily Rasi Horoscope</Heading>
          <p className="celestial-tool-lede">Choose your Janma Rasi, the Vedic sign of the Moon at your birth, for today&rsquo;s reflection.</p>
        </div>
        <time className="celestial-horoscope-date" dateTime={reading.dateISO}>{reading.dateFormatted} · IST</time>
      </header>

      <div className="celestial-horoscope-layout">
        <div className="celestial-sign-panel">
          <Subheading id="choose-sign">Choose your Moon sign</Subheading>
          <div className="celestial-sign-grid" role="group" aria-labelledby="choose-sign">
            {rasiSigns.map((entry) => (
              <button
                key={entry.rasi}
                type="button"
                aria-pressed={selectedSign.rasi === entry.rasi}
                onClick={() => setSelectedSign(entry)}
                className="celestial-sign-choice"
              >
                <span className="celestial-sign-glyph" aria-hidden="true">{entry.symbol}&#xfe0e;</span>
                <span>{entry.rasi}</span>
                <small>{entry.sign}</small>
              </button>
            ))}
          </div>
          <p className="celestial-rasi-help">Find your birth Moon sign in <Link to={astrologyToolPath('life-reading')}>Life Reading</Link>.</p>
        </div>

        <article className="celestial-horoscope-card" aria-labelledby="current-sign" aria-live="polite">
          <span className="celestial-horoscope-watermark" aria-hidden="true">{reading.symbol}&#xfe0e;</span>
          <div className="celestial-horoscope-card-header">
            <div className="celestial-sign-badge celestial-sign-glyph" aria-hidden="true">{reading.symbol}&#xfe0e;</div>
            <div>
              <p className="celestial-kicker">Janma Rasi</p>
              <Subheading id="current-sign">{reading.rasi} ({reading.sign})</Subheading>
            </div>
          </div>
          <p className="celestial-rasi-theme">{reading.title}</p>
          <p className="celestial-horoscope-reading">{reading.reflection}</p>
          <p className="celestial-rasi-prompt">{reading.prompt}</p>
          <dl className="celestial-horoscope-highlights celestial-rasi-highlights">
            <div>
              <dt>Transit Moon at noon IST</dt>
              <dd>{reading.transitRasi} ({reading.transitSign})</dd>
            </div>
            <div>
              <dt>Sign count from your Rasi</dt>
              <dd>{reading.house} of 12</dd>
            </div>
          </dl>
          <details className="celestial-rasi-method">
            <summary>How this is calculated</summary>
            <p>We use the Lahiri sidereal Moon at noon India time and count signs from your birth Moon sign. The position guides an original reflection prompt.</p>
            <a href="https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229368.html">Read the traditional transit method in the Brihat Samhita</a>
          </details>
        </article>
      </div>
    </section>
  );
};

export default HoroscopeSection;
