import { zodiacSigns } from '@/lib/horoscope';
import { useSkyPhase } from '@/hooks/useSkyTheme';

const C = 220; // center

const polar = (radius: number, angleDeg: number) => {
  const a = (angleDeg - 90) * (Math.PI / 180);
  return { x: C + radius * Math.cos(a), y: C + radius * Math.sin(a) };
};

// Decorative constellations placed on the wheel (points in svg coords).
const constellations: number[][][] = [
  [[120, 120], [150, 100], [178, 118], [205, 96]],
  [[300, 150], [322, 132], [318, 162], [342, 158], [350, 182]],
  [[110, 300], [136, 286], [158, 306], [184, 292], [196, 318]],
  [[300, 320], [326, 332], [350, 318]],
];

// Small "planet" dots that drift on the orbit.
const planets = [
  { r: 150, angle: 35, color: '#34D399', size: 4 },
  { r: 120, angle: 160, color: '#F9A8D4', size: 5 },
  { r: 185, angle: 250, color: '#FB923C', size: 4 },
  { r: 95, angle: 310, color: '#E8C766', size: 3.5 },
];

const ZodiacWheel = () => {
  const ticks = Array.from({ length: 60 });
  const phase = useSkyPhase();
  const isNight = phase === 'night';

  return (
    <div className="relative mx-auto w-full max-w-[460px] aspect-square">
      {/* soft glow behind the wheel — warm by day, cool by night */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl transition-colors duration-1000 ${
          isNight ? 'bg-[#9FB3D8]/10' : 'bg-cosmic-amber/10'
        }`}
        aria-hidden="true"
      />

      <svg viewBox="0 0 440 440" className="relative w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF1C2" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#F5B544" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F5B544" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunCore" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#FFF6DA" />
            <stop offset="55%" stopColor="#F6B84B" />
            <stop offset="100%" stopColor="#D98A1F" />
          </radialGradient>
          <radialGradient id="starDot" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBE6A6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FBE6A6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D6E2FF" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#9FB3D8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#9FB3D8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonCore" cx="42%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#FBFCFF" />
            <stop offset="60%" stopColor="#DCE3F2" />
            <stop offset="100%" stopColor="#AEB9D6" />
          </radialGradient>
        </defs>

        {/* Outer dashed rings + tick marks (slow) */}
        <g className="orbit" style={{ animationDuration: '140s' }}>
          <circle cx={C} cy={C} r={210} fill="none" stroke="#D4AF37" strokeOpacity="0.18" strokeWidth="0.7" strokeDasharray="2 6" />
          <circle cx={C} cy={C} r={196} fill="none" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="0.7" />
          {ticks.map((_, i) => {
            const a = i * 6;
            const inner = polar(202, a);
            const outer = polar(i % 5 === 0 ? 212 : 208, a);
            return (
              <line
                key={i}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="#D4AF37"
                strokeOpacity={i % 5 === 0 ? 0.5 : 0.25}
                strokeWidth={i % 5 === 0 ? 1 : 0.6}
              />
            );
          })}
        </g>

        {/* Zodiac glyph ring (rotates; glyphs counter-rotate to stay upright) */}
        <g className="orbit" style={{ animationDuration: '110s' }}>
          <circle cx={C} cy={C} r={178} fill="none" stroke="#D4AF37" strokeOpacity="0.15" strokeWidth="0.7" />
          {zodiacSigns.map((sign, i) => {
            const p = polar(178, i * 30);
            return (
              <g key={sign.name} transform={`translate(${p.x}, ${p.y})`}>
                <g className="orbit-reverse" style={{ animationDuration: '110s' }}>
                  <circle r="13" fill="#0F1430" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="0.8" />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="15"
                    fill="#E8C766"
                  >
                    {sign.symbol}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* Middle rings + constellations (reverse) */}
        <g className="orbit-reverse" style={{ animationDuration: '90s' }}>
          <circle cx={C} cy={C} r={150} fill="none" stroke="#8B7BD8" strokeOpacity="0.12" strokeWidth="0.7" />
          <circle cx={C} cy={C} r={120} fill="none" stroke="#D4AF37" strokeOpacity="0.12" strokeWidth="0.7" />
          {constellations.map((pts, ci) => (
            <g key={ci}>
              <polyline
                points={pts.map((p) => p.join(',')).join(' ')}
                fill="none"
                stroke="#D4AF37"
                strokeOpacity="0.4"
                strokeWidth="0.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {pts.map((p, pi) => (
                <g key={pi}>
                  <circle cx={p[0]} cy={p[1]} r="5" fill="url(#starDot)" />
                  <circle cx={p[0]} cy={p[1]} r="1.6" fill="#FFF6DA" />
                </g>
              ))}
            </g>
          ))}
        </g>

        {/* Planet dots (slow) */}
        <g className="orbit" style={{ animationDuration: '70s' }}>
          {planets.map((pl, i) => {
            const p = polar(pl.r, pl.angle);
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={pl.size + 4} fill={pl.color} opacity="0.18" />
                <circle cx={p.x} cy={p.y} r={pl.size} fill={pl.color} />
              </g>
            );
          })}
        </g>

        {/* Central body — sun by day, moon by night */}
        {isNight ? (
          <g>
            <circle cx={C} cy={C} r={92} fill="url(#moonGlow)" className="animate-pulse" style={{ animationDuration: '5s' }} />
            <circle cx={C} cy={C} r={40} fill="url(#moonCore)" />
            <circle cx={C} cy={C} r={40} fill="none" stroke="#FBFCFF" strokeOpacity="0.5" strokeWidth="1" />
            {/* craters */}
            <circle cx={C - 13} cy={C - 9} r={6} fill="#B9C3DD" opacity="0.5" />
            <circle cx={C + 11} cy={C + 7} r={4.5} fill="#B9C3DD" opacity="0.45" />
            <circle cx={C + 5} cy={C - 15} r={3} fill="#B9C3DD" opacity="0.4" />
            <circle cx={C - 6} cy={C + 14} r={3.5} fill="#B9C3DD" opacity="0.4" />
          </g>
        ) : (
          <g>
            <circle cx={C} cy={C} r={92} fill="url(#sunGlow)" className="animate-pulse" style={{ animationDuration: '4s' }} />
            <circle cx={C} cy={C} r={40} fill="url(#sunCore)" />
            <circle cx={C} cy={C} r={40} fill="none" stroke="#FFF6DA" strokeOpacity="0.5" strokeWidth="1" />
          </g>
        )}
      </svg>
    </div>
  );
};

export default ZodiacWheel;
