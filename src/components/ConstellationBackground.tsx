// Decorative SVG constellation line-art for the Mystic Luxe theme.
// Purely ornamental, fixed behind content, non-interactive.

const constellations = [
  // Each constellation is a set of [x, y] points (0-100 viewBox coords) joined in order.
  { points: [[8, 14], [14, 9], [19, 17], [26, 12], [31, 21]], cx: 18 },
  { points: [[78, 10], [84, 16], [90, 11], [88, 22], [95, 26]], cx: 88 },
  { points: [[12, 70], [18, 64], [24, 72], [30, 66], [33, 76], [40, 71]], cx: 24 },
  { points: [[66, 74], [72, 68], [79, 75], [85, 70], [90, 80]], cx: 78 },
  { points: [[44, 30], [52, 26], [58, 34], [64, 28]], cx: 54 },
];

const ConstellationBackground = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.5]"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8C766" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#E8C766" stopOpacity="0" />
          </radialGradient>
        </defs>

        {constellations.map((c, ci) => (
          <g key={ci}>
            <polyline
              points={c.points.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="#D4AF37"
              strokeWidth="0.12"
              strokeOpacity="0.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {c.points.map((p, pi) => (
              <g key={pi}>
                <circle cx={p[0]} cy={p[1]} r="1.1" fill="url(#starGlow)" />
                <circle cx={p[0]} cy={p[1]} r="0.32" fill="#F5F1E8">
                  <animate
                    attributeName="opacity"
                    values="0.4;1;0.4"
                    dur={`${3 + ((ci + pi) % 4)}s`}
                    repeatCount="indefinite"
                    begin={`${(ci + pi) * 0.4}s`}
                  />
                </circle>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default ConstellationBackground;
