import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { getBirthTimeZoneOptions, normalizeTimeZone, resolveBirthTime } from '@/lib/birthTime';
import { getVedicMoonProfile } from '@/lib/kundali';
import { matchingNakshatras, scoreKundliMatch, type MatchingMoon } from '@/lib/kundliMatching';
import './kundli-matching.css';

type InputMethod = 'birth' | 'star';
type MoonInput = {
  method: InputMethod;
  date: string;
  time: string;
  timeZone: string;
  nakshatra: string;
  pada: string;
};

const emptyInput: MoonInput = { method: 'birth', date: '', time: '', timeZone: '', nakshatra: '', pada: '' };
const todayIso = () => {
  const now = new Date();
  return [String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};

function readMoon(input: MoonInput): { moon: MatchingMoon; ambiguousTime: boolean } {
  if (input.method === 'star') {
    const nakshatra = matchingNakshatras.find((star) => star === input.nakshatra);
    if (!nakshatra || !/^[1-4]$/.test(input.pada)) throw new Error('Choose a Nakshatra and Pada.');
    return { moon: { nakshatra, pada: Number(input.pada) }, ambiguousTime: false };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || input.date > todayIso()) throw new Error('Enter a valid birth date on or before today.');
  const birthday = new Date(`${input.date}T12:00:00Z`);
  if (!Number.isFinite(birthday.getTime()) || birthday.toISOString().slice(0, 10) !== input.date) {
    throw new Error('Enter a valid birth date.');
  }

  const birthTime = resolveBirthTime(birthday, input.time, input.timeZone);
  if (birthTime.status === 'nonexistent') throw new Error('The clocks skipped this local time. Check the birth time or time zone.');
  if (!('instant' in birthTime)) throw new Error('Enter the local birth time and a valid time zone such as Asia/Kolkata.');
  const profile = getVedicMoonProfile(birthTime.instant);
  const nakshatra = matchingNakshatras.find((star) => star === profile.nakshatra);
  if (!nakshatra) throw new Error('The birth star could not be calculated for these details.');
  return { moon: { nakshatra, pada: profile.pada }, ambiguousTime: birthTime.status === 'ambiguous' };
}

type PartnerFieldsProps = {
  label: string;
  input: MoonInput;
  onChange: (input: MoonInput) => void;
  zoneList: string;
};

function PartnerFields({ label, input, onChange, zoneList }: PartnerFieldsProps) {
  return (
    <fieldset className="kundli-match-fields">
      <legend>{label}</legend>
      <div className="kundli-match-field">
        <label>
          Enter using
          <select value={input.method} onChange={(event) => onChange({ ...input, method: event.target.value === 'star' ? 'star' : 'birth' })}>
            <option value="birth">Birth details</option>
            <option value="star">Nakshatra and Pada</option>
          </select>
        </label>
      </div>

      {input.method === 'birth' ? (
        <>
          <div className="kundli-match-pair">
            <label>Birth date<input required type="date" max={todayIso()} value={input.date} onChange={(event) => onChange({ ...input, date: event.target.value })} /></label>
            <label>Local birth time<input required type="time" value={input.time} onChange={(event) => onChange({ ...input, time: event.target.value })} /></label>
          </div>
          <label>
            Time zone at birthplace
            <input required type="text" list={zoneList} autoComplete="off" spellCheck={false} maxLength={80} placeholder="e.g. Asia/Kolkata" value={normalizeTimeZone(input.timeZone)} onChange={(event) => onChange({ ...input, timeZone: event.target.value })} />
          </label>
        </>
      ) : (
        <div className="kundli-match-pair">
          <label>
            Nakshatra
            <select required value={input.nakshatra} onChange={(event) => onChange({ ...input, nakshatra: event.target.value })}>
              <option value="">Choose birth star</option>
              {matchingNakshatras.map((star) => <option key={star} value={star}>{star}</option>)}
            </select>
          </label>
          <label>
            Pada
            <select required value={input.pada} onChange={(event) => onChange({ ...input, pada: event.target.value })}>
              <option value="">Choose quarter</option>
              {[1, 2, 3, 4].map((pada) => <option key={pada} value={pada}>{pada}</option>)}
            </select>
          </label>
        </div>
      )}
    </fieldset>
  );
}

type MatchResult = {
  points: ReturnType<typeof scoreKundliMatch>;
  bride: ReturnType<typeof readMoon>;
  groom: ReturnType<typeof readMoon>;
};

export default function KundliMatching() {
  const [bride, setBride] = useState<MoonInput>(emptyInput);
  const [groom, setGroom] = useState<MoonInput>(emptyInput);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [error, setError] = useState('');
  const resultRef = useRef<HTMLElement>(null);
  const id = useId();
  const zoneList = `${id}-zones`;
  const [zones] = useState(() => getBirthTimeZoneOptions().zones);

  useEffect(() => {
    if (!result) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ block: 'start' });
  }, [result]);

  function edit(setInput: (input: MoonInput) => void, input: MoonInput) {
    setInput(input);
    setResult(null);
    setError('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let side = 'Bride side';
    try {
      const brideMoon = readMoon(bride);
      side = 'Groom side';
      const groomMoon = readMoon(groom);
      const points = scoreKundliMatch(brideMoon.moon, groomMoon.moon);
      setResult({ points, bride: brideMoon, groom: groomMoon });
      setError('');
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? `${side}: ${cause.message}` : 'Check both charts and try again.');
    }
  }

  return (
    <section className="kundli-match" aria-labelledby={`${id}-title`}>
      <header className="kundli-match-header">
        <h2 id={`${id}-title`}>Kundli Matching</h2>
        <p>Compare two Vedic Moon charts to see the eight Ashtakoota scores and their total out of 36.</p>
      </header>

      <form onSubmit={submit}>
        <datalist id={zoneList}>
          {zones.map((zone) => <option key={zone} value={zone} />)}
        </datalist>
        <p className="kundli-match-help">The scoring tradition assigns bride and groom roles. Changing the roles can change some points.</p>
        <div className="kundli-match-partners">
          <PartnerFields label="Bride side" input={bride} onChange={(input) => edit(setBride, input)} zoneList={zoneList} />
          <PartnerFields label="Groom side" input={groom} onChange={(input) => edit(setGroom, input)} zoneList={zoneList} />
        </div>
        {error && <p className="kundli-match-error" role="alert">{error}</p>}
        <div className="kundli-match-actions">
          <button className="celestial-button" type="submit">Calculate matching points</button>
          <p className="kundli-match-help">Birth details stay in this tab.</p>
        </div>
      </form>

      {result && (
        <section className="kundli-match-result" aria-labelledby={`${id}-result`} ref={resultRef} tabIndex={-1}>
          <div className="kundli-match-total">
            <div>
              <h3 id={`${id}-result`}>Ashtakoota score</h3>
              <p>Traditional Moon-chart comparison for reflection.</p>
            </div>
            <p className="kundli-match-number"><strong>{result.points.total}</strong><span> / {result.points.max}</span></p>
          </div>
          <dl className="kundli-match-moons">
            <div><dt>Bride-side Moon</dt><dd>{result.points.brideRasi} · {result.bride.moon.nakshatra}, Pada {result.bride.moon.pada}</dd></div>
            <div><dt>Groom-side Moon</dt><dd>{result.points.groomRasi} · {result.groom.moon.nakshatra}, Pada {result.groom.moon.pada}</dd></div>
          </dl>
          {(result.bride.ambiguousTime || result.groom.ambiguousTime) && <p className="kundli-match-help">A local time occurred twice. This result uses its earlier occurrence.</p>}
          <table className="kundli-match-table">
            <caption className="sr-only">Ashtakoota points by factor</caption>
            <thead><tr><th scope="col">Factor</th><th scope="col">Points</th></tr></thead>
            <tbody>
              {result.points.factors.map((factor) => (
                <tr key={factor.name}>
                  <th scope="row"><strong>{factor.name}</strong><span>{factor.basis}</span></th>
                  <td>{factor.score} / {factor.max}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <details className="kundli-match-method">
        <summary>How the points are calculated</summary>
        <div>
          <p>The score uses the base Ashtakoota method from the marriage chapter of <a href="https://vedicreserve.miu.edu/jyotish/muhurta_cintamani.pdf#page=29" target="_blank" rel="noopener noreferrer">Muhurta Chintamani</a> (verses 21–34) and the <a href="https://thetelugucalendar.com/marriage-matching/method/" target="_blank" rel="noopener noreferrer">documented commentary tables</a>. It uses the four Vashya groups and the corrected Yoni chart in that reference. Other traditions can give different scores.</p>
          <p>Birth details use the site’s Lahiri sidereal calculation. When you enter a birth star and quarter, the tool derives the Rasi from their position. The total is the sum of the base scores, before any exception rules or full chart analysis.</p>
        </div>
      </details>
    </section>
  );
}
