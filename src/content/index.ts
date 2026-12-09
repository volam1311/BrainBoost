import { buildTasks } from './build';
import { debugTasks } from './debug';
import { designTasks } from './design';
import { mlTasks } from './ml';
import { pythonTasks } from './python';
import { reactTasks } from './react';
import { thinkTasks } from './think';
import type { Task, Track } from './types';

const ORDER: Track[] = ['build', 'debug', 'think', 'design', 'ml'];
const DIFFICULTY = { Easy: 0, Medium: 1, Hard: 2 };

/** All tasks, grouped by track, then from easiest to hardest. */
export const ALL_TASKS: Task[] = [...buildTasks, ...reactTasks, ...pythonTasks, ...debugTasks, ...thinkTasks, ...designTasks, ...mlTasks]
  .map((t, i) => ({ t, i }))
  .sort((a, b) => ORDER.indexOf(a.t.track) - ORDER.indexOf(b.t.track) || DIFFICULTY[a.t.difficulty] - DIFFICULTY[b.t.difficulty] || a.i - b.i)
  .map(({ t }) => t);

export const getTask = (id: string): Task | undefined => ALL_TASKS.find((t) => t.id === id);

export const tasksByTrack = (track: Track): Task[] => ALL_TASKS.filter((t) => t.track === track);

export * from './types';
