import type { CodeTest } from '../content/types';
import type { PyRunOutput } from './pyHarness';
import PyWorker from './pyWorker?worker';

export const PY_RUN_TIMEOUT_MS = 10000;

type Status = 'idle' | 'loading' | 'ready' | 'failed';
type LogFn = (level: string, text: string) => void;

/**
 * One Python worker for the whole page. Loading Python takes a few seconds the first time.
 * If code runs too long (for example an infinite loop) the worker is stopped and a new one is started.
 */
class PythonRunner {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  status: Status = 'idle';
  private listeners = new Set<(s: Status) => void>();

  onStatus(fn: (s: Status) => void): () => void {
    this.listeners.add(fn);
    fn(this.status);
    return () => this.listeners.delete(fn);
  }

  private setStatus(s: Status) {
    this.status = s;
    this.listeners.forEach((fn) => fn(s));
  }

  load(): Promise<void> {
    if (this.ready) return this.ready;
    this.setStatus('loading');
    const worker = new PyWorker();
    this.worker = worker;
    this.ready = new Promise<void>((resolve, reject) => {
      const onMsg = (e: MessageEvent) => {
        if (e.data.type === 'ready') { worker.removeEventListener('message', onMsg); this.setStatus('ready'); resolve(); }
        if (e.data.type === 'fatal') { worker.removeEventListener('message', onMsg); this.reset('failed'); reject(new Error(e.data.message)); }
      };
      worker.addEventListener('message', onMsg);
    });
    worker.postMessage({ type: 'init', indexURL: new URL('pyodide/', document.baseURI).href });
    return this.ready;
  }

  private reset(status: Status) {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.setStatus(status);
  }

  async run(code: string, tests: CodeTest[], onLog: LogFn): Promise<PyRunOutput> {
    await this.load();
    const worker = this.worker!;
    const id = Math.random().toString(36).slice(2);
    return new Promise<PyRunOutput>((resolve) => {
      const timer = setTimeout(() => {
        worker.removeEventListener('message', onMsg);
        this.reset('idle');
        resolve({
          error: `Your code ran for over ${PY_RUN_TIMEOUT_MS / 1000}s and was stopped. Is there an infinite loop?`,
          results: tests.map((t) => ({ name: t.name, pass: false, message: 'Not run: the code timed out' })),
        });
      }, PY_RUN_TIMEOUT_MS);
      const onMsg = (e: MessageEvent) => {
        if (e.data.id !== id) return;
        if (e.data.type === 'log') onLog(e.data.level, e.data.text);
        if (e.data.type === 'done') {
          clearTimeout(timer);
          worker.removeEventListener('message', onMsg);
          resolve(e.data.output);
        }
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({ type: 'run', id, code, tests });
    });
  }
}

export const python = new PythonRunner();
