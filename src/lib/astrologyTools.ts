export const astrologyTools = ['horoscope', 'life-reading', 'tarot', 'kundli', 'kundli-matching', 'numerology'] as const;
export type AstrologyTool = (typeof astrologyTools)[number];

export function isAstrologyTool(value: string | null): value is AstrologyTool {
  return astrologyTools.some((tool) => tool === value);
}

export function astrologyToolPath(tool: AstrologyTool) {
  return `/astrology?tool=${tool}#astrology-workspace`;
}
