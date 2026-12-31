import { useMemo } from 'react';
import { buildVimshottariTimeline, type DashaPhase, type DashaRuler } from '@/lib/vimshottari';

const periodNotes: Record<DashaRuler, { chapter: string; theme: string; reflection: string; lookBack: string }> = {
  Ketu: {
    chapter: 'This chapter often brings attention to the roles, routines, or expectations you are ready to simplify.',
    theme: 'Making room',
    reflection: 'You might find it easier to let go of an old obligation once you see how much time it takes from something you value now.',
    lookBack: 'Was there an obligation you set aside or a routine you simplified? Notice what that freed up time for.',
  },
  Venus: {
    chapter: 'This chapter brings relationships, creativity, and the things you value into focus. It can help you notice which connections and projects make daily life feel richer.',
    theme: 'What is worth your attention',
    reflection: 'Notice whose company feels easy and which creative or social plans you keep wanting to return to. That can tell you where you want to spend more of your time.',
    lookBack: 'Think of a person or creative interest you kept making time for. What did you enjoy enough to keep coming back to it?',
  },
  Sun: {
    chapter: 'This chapter draws attention to visibility, self-direction, and the responsibilities that come with being recognised.',
    theme: 'Finding your voice',
    reflection: 'You may want to take clearer ownership of work you are proud of. Notice when being seen helps you contribute and when it becomes pressure to prove yourself.',
    lookBack: 'Recall a time you took responsibility for a decision or spoke up about your work. What changed once people knew what you wanted?',
  },
  Moon: {
    chapter: 'This chapter highlights your need for rest, belonging, and routines that can adapt as life changes.',
    theme: 'Feeling at home',
    reflection: 'Family, home, or familiar routines may matter more in this phase. Notice who makes you feel at ease and how that changes the way you show up elsewhere.',
    lookBack: 'Think about your home routines and the people you spent time with. Which ones helped you feel settled during that period?',
  },
  Mars: {
    chapter: 'This chapter highlights how you act when a decision calls for courage, effort, or a clear boundary.',
    theme: 'Choosing where to act',
    reflection: 'You may feel ready to act on something you have put off. Compare the problems that need a quick response with the ones that deserve a calmer conversation.',
    lookBack: 'Was there a decision you stopped putting off? Consider which parts benefited from acting quickly and which needed more time.',
  },
  Rahu: {
    chapter: 'This chapter can bring attention to unfamiliar paths, new ambitions, and what you are willing to try in order to grow.',
    theme: 'Testing an unfamiliar path',
    reflection: 'A new role, community, or idea may hold your attention. Look at what remains appealing once you understand the day-to-day reality.',
    lookBack: 'Recall a new direction that caught your attention. Which parts stayed interesting after you got a closer look?',
  },
  Jupiter: {
    chapter: 'This chapter centres on learning, perspective, and the people who help you see a wider range of possibilities.',
    theme: 'Expanding through learning',
    reflection: 'A useful conversation, teacher, or collaborator may change how you see a decision. Pay attention to advice you can test in practice.',
    lookBack: 'Did a teacher, collaborator, or new skill change a decision you were making? Think about what you put into practice afterward.',
  },
  Saturn: {
    chapter: 'This chapter brings attention to steady effort, practical limits, and the responsibilities you can sustain over time.',
    theme: 'Commitments and follow-through',
    reflection: 'At work, look at which responsibilities you can carry consistently and whether the effort is shared fairly. In relationships, you may pay more attention to who follows through on ordinary promises.',
    lookBack: 'Think of something that depended on you showing up regularly. What made it sustainable, and where did you need more help?',
  },
  Mercury: {
    chapter: 'This chapter emphasises communication, skills, and how you adapt when new information changes the picture.',
    theme: 'Clearer conversations and practical skills',
    reflection: 'Writing, study, or hands-on practice may give shape to an idea you have kept in your head. This can also be a good time to put shared plans and expectations into words.',
    lookBack: 'Was there a skill you practised or a conversation that clarified a shared plan? Consider what became easier once you could explain it clearly.',
  },
};

const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function monthRange({ start, end }: DashaPhase) {
  const first = monthFormat.format(start);
  const last = monthFormat.format(end);
  return first === last ? first : `${first} – ${last}`;
}

export default function LifeDashaTimeline({ birthInstant, now }: { birthInstant: Date; now: Date }) {
  const chapters = useMemo(() => {
    const horizon = new Date(now);
    horizon.setUTCFullYear(horizon.getUTCFullYear() + 40);
    return buildVimshottariTimeline(birthInstant, horizon);
  }, [birthInstant, now]);

  const phases = chapters.flatMap((chapter) => chapter.phases.map((phase) => ({ chapter, phase })));
  const timestamp = now.getTime();
  const currentIndex = phases.findIndex(({ phase }) => phase.start.getTime() <= timestamp && phase.end.getTime() > timestamp);
  const current = phases[currentIndex];
  if (!current) {
    return <p className="life-report-card">There is no current phase for the entered birth time.</p>;
  }

  const previous = phases[currentIndex - 1];
  const next = phases[currentIndex + 1];
  const nearby = [
    { label: 'Previous phase', period: previous },
    { label: 'Next phase', period: next },
  ];
  const nextChapter = chapters.find(({ start }) => start.getTime() > timestamp);
  const visibleChapters = chapters.filter((chapter) => chapter.start.getTime() <= timestamp || chapter === nextChapter);

  return (
    <div className="life-dasha">
      <article className="life-report-card life-dasha-current">
        <span className="life-report-meta">Current phase · {monthRange(current.phase)}</span>
        <h3>{current.chapter.ruler}–{current.phase.ruler}</h3>
        <p className="life-dasha-theme">{periodNotes[current.phase.ruler].theme}</p>
        <dl className="life-dasha-context">
          <div>
            <dt>Your {current.chapter.ruler} chapter</dt>
            <dd>{periodNotes[current.chapter.ruler].chapter}</dd>
          </div>
          <div>
            <dt>Your {current.phase.ruler} phase</dt>
            <dd>{periodNotes[current.phase.ruler].reflection}</dd>
          </div>
        </dl>
      </article>

      <div className="life-dasha-nearby">
        {nearby.map(({ label, period }) => period && (
          <article className="life-report-card" key={label}>
            <span className="life-report-meta">{label} · {monthRange(period.phase)}</span>
            <h3>{period.chapter.ruler}–{period.phase.ruler}</h3>
            <p>{period === previous ? periodNotes[period.phase.ruler].lookBack : periodNotes[period.phase.ruler].reflection}</p>
          </article>
        ))}
      </div>

      <div className="life-dasha-history">
        <h3>Major periods from birth</h3>
        <ol className="life-dasha-chapters">
          {visibleChapters.map((chapter) => (
            <li key={chapter.start.toISOString()} data-current={chapter === current.chapter}>
              <details>
                <summary>
                  <strong>{chapter.ruler}</strong>
                  <span>{monthRange(chapter)}</span>
                  {chapter === current.chapter && <span className="life-dasha-badge">Current</span>}
                  {chapter === nextChapter && <span className="life-dasha-badge">Upcoming</span>}
                </summary>
                <p>{periodNotes[chapter.ruler].chapter}</p>
                <ul aria-label={`${chapter.ruler} sub-periods`}>
                  {chapter.phases.map((phase) => (
                    <li key={phase.start.toISOString()} aria-current={phase === current.phase ? 'true' : undefined}>
                      <strong>{phase.ruler}</strong><span>{monthRange(phase)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </div>

      <details className="life-dasha-method">
        <summary>How the dates are calculated</summary>
        <p>Vimshottari Dasha uses the Moon’s progress through your birth star in the Lahiri sidereal zodiac. We estimate the first period’s balance from that angle and use 365.2425 days per year. The dates are shown by month in UTC. The longer chapter is the Mahadasha, and its shorter phase is the Antardasha.</p>
        <p><a href="https://indian-vedic-astrology.com/classic/Brihat_Parashara_Hora_Sastra_Vedic_Astrology.pdf#page=98" target="_blank" rel="noopener noreferrer">Traditional Vimshottari method</a></p>
      </details>
    </div>
  );
}
