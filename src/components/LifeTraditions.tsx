import { getLifeTraditions } from '@/lib/lifeTraditions';
import './life-traditions.css';

const calendarSources = [
  ['Chinese calendar and year animals', 'https://www.hko.gov.hk/en/gts/time/12animals.htm'],
  ['Nine Star Ki year table', 'https://www.togajinja.or.jp/wp/wp-content/uploads/2024/12/R8%E5%85%AB%E6%96%B9%E9%9B%A3%E9%99%A4%E7%A4%BE%E9%A0%AD%E7%94%A8%E3%81%A1%E3%82%89%E3%81%97.pdf'],
  ['Risshun and the solar terms', 'https://eco.mtk.nao.ac.jp/koyomi/wiki/B5A8C0E12FC6F3BDBDBBCDC0E1B5A4A4C8A4CFA1A9.html'],
  ['Maya calendar conversion', 'https://maya.nmai.si.edu/calendar/calendar-system'],
  ['Burmese weekday tradition', 'https://www.shwedagonpagoda.org.mm/en/project/planetary-posts-around-shwedagon-pagoda/'],
] as const;

export default function LifeTraditions(input: Parameters<typeof getLifeTraditions>[0]) {
  const { cards, yearlyCycles } = getLifeTraditions(input);

  return (
    <section className="life-report-section life-traditions" id="life-traditions" aria-labelledby="life-traditions-title">
      <header>
        <h2 className="life-report-title" id="life-traditions-title">Seven traditions</h2>
        <p>Compare the signs, cycles, and symbols that different traditions associate with your birthday.</p>
      </header>

      <div className="life-traditions-grid">
        {cards.map(({ title, caption, details }) => (
          <article className="life-traditions-card" key={title}>
            <h3>{title}</h3>
            <p>{caption}</p>
            <dl>
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="life-traditions-cycles">
        <h3 id="life-traditions-cycles-title">Six years of calendar cycles</h3>
        <p id="life-traditions-cycles-note">The Chinese animal year starts at Lunar New Year, and the Japanese star year starts at Risshun.</p>
        <table aria-labelledby="life-traditions-cycles-title" aria-describedby="life-traditions-cycles-note">
          <thead>
            <tr><th scope="col">Year</th><th scope="col">Chinese animal</th><th scope="col">Japanese star</th><th scope="col">Personal number</th></tr>
          </thead>
          <tbody>
            {yearlyCycles.map(({ year, chinese, japanese, personal }) => (
              <tr key={year}><th scope="row">{year}</th><td>{chinese}</td><td>{japanese}</td><td>{personal}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <details className="life-traditions-sources">
        <summary>Calendar methods and sources</summary>
        <ul>
          {calendarSources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}
        </ul>
      </details>
    </section>
  );
}
