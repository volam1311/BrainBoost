import { describe, expect, it } from 'vitest';
import { parseNumberInput } from './numbers';
import { computeScore } from './scoring';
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
