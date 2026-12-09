import CodeMirror from '@uiw/react-codemirror';
import { python as pythonLang } from '@codemirror/lang-python';
import { EditorView } from '@codemirror/view';
import { useEffect, useMemo, useState } from 'react';
import type { PythonTask } from '../content';
import { python } from '../lib/python';
import type { TestResult } from '../lib/sandbox';
import { useDarkMode } from '../lib/useDarkMode';
import PasteNudge, { isBigPaste } from './PasteNudge';
import type { OnComplete } from './workspace';

const draftKey = (id: string) => `brainboost.draft.${id}`;
const LANG = pythonLang();

interface LogLine { level: string; text: string }

export default function PythonWorkspace({ task, onComplete }: { task: PythonTask; onComplete: OnComplete }) {
  const dark = useDarkMode();
  const [code, setCode] = useState(() => localStorage.getItem(draftKey(task.id)) ?? task.starter);
  const [status, setStatus] = useState(python.status);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [failedRuns, setFailedRuns] = useState(0);
  const [nudge, setNudge] = useState(false);

  // Start loading Python as soon as the workspace opens.
  useEffect(() => {
    const off = python.onStatus(setStatus);
    python.load().catch((e) => setLogs([{ level: 'error', text: String(e.message ?? e) }]));
    return off;
  }, []);

  useEffect(() => {
    const id = setTimeout(() => localStorage.setItem(draftKey(task.id), code), 500);
    return () => clearTimeout(id);
  }, [code, task.id]);

  const pasteGuard = useMemo(
    () => EditorView.domEventHandlers({
      paste(e) {
        if (isBigPaste(e.clipboardData?.getData('text') ?? '')) setNudge(true);
        return false;
      },
    }),
    [],
  );

  const exec = async (withTests: boolean) => {
    setBusy(true);
    setLogs([]);
    if (withTests) setResults(null);
    const log = (level: string, text: string) => setLogs((l) => [...l.slice(-199), { level, text }]);
    try {
      const out = await python.run(code, withTests ? task.tests : [], log);
      if (out.error) log('error', '⚠ ' + out.error);
      if (withTests) {
        setResults(out.results);
        if (out.results.some((r) => !r.pass)) setFailedRuns((n) => n + 1);
      }
    } catch (e) {
      log('error', String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const resetCode = () => {
    if (!window.confirm('Throw away your code and go back to the starter code?')) return;
    setCode(task.starter);
    setResults(null);
  };

  const passed = results?.filter((r) => r.pass).length ?? 0;
  const allPass = results !== null && results.length === task.tests.length && passed === results.length;
  const loadingMsg = status === 'loading' ? 'Loading Python… (the first time takes a few seconds)' : status === 'failed' ? 'Python failed to load. Reload the page to try again.' : null;

  const finish = () =>
    onComplete({
      correctness: 1,
      failedAttempts: failedRuns,
      review: (
        <div className="compare">
          <div><h4>Your Python</h4><pre className="code">{code}</pre></div>
          <div>
            <h4>One model solution</h4>
            <pre className="code">{task.solution}</pre>
            <p className="muted small">There are many correct solutions. Look for ideas, not for an exact match.</p>
          </div>
        </div>
      ),
    });

  return (
    <section className="code-ws">
      <div className="editor-col panel">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected className="tab on">main.py</button>
          <button className="tab reset" onClick={resetCode} title="Go back to the starter code">↺ Reset</button>
        </div>
        <CodeMirror
          value={code}
          height="460px"
          theme={dark ? 'dark' : 'light'}
          extensions={[LANG, pasteGuard, EditorView.lineWrapping]}
          onChange={setCode}
          basicSetup={{ autocompletion: false }}
        />
        <PasteNudge show={nudge} onClose={() => setNudge(false)} />
      </div>

      <div className="output-col">
        <div className="panel console">
          <div className="panel-bar">
            <span>Output</span>
            <button className="btn small" onClick={() => exec(false)} disabled={busy || status === 'failed'}>▶ Run</button>
          </div>
          <div className="console-body tall" aria-live="polite">
            {loadingMsg && <div className="muted small">{loadingMsg}</div>}
            {logs.length === 0 && !loadingMsg ? <span className="muted small">print() output appears here</span> :
              logs.map((l, i) => <div key={i} className={'log ' + l.level}>{l.text}</div>)}
          </div>
        </div>

        <div className="panel tests">
          <div className="panel-bar">
            <span>Tests {results && <b>{passed}/{task.tests.length}</b>}</span>
            <button className="btn primary small" onClick={() => exec(true)} disabled={busy || status === 'failed'}>
              {busy ? 'Running…' : 'Run tests'}
            </button>
          </div>
          <ul className="test-list" aria-live="polite">
            {task.tests.map((t) => {
              const r = results?.find((x) => x.name === t.name);
              return (
                <li key={t.name} className={r ? (r.pass ? 'pass' : 'fail') : ''}>
                  <span className="test-icon">{r ? (r.pass ? '✓' : '✗') : '○'}</span>
                  <div>{t.name}{r && !r.pass && r.message && <div className="test-msg">{r.message}</div>}</div>
                </li>
              );
            })}
          </ul>
          {allPass && (
            <div className="success">
              <b>🎉 All tests pass!</b>
              <button className="btn primary" onClick={finish}>Finish & reflect →</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
