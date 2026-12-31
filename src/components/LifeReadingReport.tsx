import { lazy, Suspense, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpRight, ImageDown, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { astrologyToolPath } from '@/lib/astrologyTools';
import { buildLifeReading, getLifeChartSummary } from '@/lib/lifeReading';
import { moonSignNotes, nakshatraNotes } from '@/lib/lifeReadingNotes';
import LifeTraditions from './LifeTraditions';
import { VEDIC_NAKSHATRAS, type VedicChart } from '@/lib/kundali';
import VedicCharts from './VedicCharts';
import VedicDailyReading from './VedicDailyReading';
import './life-reading-report.css';

const LifeDashaTimeline = lazy(() => import('./LifeDashaTimeline'));

const sections = [
  ['life-periods', 'Vedic timeline'],
  ['life-topics', 'Work and relationships'],
  ['life-chart-details', 'Vedic chart and reading'],
  ['life-map', 'Personal journal'],
  ['life-ahead', 'Planning dates'],
  ['life-questions', 'Reflection tools'],
] as const;

const dateRange = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const categories = ['All', 'Career', 'Money', 'Love', 'Home', 'Travel', 'Personal'] as const;
type Category = (typeof categories)[number];

type ReportProps = {
  birthday: Date;
  chartInstant: Date;
  chart: VedicChart;
  now: Date;
  exactTime: boolean;
  birthTime: string;
  onStartOver: () => void;
};

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="life-report-section" id={id} aria-labelledby={`${id}-heading`}>
      <header className="life-report-header">
        <h2 className="life-report-title" id={`${id}-heading`}>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      {children}
    </section>
  );
}

export function LifeReadingSummary({ chart, exactTime, headingLevel }: { chart: VedicChart; exactTime: boolean; headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const { nature, connection, underPressure, placements, calculationNote } = getLifeChartSummary(chart, exactTime);

  return (
    <section className="life-reading-overview" id="life-summary" aria-labelledby="life-summary-title">
      <Heading id="life-summary-title">About you</Heading>
      {!exactTime && <p className="life-summary-note">{calculationNote}</p>}
      <p className="life-portrait-copy">{nature}</p>
      <dl className="life-portrait-traits">
        <div><dt>In relationships</dt><dd>{connection}</dd></div>
        <div><dt>Under pressure</dt><dd>{underPressure}</dd></div>
      </dl>
      <details className="life-summary-basis" open>
        <summary>Chart placements behind this reading</summary>
        <dl className="life-summary-placements">
          {placements.map(({ label, value }) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {exactTime && <p className="life-summary-note">{calculationNote}</p>}
      </details>
      <div className="life-summary-links">
        {exactTime && <a href="#life-periods" className="life-jump-link">See your current phase <ArrowUpRight size={15} aria-hidden="true" /></a>}
        <a href="#life-topics" className="life-jump-link">Read about work and relationships <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </section>
  );
}

function windowLabel(start: Date, end: Date) {
  const first = dateRange.format(start);
  const last = dateRange.format(end);
  return first === last ? first : `${first} – ${last}`;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadCard(chart: VedicChart) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const context = canvas.getContext('2d');
  if (!context) return;

  context.fillStyle = '#39244d';
  context.fillRect(0, 0, 960, 600);
  context.strokeStyle = '#967e9c';
  context.lineWidth = 2;
  context.strokeRect(28, 28, 904, 544);
  context.beginPath();
  context.arc(480, 300, 246, 0, Math.PI * 2);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = '#e9ceda';
  context.font = '600 27px system-ui';
  context.fillText('CELESTIAL CODE', 480, 188);
  context.fillStyle = '#fffcf8';
  context.font = '64px Georgia';
  context.fillText('My sky story', 480, 302);
  context.fillStyle = '#eadbe8';
  context.font = '26px system-ui';
  context.fillText(`${chart.rasi} Moon Rasi   ·   ${chart.nakshatra}`, 480, 380);
  canvas.toBlob((blob) => { if (blob) download(blob, 'celestial-code-sky-card.png'); }, 'image/png');
}

function LifeReadingReport({ birthday, chartInstant, chart, now, exactTime, birthTime, onStartOver }: ReportProps) {
  const data = useMemo(() => buildLifeReading({ birthday, chart, exactTime, now }), [birthday, chart, exactTime, now]);
  const [fits, setFits] = useState<Set<string>>(() => new Set());
  const [category, setCategory] = useState<Category>('All');
  const [cadence, setCadence] = useState<'week' | 'month'>('month');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const visibleWindows = data.ahead.filter((window) => category === 'All' || window.category === category);
  const career = data.topics.find((topic) => topic.category === 'Career');
  const love = data.topics.find((topic) => topic.category === 'Love');
  const money = data.topics.find((topic) => topic.category === 'Money');
  const birthStar = VEDIC_NAKSHATRAS.find((star) => star === chart.nakshatra);
  const next = data.ahead[0];
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(now);
  const letterTitle = cadence === 'week' ? 'The week ahead' : `A note for ${monthName}`;
  const letterEnd = cadence === 'week' ? new Date(now.getTime() + 7 * 86400000)
    : new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const letterWindow = data.ahead.find((window) => window.start < letterEnd);
  const letterTheme = letterWindow ? `${letterWindow.title}. ${letterWindow.prompt}`
    : 'Choose one thing you’d like to make more time for.';
  const letterAction = cadence === 'week'
    ? 'Put one small action on your calendar. At the end of the week, write down what changed.'
    : 'Choose a focus for the month. Check in after two weeks and adjust it to fit what you’ve learned.';

  const questionGuide = [
    { label: 'Where could my attention be most useful?', response: next?.prompt ?? 'Choose one thing you’d like to make more time for.' },
    { label: 'What would make a new role a better fit?', response: career?.prompt ?? 'Write down what you want to change and what it would cost to stay or leave. Start with one low-risk experiment.' },
    { label: 'What should I look for in a relationship?', response: love?.prompt ?? 'Name what helps you feel respected and connected. Look for that in your everyday interactions.' },
    { label: 'Where should I start with money?', response: money?.prompt ?? 'Pick one money habit you can observe without judgement this week, such as tracking a recurring expense or setting aside a little for a goal.' },
    { label: 'How do I read my chart?', response: 'Start with the Sun for identity, the Moon for emotional habits and Mercury for communication. Read each placement as a prompt for reflection.' },
    { label: 'What am I carrying from an earlier chapter?', response: 'Pick a memory prompt from your journal that you want to revisit. Ask which habit from that time still helps and which one you can set down.' },
    { label: 'What can I reflect on for my Moon sign?', response: moonSignNotes[chart.moonSign].reflection },
    ...(birthStar ? [{ label: 'What can I reflect on for my birth star?', response: nakshatraNotes[birthStar] }] : []),
  ];

  function toggleFit(id: string) {
    setFits((previous) => {
      const nextFits = new Set(previous);
      if (nextFits.has(id)) nextFits.delete(id);
      else nextFits.add(id);
      return nextFits;
    });
  }

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim().toLowerCase();
    if (!text) return;
    const routes = [
      [/\b(job|role|career|work|boss|business)\b/, 1],
      [/\b(love|partner|dating|relationship|romance)\b/, 2],
      [/\b(money|finance|pay|wealth|save)\b/, 3],
      [/\b(chart|sun|moon|venus|sign)\b/, 4],
      [/\b(past|childhood|school|remember|earlier)\b/, 5],
      [/\b(next|focus|future|ahead|year)\b/, 0],
    ] as const;
    const match = routes.find(([pattern]) => pattern.test(text));
    setAnswer(match ? questionGuide[match[1]].response
      : 'Try asking about work, relationships, money, your chart, or an earlier chapter. Those are the topics this guide can explore.');
  }

  return (
    <div className="life-report">
      <div className="life-report-overview">
        <div>
          <h2 className="life-report-title">Your Celestial Code report</h2>
        </div>
        <div className="life-report-actions">
          <button type="button" className="life-report-button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print / save PDF</button>
          <button type="button" className="life-report-button" onClick={() => downloadCard(chart)}><ImageDown size={16} aria-hidden="true" /> Download share card</button>
        </div>
      </div>
      <nav className="life-report-nav" aria-label="Report index">
        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <Section id="life-periods" title="Your Vedic timeline"
        description="Vimshottari Dasha divides your life into longer chapters and shorter phases. Each has its own traditional themes for reflection.">
        {exactTime ? (
          <Suspense fallback={<p className="life-report-card" role="status">Preparing your Vedic timeline…</p>}>
            <LifeDashaTimeline birthInstant={chartInstant} now={now} />
          </Suspense>
        ) : (
          <p className="life-report-card">Enter your birth time and time zone to see your dated Vedic periods.</p>
        )}
      </Section>

      <Section id="life-topics" title="Work, relationships and daily life">
        <div className="life-report-columns">
          {data.topics.map((topic) => (
            <article key={topic.category} className="life-report-card">
              <span className="life-report-meta">{topic.category}</span>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>
              <span className="life-topic-basis">{topic.basis}</span>
              <details className="life-topic-action">
                <summary>Reflection prompt</summary>
                <p>{topic.prompt}</p>
              </details>
            </article>
          ))}
        </div>
        {next && (
          <aside className="life-report-card life-report-next" aria-label="Next planning check-in">
            <p className="life-report-meta">Next check-in · {windowLabel(next.start, next.end)} · {next.category}</p>
            <h3>{next.title}</h3>
            <p>{next.prompt}</p>
            <a href="#life-ahead" className="life-jump-link">View planning dates <ArrowUpRight size={15} aria-hidden="true" /></a>
          </aside>
        )}
      </Section>

      <Section id="life-chart-details" title="Your Vedic chart and reading"
        description="Your daily reading follows your Moon Rasi. The charts use the Lahiri sidereal zodiac.">
        <div className="life-report-vedic">
          <VedicDailyReading rasi={chart.rasi} now={now} estimatedRasi={!exactTime} />
          <VedicCharts chart={chart} exactTime={exactTime} headingLevel={3} />
        </div>
        {!chart.ascendant && <p className="life-report-note">For a city lookup with your birth time, open <Link to={astrologyToolPath('kundli')}>Free Kundli</Link>.</p>}
      </Section>

      <LifeTraditions birthday={birthday} chartInstant={chartInstant} birthTime={birthTime} preciseChart={exactTime} now={now} />

      <Section id="life-map" title="Journal by age" description="Select an age group to revisit its memories and reflection prompts.">
        <div className="life-report-bands" aria-hidden="true">
          {data.past.map((chapter) => (
            <span key={chapter.id} style={{ flexGrow: chapter.endAge - chapter.startAge + 1 }} data-current={chapter.current} />
          ))}
        </div>
        <div className="life-report-map-scale"><span>Birth</span><span>Now · Age {data.currentAge}</span></div>
        <ol className="life-report-map">
          {data.past.map((chapter) => (
            <li key={chapter.id}>
              <a href={`#${chapter.id}`} className="life-report-card">
                <span className="life-report-meta">Age {chapter.startAge}{chapter.endAge !== chapter.startAge && `–${chapter.endAge}`}</span>
                <strong>{chapter.title}</strong>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="life-timeline-title" title="Memory prompts" description="Think back to each chapter. Mark the prompts that bring something to mind.">
        <p className="life-fit-count" aria-live="polite">{fits.size} of {data.past.length} marked</p>
        <ol className="life-report-chapters">
          {data.past.map((chapter) => (
            <li key={chapter.id} id={chapter.id} className="life-report-card" data-checked={fits.has(chapter.id)}>
              <span className="life-report-meta">
                {chapter.startYear}{chapter.endYear !== chapter.startYear && `–${chapter.endYear}`} · Age {chapter.startAge}{chapter.endAge !== chapter.startAge && `–${chapter.endAge}`}
              </span>
              <h3>{chapter.title}</h3>
              <p>{chapter.prompt}</p>
              <label className="life-report-check">
                <input type="checkbox" checked={fits.has(chapter.id)} onChange={() => toggleFit(chapter.id)} />
                This feels familiar <span className="sr-only">for {chapter.title}</span>
              </label>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="life-ahead" title="A year of check-ins" description="Explore themes for the next 12 months. Use the dates as check-in points.">
        <div className="life-report-filters" role="group" aria-label="Upcoming themes">
          {categories.map((option) => (
            <button type="button" key={option} className="life-report-button" aria-pressed={category === option} onClick={() => setCategory(option)}>{option}</button>
          ))}
        </div>
        <ul className="life-report-ahead">
          {visibleWindows.map((window) => (
            <li key={window.id}>
              <div className="life-report-meta">{windowLabel(window.start, window.end)}<br />{window.category}</div>
              <div><h3>{window.title}</h3><p>{window.prompt}</p><small>{window.basis}</small></div>
            </li>
          ))}
        </ul>
        {!visibleWindows.length && <p>No prompts for this area in the current reading.</p>}
      </Section>

      <Section id="life-questions" title="Start with a question">
        <div className="life-report-faq">
          {questionGuide.map(({ label, response }) => <details key={label}><summary>{label}</summary><p>{response}</p></details>)}
        </div>
      </Section>

      <Section id="life-ask" title="Find a reflection prompt" description="This guide matches your question to prompts about work, relationships, money, your chart, or your timeline.">
        <form onSubmit={ask} className="life-report-question-form">
          <label htmlFor="life-report-question">Your question</label>
          <div>
            <input id="life-report-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Where could my attention be most useful?" maxLength={300} required />
            <button type="submit" className="celestial-button">Find prompt</button>
          </div>
        </form>
        {answer && <p className="life-report-answer" role="status">{answer}</p>}
      </Section>

      <Section id="life-lucky" title="Personal symbols" description="Traditional associations to play with.">
        <dl className="life-report-lucky">
          {data.lucky.map(({ label, value, description }) => (
            <div className="life-report-card" key={label}><dt className="life-report-meta">{label}</dt><dd><strong>{value}</strong><p>{description}</p></dd></div>
          ))}
        </dl>
      </Section>

      <Section id="life-letters" title="Field notes" description="Preview a weekly or monthly reflection and save it as a text file.">
        <div className="life-report-filters" role="group" aria-label="Letter frequency">
          <button type="button" className="life-report-button" aria-pressed={cadence === 'week'} onClick={() => setCadence('week')}>Weekly</button>
          <button type="button" className="life-report-button" aria-pressed={cadence === 'month'} onClick={() => setCadence('month')}>Monthly</button>
        </div>
        <article className="life-report-card life-report-letter">
          <h3>{letterTitle}</h3>
          <p>{letterTheme}</p>
          <p>{letterAction}</p>
          <button type="button" className="life-report-button" onClick={() => download(new Blob(
            [`Celestial Code\n${letterTitle}\n\n${letterTheme}\n\n${letterAction}\n`], { type: 'text/plain;charset=utf-8' },
          ), `celestial-code-${cadence}-letter.txt`)}><ArrowDownToLine size={16} aria-hidden="true" /> Save letter</button>
        </article>
      </Section>

      <footer className="life-report-end">
        <button type="button" className="life-report-button" onClick={onStartOver}>Start another reading</button>
      </footer>
    </div>
  );
}

export default LifeReadingReport;
