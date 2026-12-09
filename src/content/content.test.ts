// @vitest-environment node
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { buildTestDoc, type TestResult } from '../lib/sandbox';
import { ALL_TASKS, type CodeFiles, type CodeTask } from './index';

function runInJsdom(files: CodeFiles, task: CodeTask): Promise<TestResult[]> {
  return new Promise((resolve, reject) => {
    const dom = new JSDOM(buildTestDoc(files, task.tests, 'r1'), { runScripts: 'dangerously', pretendToBeVisual: true });
    const timer = setTimeout(() => reject(new Error('no results')), 30000);
    dom.window.addEventListener('message', (e: MessageEvent) => {
      if (e.data?.__bb && e.data.type === 'results') {
        clearTimeout(timer);
        dom.window.close();
        resolve(e.data.results);
      }
    });
  });
}

const codeTasks = ALL_TASKS.filter((t): t is CodeTask => t.kind === 'code');

describe('content', () => {
  it('has unique ids and 3 hints each', () => {
    const ids = ALL_TASKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of ALL_TASKS) expect(t.hints).toHaveLength(3);
  });

  it('quiz choice answers point at real options', () => {
    for (const t of ALL_TASKS) {
      if (t.kind !== 'quiz') continue;
      for (const q of t.questions) {
        if (q.type === 'choice') for (const c of q.correct) expect(c).toBeLessThan(q.options.length);
        else expect(q.min).toBeLessThanOrEqual(q.max);
      }
    }
  });

  it('design references cover every field', () => {
    for (const t of ALL_TASKS) {
      if (t.kind !== 'design') continue;
      for (const f of t.fields) expect(t.reference[f.id], `${t.id}.${f.id}`).toBeTruthy();
    }
  });

  for (const task of codeTasks) {
    const solution: CodeFiles = {
      html: task.solution.html || task.starter.html,
      css: task.solution.css || task.starter.css,
      js: task.solution.js,
    };
    it(`${task.id}: the reference solution passes every test`, async () => {
      const results = await runInJsdom(solution, task);
      expect(results.filter((r) => !r.pass)).toEqual([]);
      expect(results).toHaveLength(task.tests.length);
    }, 40000);
    it(`${task.id}: the starter code fails at least one test`, async () => {
      const results = await runInJsdom(task.starter, task);
      expect(results.some((r) => !r.pass)).toBe(true);
    }, 40000);
  }
});

describe('sandbox', () => {
  it('lets user code use names like $ and type without clashing with test helpers', async () => {
    const task = codeTasks.find((t) => t.id === 'tip-calculator')!;
    const js = `const $ = (id) => document.getElementById(id); const type = 1; const click = 2; const wait = 3;\n` +
      task.solution.js.replace(/const (bill|tip|people|tipOut|totalOut) = document.getElementById\(/g, 'const $1 = $(');
    const results = await runInJsdom({ ...task.starter, js }, task);
    expect(results.filter((r) => !r.pass)).toEqual([]);
  }, 40000);
});
