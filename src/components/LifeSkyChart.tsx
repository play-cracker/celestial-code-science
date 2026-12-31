import { useEffect, useMemo, useRef, useState } from 'react';
import { Body, Ecliptic, EclipticGeoMoon, GeoVector, SunPosition } from 'astronomy-engine';
import { zodiacSigns } from '@/lib/horoscope';
import { meanLunarNode } from '@/lib/birthTime';
import { lahiriAyanamsa } from '@/lib/kundali';
import './life-sky-chart.css';

interface LifeSkyChartProps {
  date: Date;
  mode?: 'current' | 'birth';
  civilDate?: Date;
  zodiac?: 'tropical' | 'sidereal';
  showLegend?: boolean;
  showCenter?: boolean;
  variant?: 'standard' | 'home';
}

const size = 480;
const center = size / 2;
const fullTurn = Math.PI * 2;
const colors = {
  ink: '#342247',
  muted: '#695c74',
  violet: '#6c4b88',
  amber: '#936032',
  faint: '#dcd2d8',
  line: '#b9abba',
  paper: '#f2ede7',
};

const dialStyles = {
  standard: {
    ring: colors.line,
    fineRing: colors.faint,
    highlight: '#d9c9e0a0',
    glow: '#e4d7e648',
    compass: colors.violet,
    innerRings: [135, 108],
    showGuideStars: true,
  },
  home: {
    ring: '#ac95ad',
    fineRing: '#d8cad8',
    highlight: '#ddcce9b3',
    glow: '#e8d8ef7d',
    compass: colors.amber,
    innerRings: [127],
    showGuideStars: false,
  },
};

type DialStyle = typeof dialStyles.standard;

const bodies = [
  { name: 'Sun', body: Body.Sun, radius: 120, color: colors.amber },
  { name: 'Moon', body: Body.Moon, radius: 142, color: colors.violet },
  { name: 'Mercury', body: Body.Mercury, radius: 87, color: colors.muted },
  { name: 'Venus', body: Body.Venus, radius: 131, color: colors.violet },
  { name: 'Mars', body: Body.Mars, radius: 109, color: colors.amber },
  { name: 'Jupiter', body: Body.Jupiter, radius: 153, color: colors.ink },
  { name: 'Saturn', body: Body.Saturn, radius: 98, color: colors.ink },
] as const;
type BodyName = (typeof bodies)[number]['name'] | 'North Node' | 'South Node';
type Placement = { name: BodyName; color: string; radius: number; longitude: number };
type Bounds = { left: number; right: number; top: number; bottom: number };

export function getSkyPlacements(date: Date, includeNodes = false, zodiac: 'tropical' | 'sidereal' = 'tropical'): Placement[] {
  const offset = zodiac === 'sidereal' ? lahiriAyanamsa(date) : 0;
  const placements: Placement[] = bodies.map((body) => {
    let longitude: number;
    switch (body.body) {
      case Body.Sun:
        longitude = SunPosition(date).elon;
        break;
      case Body.Moon:
        longitude = EclipticGeoMoon(date).lon;
        break;
      default:
        longitude = Ecliptic(GeoVector(body.body, date, true)).elon;
    }
    return { ...body, longitude: normalize(longitude - offset) };
  });

  if (includeNodes) {
    const node = normalize(meanLunarNode(date) - offset);
    placements.push(
      { name: 'North Node', color: colors.violet, radius: 133, longitude: node },
      { name: 'South Node', color: colors.muted, radius: 133, longitude: normalize(node + 180) },
    );
  }
  return placements;
}

const normalize = (degrees: number) => ((degrees % 360) + 360) % 360;
const angle = (longitude: number) => (longitude - 90) * Math.PI / 180;
const point = (radius: number, longitude: number): [number, number] => [
  center + radius * Math.cos(angle(longitude)),
  center + radius * Math.sin(angle(longitude)),
];

function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number, fill?: string, stroke?: string) {
  context.beginPath();
  context.arc(x, y, radius, 0, fullTurn);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function line(context: CanvasRenderingContext2D, from: [number, number], to: [number, number], color: string) {
  context.beginPath();
  context.moveTo(...from);
  context.lineTo(...to);
  context.strokeStyle = color;
  context.stroke();
}

function drawReticle(context: CanvasRenderingContext2D, longitude: number) {
  const [x, y] = point(215, longitude);
  context.save();
  context.translate(x, y);
  context.rotate(angle(longitude) + Math.PI / 4);
  context.fillStyle = colors.violet;
  context.fillRect(-2.6, -2.6, 5.2, 5.2);
  context.restore();
}

function drawDial(context: CanvasRenderingContext2D, highlightedSign: number, style: DialStyle) {
  context.clearRect(0, 0, size, size);
  const glow = context.createRadialGradient(center, center, 60, center, center, 225);
  glow.addColorStop(0, '#efe7ed00');
  glow.addColorStop(0.72, style.glow);
  glow.addColorStop(1, '#f2ede700');
  circle(context, center, center, 225);
  context.fillStyle = glow;
  context.fill();

  const sectorStart = angle(highlightedSign * 30 + 1);
  const sectorEnd = angle(highlightedSign * 30 + 29);
  context.beginPath();
  context.arc(center, center, 199, sectorStart, sectorEnd);
  context.arc(center, center, 165, sectorEnd, sectorStart, true);
  context.closePath();
  context.fillStyle = style.highlight;
  context.fill();

  context.lineWidth = 1;
  circle(context, center, center, 215, undefined, style.fineRing);
  circle(context, center, center, 200, undefined, style.ring);
  circle(context, center, center, 164, undefined, style.ring);
  style.innerRings.forEach((radius) => circle(context, center, center, radius, undefined, style.fineRing));
  context.setLineDash([1, 4]);
  circle(context, center, center, 78, undefined, style.ring);
  context.setLineDash([]);

  for (let longitude = 0; longitude < 360; longitude += 5) {
    const outerRadius = longitude % 30 === 0 ? 200 : longitude % 10 === 0 ? 158 : 160;
    const innerRadius = longitude % 30 === 0 ? 164 : 153;
    line(context, point(innerRadius, longitude), point(outerRadius, longitude), style.ring);
  }

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  zodiacSigns.forEach((sign, index) => {
    context.font = `${index === highlightedSign ? '600' : '400'} 22px Georgia, 'Segoe UI Symbol', serif`;
    context.fillStyle = index === highlightedSign ? colors.violet : colors.muted;
    context.fillText(`${sign.symbol}\uFE0E`, ...point(181, index * 30 + 15));
  });

  [0, 90, 180, 270].forEach((longitude) => {
    line(context, point(205, longitude), point(225, longitude), style.ring);
    circle(context, ...point(225, longitude), 1.5, style.compass);
  });
  if (!style.showGuideStars) return;

  const guideStars = [[125, 163], [152, 182], [168, 169], [325, 293], [352, 319], [332, 345]] as const;
  context.beginPath();
  context.moveTo(...guideStars[0]);
  context.lineTo(...guideStars[1]);
  context.lineTo(...guideStars[2]);
  context.moveTo(...guideStars[3]);
  context.lineTo(...guideStars[4]);
  context.lineTo(...guideStars[5]);
  context.strokeStyle = '#d9cbd9';
  context.stroke();
  guideStars.forEach(([x, y]) => circle(context, x, y, 1.5, colors.line));
}

function drawPlacements(context: CanvasRenderingContext2D, placements: Placement[], selected: BodyName | null) {
  // Stagger markers radially so bodies at the same longitude stay visible.
  // These radii are for readability and don't represent physical distances.
  placements.forEach(({ radius, longitude, color }) => {
    line(context, point(radius + 7, longitude), point(162, longitude), color + '65');
  });
  placements.forEach((placement) => {
    const [x, y] = point(placement.radius, placement.longitude);
    const isSelected = selected === placement.name;
    const radius = placement.name === 'Sun' ? 6 : 4.2;
    if (isSelected || placement.name === 'Sun') {
      circle(context, x, y, radius + 5, placement.color + '18', placement.color + '55');
    }
    if (placement.name === 'Moon') {
      context.lineWidth = 1.7;
      circle(context, x, y, radius + 0.7, colors.paper, placement.color);
      context.lineWidth = 1;
    } else {
      circle(context, x, y, radius, placement.color);
    }
  });
}

const labelDirections = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const labelGaps = [8, 14, 22, 34];

function overlaps(a: Bounds, b: Bounds) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function insideDial(bounds: Bounds) {
  const x = Math.max(Math.abs(bounds.left - center), Math.abs(bounds.right - center));
  const y = Math.max(Math.abs(bounds.top - center), Math.abs(bounds.bottom - center));
  return Math.hypot(x, y) < 164;
}

function drawPlacementLabels(
  context: CanvasRenderingContext2D,
  placements: Placement[],
  selected: BodyName | null,
  canvasWidth: number,
) {
  const markers = placements.map(({ name, radius, longitude, color }) => ({
    name, color, position: point(radius, longitude),
  }));
  // Reserve room for the date or selected placement in the middle and for each dot.
  const occupied: Bounds[] = [
    { left: center - 67, right: center + 67, top: center - 45, bottom: center + 45 },
    ...markers.map(({ position: [x, y] }) => ({ left: x - 8, right: x + 8, top: y - 8, bottom: y + 8 })),
  ];
  const fontSize = Math.max(13, 11 * size / canvasWidth);

  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';

  markers.forEach(({ name, color, position: [x, y] }) => {
    context.font = `${name === selected ? 700 : 550} ${fontSize}px Inter, system-ui, sans-serif`;
    const halfWidth = context.measureText(name).width / 2 + 3;
    const halfHeight = fontSize / 2 + 2;
    const candidates = labelGaps.flatMap((gap) => labelDirections.map(([dx, dy]) => {
      const labelX = x + dx * (halfWidth + gap);
      const labelY = y + dy * (halfHeight + gap);
      return { left: labelX - halfWidth, right: labelX + halfWidth, top: labelY - halfHeight, bottom: labelY + halfHeight };
    }));
    const clear = candidates.filter((bounds) => !occupied.some((area) => overlaps(bounds, area)));
    const inFrame = clear.filter(({ left, right, top, bottom }) => left > 10 && right < size - 10 && top > 10 && bottom < size - 10);
    const bounds = inFrame.find(insideDial) ?? inFrame[0] ?? candidates[0];
    occupied.push(bounds);

    const labelX = (bounds.left + bounds.right) / 2;
    const labelY = (bounds.top + bounds.bottom) / 2;
    const edgeX = Math.max(bounds.left, Math.min(x, bounds.right));
    const edgeY = Math.max(bounds.top, Math.min(y, bounds.bottom));
    const distance = Math.hypot(edgeX - x, edgeY - y);

    if (distance > 12) {
      const start: [number, number] = [x + (edgeX - x) * 6 / distance, y + (edgeY - y) * 6 / distance];
      context.lineWidth = 1;
      line(context, start, [edgeX, edgeY], color + '85');
    }

    context.lineWidth = 3;
    context.strokeStyle = '#f8f4ed';
    context.strokeText(name, labelX, labelY);
    context.fillStyle = name === selected ? colors.violet : colors.ink;
    context.fillText(name, labelX, labelY);
  });

  context.restore();
}

function drawChart(canvas: HTMLCanvasElement, placements: Placement[], selected: BodyName | null, reticle: number, style: DialStyle) {
  const width = canvas.getBoundingClientRect().width;
  if (!width) return;

  const resolution = Math.round(width * Math.min(window.devicePixelRatio || 1, 2));
  if (canvas.width !== resolution || canvas.height !== resolution) {
    canvas.width = resolution;
    canvas.height = resolution;
  }
  const context = canvas.getContext('2d');
  if (!context) return;

  const scale = resolution / size;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const active = placements.find((placement) => placement.name === selected) ?? placements[0];
  drawDial(context, Math.floor(normalize(active.longitude) / 30), style);
  drawPlacements(context, placements, selected);
  drawPlacementLabels(context, placements, selected, width);
  drawReticle(context, reticle);
}

function describePlacement(placement: Placement) {
  const longitude = normalize(placement.longitude);
  const sign = zodiacSigns[Math.floor(longitude / 30)].name;
  return `${Math.floor(longitude % 30)}° ${sign}`;
}

export default function LifeSkyChart({
  date, mode = 'current', civilDate, zodiac = 'tropical', showLegend = true, showCenter = true, variant = 'standard',
}: LifeSkyChartProps) {
  const [selected, setSelected] = useState<BodyName | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const displayed = useRef<Placement[]>([]);
  const reticle = useRef<number | null>(null);
  const timestamp = date.getTime();
  const placements = useMemo(() => getSkyPlacements(new Date(timestamp), mode === 'birth', zodiac), [timestamp, mode, zodiac]);
  const selectedPlacement = placements.find((placement) => placement.name === selected);
  const timeZone = mode === 'birth' ? 'UTC' : undefined;
  const dateToDisplay = civilDate ?? date;
  const monthDay = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone }).format(dateToDisplay);
  const year = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone }).format(dateToDisplay);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const previous = placements.map((placement, index) => displayed.current.find((point) => point.name === placement.name)?.longitude
      ?? placement.longitude - 24 - index * 4);
    const style = dialStyles[variant];
    const reticleTarget = (variant === 'home' ? selectedPlacement : undefined)?.longitude ?? placements[0].longitude;
    const initialReticle = reticle.current ?? reticleTarget - 90;
    const reticleDelta = normalize(reticleTarget - initialReticle + 180) - 180;
    const start = performance.now();
    let frame = 0;

    function paint(current = performance.now()) {
      const progress = motion.matches ? 1 : Math.min((current - start) / 980, 1);
      const eased = 1 - (1 - progress) ** 3;
      displayed.current = progress === 1 ? placements : placements.map((placement, index) => {
        const origin = previous[index];
        const delta = normalize(placement.longitude - origin + 180) - 180;
        return { ...placement, longitude: origin + delta * eased };
      });
      reticle.current = initialReticle + reticleDelta * eased;
      drawChart(canvas, displayed.current, selected, reticle.current, style);
      if (progress < 1) frame = requestAnimationFrame(paint);
    }

    const redraw = () => drawChart(canvas, displayed.current, selected, reticle.current ?? reticleTarget, style);
    const updateMotion = () => {
      cancelAnimationFrame(frame);
      paint();
    };
    paint();
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    motion.addEventListener('change', updateMotion);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', updateMotion);
    };
  }, [placements, selected, selectedPlacement, variant]);

  return (
    <div className="life-sky-chart">
      <div className="life-sky-chart__dial">
        <canvas
          ref={canvasRef}
          className="life-sky-chart__canvas"
          role="img"
          aria-label={`${mode === 'birth' ? 'Birthday' : 'Current'} sky for ${monthDay}, ${year}. ${zodiac === 'sidereal' ? 'Lahiri sidereal' : 'Tropical'} zodiac. ${placements.map((placement) => `${placement.name} ${describePlacement(placement)}`).join(', ')}.`}
        />
        {showCenter && (
          <div className="life-sky-chart__center" aria-live="polite">
            <span className="life-sky-chart__center-mark" aria-hidden="true">✦</span>
            <strong>{selectedPlacement ? selectedPlacement.name : monthDay}</strong>
            <span className="life-sky-chart__center-detail">{selectedPlacement ? describePlacement(selectedPlacement) : year}</span>
          </div>
        )}
      </div>
      {showLegend && <div className="life-sky-chart__key" role="group" aria-label="Explore celestial positions">
        {placements.map((placement) => (
          <button
            key={placement.name}
            type="button"
            className={`life-sky-chart__body life-sky-chart__body--${placement.name.toLowerCase().replace(/ /g, '-')}`}
            aria-pressed={placement.name === selected}
            aria-label={`${placement.name}, ${describePlacement(placement)}`}
            onClick={() => setSelected((current) => current === placement.name ? null : placement.name)}
          >
            <span className="life-sky-chart__dot" aria-hidden="true" />
            {placement.name}
          </button>
        ))}
      </div>}
    </div>
  );
}
