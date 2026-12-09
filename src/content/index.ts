import { buildTasks } from './build';
import { debugTasks } from './debug';
import { designTasks } from './design';
import { thinkTasks } from './think';
import type { Task, Track } from './types';

export const ALL_TASKS: Task[] = [...buildTasks, ...debugTasks, ...thinkTasks, ...designTasks];

export const getTask = (id: string): Task | undefined => ALL_TASKS.find((t) => t.id === id);

export const tasksByTrack = (track: Track): Task[] => ALL_TASKS.filter((t) => t.track === track);

export * from './types';
