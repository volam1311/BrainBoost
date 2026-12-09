export const HINT_PENALTY = 15;
export const RETRY_PENALTY = 5;
export const MAX_RETRY_PENALTY = 20;

/**
 * Score from 0 to 100.
 * @param correctness the share of the task done right, from 0 to 1
 * @param hintsUsed how many hints were opened (0 to 3)
 * @param failedAttempts how many checks failed before success
 */
export function computeScore(correctness: number, hintsUsed: number, failedAttempts = 0): number {
  const base = Math.round(Math.max(0, Math.min(1, correctness)) * 100);
  const retry = Math.min(MAX_RETRY_PENALTY, failedAttempts * RETRY_PENALTY);
  return Math.max(0, base - hintsUsed * HINT_PENALTY - retry);
}

export function scoreLabel(score: number): string {
  if (score >= 90) return 'Sharp! 🧠';
  if (score >= 70) return 'Solid thinking';
  if (score >= 40) return 'Getting there';
  return 'Keep training';
}
