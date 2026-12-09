import { describe, expect, it } from 'vitest';
import { parseNumberInput } from './numbers';
import { computeScore } from './scoring';
import { currentStreak, emptyProgress, importProgress, exportProgress, recordCompletion } from './progress';
import { guardLoops } from './sandbox';

describe('parseNumberInput', () => {
  it.each([
    ['30000', 30000], ['30,000', 30000], ['30k', 30000], ['2.5M', 2.5e6], ['2.5e9', 2.5e9],
    ['$1,628.89', 1628.89], ['9%', 9], ['3 bn', 3e9], ['-4', -4],
  ])('%s → %d', (input, want) => expect(parseNumberInput(input)).toBeCloseTo(want));
  it('rejects junk', () => {
    expect(parseNumberInput('')).toBeNaN();
    expect(parseNumberInput('lots')).toBeNaN();
  });
});

describe('computeScore', () => {
  it('rewards full marks with no hints', () => expect(computeScore(1, 0)).toBe(100));
  it('takes points off for hints and retries', () => expect(computeScore(1, 2, 1)).toBe(65));
  it('never goes below 0', () => expect(computeScore(0.2, 3, 10)).toBe(0));
});

describe('progress', () => {
  const data = { seconds: 60, hintsUsed: 0, plan: 'p', reflection: 'r' };
  it('keeps the best score and counts attempts', () => {
    let p = recordCompletion(emptyProgress(), 't', { ...data, score: 80 });
    p = recordCompletion(p, 't', { ...data, score: 50 });
    expect(p.completions.t.bestScore).toBe(80);
    expect(p.completions.t.lastScore).toBe(50);
    expect(p.completions.t.attempts).toBe(2);
  });
  it('counts a streak of consecutive days', () => {
    let p = emptyProgress();
    for (const d of [5, 6, 7, 9, 10]) p = recordCompletion(p, 't' + d, { ...data, score: 1 }, new Date(2026, 11, d, 12));
    expect(currentStreak(p, new Date(2026, 11, 10, 20))).toBe(2);
    expect(currentStreak(p, new Date(2026, 11, 11, 8))).toBe(2); // yesterday still counts
    expect(currentStreak(p, new Date(2026, 11, 12, 8))).toBe(0);
  });
  it('round-trips export and import, and rejects bad files', () => {
    const p = recordCompletion(emptyProgress(), 'x', { ...data, score: 70 });
    expect(importProgress(exportProgress(p))).toEqual(p);
    expect(() => importProgress('{"hello":1}')).toThrow();
  });
});

describe('guardLoops', () => {
  it('guards braced loops', () => {
    expect(guardLoops('for (let i=0;i<3;i++) { x(); }')).toContain('{ __bbGuard();');
    expect(guardLoops('while (a(b)) {}')).toContain('{ __bbGuard();');
    expect(guardLoops('do { x() } while (y)')).toBe('do { __bbGuard(); x() } while (y)');
  });
  it('ignores strings, comments and identifiers', () => {
    const src = 'const s = "for (;;) {"; // while (1) {\nconst forward = 1; /* do { */';
    expect(guardLoops(src)).toBe(src);
  });
});
