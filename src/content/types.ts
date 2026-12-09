export type Track = 'build' | 'debug' | 'think' | 'design' | 'ml';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface BaseTask {
  id: string;
  track: Track;
  title: string;
  difficulty: Difficulty;
  /** Rough time estimate in minutes. */
  minutes: number;
  /** Short paragraphs that describe the job. */
  brief: string[];
  /** What the user must write before the workspace unlocks. */
  thinkPrompt: string;
  /** Hints in order: a nudge, a direction, then a near-solution. */
  hints: [string, string, string];
  /** A short lesson shown at the end. */
  takeaway: string;
}

export interface CodeFiles {
  html: string;
  css: string;
  js: string;
}

export interface CodeTest {
  name: string;
  /**
   * The body of an async function that runs inside the sandbox after the user's code.
   * Helpers: assert(cond, msg), $(sel), type(sel, value), click(sel), wait(ms), approx(a, b, eps).
   */
  code: string;
}

export interface CodeTask extends BaseTask {
  kind: 'code';
  /**
   * 'react': the JS tab holds JSX. It is compiled in the browser, and `React` / `ReactDOM` are available
   * (imports from 'react' and 'react-dom/client' also work). Render into #root.
   */
  framework?: 'react';
  /** Which editor tabs to show. The JS tab is always shown. */
  tabs: (keyof CodeFiles)[];
  starter: CodeFiles;
  solution: CodeFiles;
  tests: CodeTest[];
}

export type Question =
  | {
      type: 'choice';
      prompt: string;
      options: string[];
      /** Indexes of the correct options. More than one means select all that apply. */
      correct: number[];
      explain: string;
    }
  | {
      type: 'number';
      prompt: string;
      /** Accepted range, inclusive. */
      min: number;
      max: number;
      unit?: string;
      explain: string;
    };

export interface QuizTask extends BaseTask {
  kind: 'quiz';
  /** Material to analyse, such as an ad, an AI answer or a dataset. Plain text with line breaks. */
  material?: string;
  /** Optional simple bar chart shown with the material. */
  chart?: { title: string; bars: { label: string; value: number }[]; axisMin: number };
  questions: Question[];
}

export interface DesignField {
  id: string;
  label: string;
  placeholder: string;
  minChars: number;
}

export interface DesignTask extends BaseTask {
  kind: 'design';
  fields: DesignField[];
  rubric: string[];
  /** A reference answer for each field id. */
  reference: Record<string, string>;
}

export interface PythonTask extends BaseTask {
  kind: 'python';
  starter: string;
  solution: string;
  /**
   * Python code run after the user's code, sharing its names. Use assert statements.
   * Helper: approx(a, b, eps=1e-6).
   */
  tests: CodeTest[];
}

export type Task = CodeTask | QuizTask | DesignTask | PythonTask;

/** The language or tool a task practises, shown as a badge. */
export function techLabel(task: Task): string | null {
  if (task.kind === 'python') return 'Python';
  if (task.kind === 'code') return task.framework === 'react' ? 'React' : task.tabs.includes('html') ? 'HTML · CSS · JS' : 'JavaScript';
  return null;
}

export const TRACKS: Record<Track, { name: string; icon: string; blurb: string }> = {
  build: { name: 'Build an App', icon: '🛠️', blurb: 'Write small, real apps in HTML, CSS and JavaScript. Automatic tests check your work.' },
  debug: { name: 'Debug & Logic', icon: '🐞', blurb: 'Find bugs in broken code, trace what algorithms do, and estimate the hard-to-count.' },
  think: { name: 'Critical Thinking', icon: '🔍', blurb: 'Pick apart confident claims, misleading charts and tricky decisions.' },
  design: { name: 'System Design', icon: '📐', blurb: 'Plan an app before building it: users, data, screens and trade-offs.' },
  ml: { name: 'Machine Learning', icon: '🤖', blurb: 'Build ML algorithms from scratch in Python, then learn to question models and metrics.' },
};
