// @vitest-environment node
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { loadPyodide } from 'pyodide';
import { PY_HARNESS, type PyRunOutput } from '../lib/pyHarness';
import { compileReact, REACT_EXTRAS } from '../lib/react';
import { buildTestDoc, type TestResult } from '../lib/sandbox';
import { ALL_TASKS, type CodeFiles, type CodeTask, type PythonTask } from './index';

function runInJsdom(files: CodeFiles, task: CodeTask): Promise<TestResult[]> {
  return new Promise((resolve, reject) => {
    const react = task.framework === 'react';
    const doc = buildTestDoc(react ? compileReact(files) : files, task.tests, 'r1', react ? REACT_EXTRAS : undefined);
    const dom = new JSDOM(doc, { runScripts: 'dangerously', pretendToBeVisual: true });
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

// Python tasks run in real Python (Pyodide), using the same harness as the browser.
const pythonTasks = ALL_TASKS.filter((t): t is PythonTask => t.kind === 'python');

describe('python tasks', () => {
  let run: (code: string, tests: [string, string][]) => PyRunOutput;

  it('loads Python', async () => {
    const py = await loadPyodide();
    py.setStdout({ batched: () => {} });
    py.runPython(PY_HARNESS);
    const fn = py.globals.get('__bb_run');
    run = (code, tests) => JSON.parse(fn(code, py.toPy(tests)));
  }, 60000);

  it('reports errors with line numbers', () => {
    const out = run('x = 1\ny = undefined_name', [['t', 'assert x == 1']]);
    expect(out.error).toBe("line 2: NameError: name 'undefined_name' is not defined");
    expect(out.results[0].pass).toBe(true);
  });

  for (const task of pythonTasks) {
    const tests = task.tests.map((t) => [t.name, t.code] as [string, string]);
    it(`${task.id}: the reference solution passes every test`, () => {
      const out = run(task.solution, tests);
      expect(out.error).toBeNull();
      expect(out.results.filter((r) => !r.pass)).toEqual([]);
    });
    it(`${task.id}: the starter code fails at least one test`, () => {
      expect(run(task.starter, tests).results.some((r) => !r.pass)).toBe(true);
    });
  }
});
