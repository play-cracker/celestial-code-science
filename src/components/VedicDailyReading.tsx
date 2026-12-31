import { useId } from 'react';
import { getRasiHoroscope } from '@/lib/rasiHoroscope';

type Props = {
  rasi: string;
  now?: Date;
  headingLevel?: 2 | 3 | 4;
  estimatedRasi?: boolean;
};

export default function VedicDailyReading({ rasi, now, headingLevel = 3, estimatedRasi = false }: Props) {
  const id = useId();
  const forecast = getRasiHoroscope(rasi, now);
  const Heading = `h${headingLevel}` as const;

  return (
    <article className="vedic-daily-card" aria-labelledby={id}>
      <header>
        <p className="celestial-kicker">{forecast.rasi} ({forecast.sign}) · Moon Rasi</p>
        <Heading id={id}>Today’s Vedic reading</Heading>
        <time dateTime={forecast.dateISO}>{forecast.dateFormatted} · IST</time>
      </header>
      <p><strong>{forecast.title}.</strong> {forecast.reflection}</p>
      <p>{forecast.prompt}</p>
      <small>{forecast.basis}</small>
      {estimatedRasi && <small>Your Rasi uses the noon UTC birth preview. Enter your birth time to confirm it.</small>}
    </article>
  );
}
