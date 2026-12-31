import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  calculateDateNumbers,
  calculateNameNumber,
  dateInputValue,
  letterGroups,
  localCalendarDate,
  maxNumerologyNameLength,
  parseNumerologyBirthday,
  type NumberReduction,
} from '@/lib/numerology';
import './numerology-reading.css';

const numberPrompts = [
  'Choose one thing you can begin on your own terms.',
  'Make room for a second perspective before deciding.',
  'Put an idea into words, a sketch, or a conversation.',
  'Give one useful habit a regular time and place.',
  'Try changing a small part of a familiar routine.',
  'Consider where showing up for someone would matter.',
  'Set aside a little quiet time to notice what you think.',
  'Give a project a clear target and track one useful measure.',
  'Make space for a new chapter by finishing one loose end.',
];

const dateLabels = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' });

type Reading = {
  birthNumbers: ReturnType<typeof calculateDateNumbers> | null;
  nameNumber: ReturnType<typeof calculateNameNumber>;
  date: Date;
};

type Errors = { birthday?: string; name?: string; form?: string };

type NumberCardProps = { label: string; meaning: string; result: NumberReduction };

function NumberCard({ label, meaning, result }: NumberCardProps) {
  return (
    <article className="numerology-number-card">
      <p className="numerology-value" aria-hidden="true">{result.value}</p>
      <h4>{label}<span className="sr-only"> {result.value}</span></h4>
      <p className="numerology-calculation">{meaning} · {result.steps.join(' → ')}</p>
      <p>{numberPrompts[result.value - 1]}</p>
    </article>
  );
}

function LetterKey() {
  return (
    <dl className="numerology-key" aria-label="English letter values">
      {letterGroups.map((letters, index) => (
        <div key={letters}>
          <dt>{index + 1}</dt>
          <dd>{Array.from(letters).join(' ')}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function NumerologyReading() {
  const formId = useId();
  const birthdayRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const [birthday, setBirthday] = useState('');
  const [name, setName] = useState('');
  const [reading, setReading] = useState<Reading | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (reading) resultRef.current?.focus();
  }, [reading]);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const date = new Date();
    const today = localCalendarDate(date);
    const hasName = Boolean(name.trim());
    const birthDate = birthday ? parseNumerologyBirthday(birthday, today) : null;
    const nameNumber = hasName ? calculateNameNumber(name) : null;
    const nextErrors: Errors = {};

    if (!birthday && !hasName) nextErrors.form = 'Enter a birth date, a name, or both.';
    if (birthday && !birthDate) nextErrors.birthday = 'Enter a valid birth date on or before today.';
    if (hasName && !nameNumber) nextErrors.name = 'Enter the spelling in A–Z letters. Spaces, apostrophes, periods and hyphens are allowed.';
    setErrors(nextErrors);

    if (nextErrors.birthday || nextErrors.form || nextErrors.name) {
      setReading(null);
      const field = nextErrors.birthday || nextErrors.form ? birthdayRef : nameRef;
      field.current?.focus();
      return;
    }

    setReading({ birthNumbers: birthDate ? calculateDateNumbers(birthDate, today) : null, nameNumber, date });
  }

  function reset() {
    setBirthday('');
    setName('');
    setReading(null);
    setErrors({});
    birthdayRef.current?.focus();
  }

  const birthNumbers = reading?.birthNumbers;
  const nameNumber = reading?.nameNumber;

  return (
    <section className="numerology-tool" aria-labelledby={`${formId}-title`}>
      <header className="numerology-intro">
        <h2 id={`${formId}-title`}>Numerology</h2>
        <p>Calculate the numbers behind a birth date or the spelling of a name. Use the results as reflection prompts.</p>
      </header>

      <div className="numerology-layout">
        <form className="numerology-form" onSubmit={calculate} noValidate>
          <h3>Enter either or both</h3>
          <div className="numerology-field">
            <label htmlFor={`${formId}-birthday`}>Birth date</label>
            <input id={`${formId}-birthday`} ref={birthdayRef} type="date" value={birthday}
              min="0001-01-01" max={dateInputValue(localCalendarDate(new Date()))}
              autoComplete="bday" aria-invalid={Boolean(errors.birthday)}
              aria-describedby={errors.birthday ? `${formId}-birthday-error` : undefined}
              onChange={(event) => {
                setBirthday(event.target.value);
                setReading(null);
                setErrors((current) => ({ ...current, birthday: undefined, form: undefined }));
              }} />
            {errors.birthday && <p role="alert" id={`${formId}-birthday-error`} className="numerology-error">{errors.birthday}</p>}
          </div>
          <div className="numerology-field">
            <label htmlFor={`${formId}-name`}>Name to calculate</label>
            <input id={`${formId}-name`} ref={nameRef} type="text" value={name}
              autoComplete="off" spellCheck={false} maxLength={maxNumerologyNameLength}
              placeholder="e.g. Anika Rao" aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${formId}-name-hint ${formId}-name-error` : `${formId}-name-hint`}
              onChange={(event) => {
                setName(event.target.value);
                setReading(null);
                setErrors((current) => ({ ...current, name: undefined, form: undefined }));
              }} />
            <p id={`${formId}-name-hint`} className="numerology-note">Accents are folded to their base letters. If the name uses another script, enter its A–Z transliteration.</p>
            {errors.name && <p role="alert" id={`${formId}-name-error`} className="numerology-error">{errors.name}</p>}
          </div>
          {errors.form && <p role="alert" className="numerology-error">{errors.form}</p>}
          <div className="numerology-actions">
            <button className="celestial-button" type="submit">Calculate numbers <ArrowRight size={16} aria-hidden="true" /></button>
            {(birthday || name) && <button className="numerology-clear" type="button" onClick={reset}>Clear</button>}
          </div>
          <p className="numerology-note">Your entries stay in this tab.</p>
        </form>

        <div className="numerology-panel">
          <h3 ref={resultRef} tabIndex={-1}>{reading ? 'Your numbers' : 'The letter key'}</h3>
          {reading ? (
            <>
              <div className="numerology-cards">
                {birthNumbers && <>
                  <NumberCard label="Life Path" meaning="Digits of the full birth date" result={birthNumbers.lifePath} />
                  <NumberCard label="Birthday" meaning="Birth day of the month" result={birthNumbers.birthday} />
                  <NumberCard label={`Personal Year · ${reading.date.getFullYear()}`} meaning="Birth month and day with this year" result={birthNumbers.personalYear} />
                  <NumberCard label="Personal Day" meaning={dateLabels.format(reading.date)} result={birthNumbers.personalDay} />
                </>}
                {nameNumber && <NumberCard label="Expression · Name number" meaning="Total of your letter values" result={nameNumber.expression} />}
              </div>
              {nameNumber && (
                <details className="numerology-breakdown">
                  <summary>See the name calculation</summary>
                  <ul aria-label="Values of the letters in your name">
                    {nameNumber.entries.map(({ letter, value }, index) => (
                      <li key={`${letter}-${index}`}><span>{letter}</span> <b>{value}</b></li>
                    ))}
                  </ul>
                  <p className="numerology-note">Letter total {nameNumber.expression.steps[0]} · Reduced number {nameNumber.expression.value}</p>
                </details>
              )}
            </>
          ) : (
            <>
              <p className="numerology-panel-description">Letter values repeat from 1 to 9 across A–Z. Add the values for the spelling you entered to find its name number.</p>
              <LetterKey />
            </>
          )}
        </div>
      </div>

      <details className="numerology-method">
        <summary>How the numbers are calculated</summary>
        <dl>
          <div><dt>Life Path and Birthday</dt><dd>Add the digits of the full birth date for Life Path or the digits of its day for Birthday.</dd></div>
          <div><dt>Expression</dt><dd>Add the value of every A–Z letter in the name. Spaces and punctuation carry no value.</dd></div>
          <div><dt>Personal Year and Day</dt><dd>Add the digits of the birth month, birth day, and current calendar year for Personal Year. Then add the current month and day to that reduced year number for Personal Day.</dd></div>
        </dl>
        <p>Celestial Code reduces all totals to a single digit, including 11, 22, and 33. Other numerology systems handle those numbers differently. <a href="https://www.worldnumerology.com/numerology-expression/">Reference for the repeating letter values</a></p>
      </details>
    </section>
  );
}
