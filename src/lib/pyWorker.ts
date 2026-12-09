/// <reference lib="webworker" />
import { PY_HARNESS } from './pyHarness';

// Messages in:  { type: 'init', indexURL } | { type: 'run', id, code, tests }
// Messages out: { type: 'ready' } | { type: 'log', id, level, text } | { type: 'done', id, output } | { type: 'fatal', message }

interface PyodideLike {
  runPython(code: string): unknown;
  setStdout(o: { batched: (s: string) => void }): void;
  setStderr(o: { batched: (s: string) => void }): void;
  setStdin(o: { stdin: () => string | null }): void;
  globals: { get(name: string): (...args: unknown[]) => string };
  toPy(v: unknown): unknown;
}

let py: PyodideLike | null = null;
let currentId = '';

self.onmessage = async (e: MessageEvent) => {
  const msg = e.data;
  if (msg.type === 'init') {
    try {
      const mod = await import(/* @vite-ignore */ msg.indexURL + 'pyodide.mjs');
      py = (await mod.loadPyodide({ indexURL: msg.indexURL })) as PyodideLike;
      py.setStdout({ batched: (text) => self.postMessage({ type: 'log', id: currentId, level: 'log', text }) });
      py.setStderr({ batched: (text) => self.postMessage({ type: 'log', id: currentId, level: 'error', text }) });
      py.setStdin({ stdin: () => { throw new Error('input() is not available here. Pass values to your functions instead.'); } });
      py.runPython(PY_HARNESS);
      self.postMessage({ type: 'ready' });
    } catch (err) {
      self.postMessage({ type: 'fatal', message: 'Could not load Python: ' + String(err) });
    }
    return;
  }
  if (msg.type === 'run' && py) {
    currentId = msg.id;
    const run = py.globals.get('__bb_run');
    const tests = py.toPy(msg.tests.map((t: { name: string; code: string }) => [t.name, t.code]));
    const output = JSON.parse(run(msg.code, tests));
    self.postMessage({ type: 'done', id: msg.id, output });
  }
};
