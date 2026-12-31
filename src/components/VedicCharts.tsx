import { useId } from 'react';
import type { VedicChart } from '@/lib/kundali';
import './vedic-charts.css';

type VedicChartsProps = {
  chart: VedicChart;
  exactTime: boolean;
  headingLevel?: 2 | 3 | 4;
};

type Division = 'd1' | 'd9';

// South Indian style fixes Aries to the second square of the top row.
// The remaining signs follow in zodiac order around the perimeter.
// https://www.parasharasoftware.com/Muhurta/Download/SM%20English%20manual.pdf#page=12
const signs = [
  ['Pisces', 'Pis', 'pisces'],
  ['Aries', 'Ari', 'aries'],
  ['Taurus', 'Tau', 'taurus'],
  ['Gemini', 'Gem', 'gemini'],
  ['Cancer', 'Can', 'cancer'],
  ['Leo', 'Leo', 'leo'],
  ['Virgo', 'Vir', 'virgo'],
  ['Libra', 'Lib', 'libra'],
  ['Scorpio', 'Sco', 'scorpio'],
  ['Sagittarius', 'Sag', 'sagittarius'],
  ['Capricorn', 'Cap', 'capricorn'],
  ['Aquarius', 'Aqu', 'aquarius'],
] as const;

const planetCodes = new Map([
  ['Sun', 'Su'],
  ['Moon', 'Mo'],
  ['Mars', 'Ma'],
  ['Mercury', 'Me'],
  ['Jupiter', 'Ju'],
  ['Venus', 'Ve'],
  ['Saturn', 'Sa'],
  ['Rahu', 'Ra'],
  ['Ketu', 'Ke'],
]);

function ChartGrid({ chart, division, ascendant }: {
  chart: VedicChart;
  division: Division;
  ascendant?: string;
}) {
  const id = useId();
  const isNavamsa = division === 'd9';
  const number = isNavamsa ? 'D9' : 'D1';
  const title = isNavamsa ? 'Navamsa chart' : 'Rasi chart';

  return (
    <figure className="vedic-chart-card" aria-labelledby={id}>
      <figcaption className="vedic-chart-caption" id={id}>
        <span className="vedic-chart-division">{number}</span>
        <span>{title}</span>
      </figcaption>
      <div className="vedic-chart-grid" role="list" aria-label={`${title} signs in clockwise order`}>
        {signs.map(([sign, shortName, area]) => {
          const planets = chart.planets.filter((planet) => (isNavamsa ? planet.navamsaSign : planet.sign) === sign);
          const isAscendant = ascendant === sign;
          return (
            <div
              key={sign}
              role="listitem"
              className="vedic-chart-cell"
              data-ascendant={isAscendant || undefined}
              style={{ gridArea: area }}
            >
              <span className="vedic-chart-sign">
                <span className="vedic-chart-sign-full">{sign}</span>
                <span className="vedic-chart-sign-short" aria-hidden="true">{shortName}</span>
              </span>
              <div className="vedic-chart-placements">
                {isAscendant && (
                  <span>
                    <abbr title="Lagna (Ascendant)" className="vedic-chart-lagna" aria-hidden="true">Asc</abbr>
                    <span className="sr-only">Lagna (Ascendant)</span>
                  </span>
                )}
                {planets.map(({ name }) => (
                  <span key={name}>
                    <abbr title={name} className="vedic-chart-planet" aria-hidden="true">{planetCodes.get(name) ?? name}</abbr>
                    <span className="sr-only">{name}</span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        <div className="vedic-chart-centre" aria-hidden="true">
          <span className="vedic-chart-centre-symbol">✦</span>
          <span className="vedic-chart-centre-label">{isNavamsa ? 'Navamsa' : 'Rasi'}</span>
        </div>
      </div>
      {ascendant && <p className="vedic-chart-card-note">Asc · {ascendant} Lagna</p>}
    </figure>
  );
}

export default function VedicCharts({ chart, exactTime, headingLevel = 2 }: VedicChartsProps) {
  const id = useId();
  const Heading = headingLevel === 4 ? 'h4' : headingLevel === 3 ? 'h3' : 'h2';
  const ascendant = exactTime ? chart.ascendant : undefined;

  return (
    <section className="vedic-charts" aria-labelledby={id}>
      <div className="vedic-charts-header">
        <Heading id={id} className="vedic-charts-title">{exactTime ? 'Kundli charts' : 'Kundli chart'}</Heading>
        <p>South Indian layout · Lahiri sidereal zodiac</p>
      </div>
      <div className="vedic-chart-cards" data-paired={exactTime || undefined}>
        <ChartGrid chart={chart} division="d1" ascendant={ascendant} />
        {exactTime && <ChartGrid chart={chart} division="d9" ascendant={chart.ascendantNavamsa} />}
      </div>
      {!exactTime && (
        <p className="vedic-charts-note">
          The Rasi chart is a 12:00 UTC preview. Add your birth time and time zone for the Navamsa chart, and birthplace coordinates for Lagna and houses.
        </p>
      )}
      {exactTime && !ascendant && (
        <p className="vedic-charts-note">Add birthplace coordinates to show Lagna and houses.</p>
      )}
      <details className="vedic-chart-details">
        <summary>Planetary placements</summary>
        <div className="vedic-chart-table-wrap" tabIndex={0} role="region" aria-label="Planetary placements table">
          <table>
            <caption className="sr-only">Vedic planetary placements</caption>
            <thead>
              <tr>
                <th scope="col">Planet</th>
                <th scope="col">Rasi sign</th>
                <th scope="col">Degree</th>
                {ascendant && <th scope="col">House</th>}
                {exactTime && <th scope="col">Navamsa sign</th>}
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((planet) => (
                <tr key={planet.name}>
                  <th scope="row">
                    {planet.name}
                    {planet.retro && <><abbr title="Retrograde" aria-hidden="true"> R</abbr><span className="sr-only"> Retrograde</span></>}
                  </th>
                  <td>{planet.sign}</td>
                  <td>{planet.degree}</td>
                  {ascendant && <td>{planet.house}</td>}
                  {exactTime && <td>{planet.navamsaSign}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
