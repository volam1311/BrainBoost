import type { ReactNode } from 'react';

/** What a workspace reports when the user finishes the work part of a task. */
export interface WorkResult {
  /** Share done right, 0 to 1. */
  correctness: number;
  failedAttempts: number;
  /** Shown in the reflection step: the user's work next to the model answer. */
  review: ReactNode;
}

export type OnComplete = (r: WorkResult) => void;
