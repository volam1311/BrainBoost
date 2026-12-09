export interface Completion {
  bestScore: number;
  lastScore: number;
  completedAt: string;
  seconds: number;
  hintsUsed: number;
  plan: string;
  reflection: string;
  attempts: number;
}

export interface Progress {
  version: 1;
  completions: Record<string, Completion>;
  /** Days (YYYY-MM-DD, local time) on which a task was finished. */
  activeDays: string[];
}

const KEY = 'brainboost.progress.v1';

export const emptyProgress = (): Progress => ({ version: 1, completions: {}, activeDays: [] });

export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function isProgress(x: unknown): x is Progress {
  if (!x || typeof x !== 'object') return false;
  const p = x as Progress;
  return p.version === 1 && typeof p.completions === 'object' && Array.isArray(p.activeDays);
}

export function loadProgress(storage: Pick<Storage, 'getItem'> = localStorage): Progress {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return isProgress(parsed) ? parsed : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress, storage: Pick<Storage, 'setItem'> = localStorage): void {
  storage.setItem(KEY, JSON.stringify(p));
}

/** Record a finished task. Returns a new Progress object. */
export function recordCompletion(
  p: Progress,
  taskId: string,
  data: Omit<Completion, 'bestScore' | 'lastScore' | 'completedAt' | 'attempts'> & { score: number },
  now: Date = new Date(),
): Progress {
  const prev = p.completions[taskId];
  const { score, ...rest } = data;
  const completion: Completion = {
    ...rest,
    lastScore: score,
    bestScore: Math.max(score, prev?.bestScore ?? 0),
    completedAt: now.toISOString(),
    attempts: (prev?.attempts ?? 0) + 1,
  };
  const today = dayKey(now);
  return {
    ...p,
    completions: { ...p.completions, [taskId]: completion },
    activeDays: p.activeDays.includes(today) ? p.activeDays : [...p.activeDays, today].sort(),
  };
}

/** Consecutive active days ending today or yesterday. */
export function currentStreak(p: Progress, now: Date = new Date()): number {
  const days = new Set(p.activeDays);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function exportProgress(p: Progress): string {
  return JSON.stringify(p, null, 2);
}

export function importProgress(text: string): Progress {
  const parsed = JSON.parse(text);
  if (!isProgress(parsed)) throw new Error('This file is not BrainBoost progress.');
  return parsed;
}
