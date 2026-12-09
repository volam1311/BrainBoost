/** Parse user-typed numbers like "30,000", "30k", "2.5M", "2.5e9", "$1,628.89" or "9%". Returns NaN if it can't. */
export function parseNumberInput(raw: string): number {
  const s = raw.trim().toLowerCase().replace(/[,\s$€£%_]/g, '');
  if (!s) return NaN;
  const m = /^(-?\d*\.?\d+(?:e[+-]?\d+)?)(k|m|b|bn)?$/.exec(s);
  if (!m) return NaN;
  const mult = { k: 1e3, m: 1e6, b: 1e9, bn: 1e9 }[m[2] as 'k' | 'm' | 'b' | 'bn'] ?? 1;
  return parseFloat(m[1]) * mult;
}
