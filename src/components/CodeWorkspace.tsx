import CodeMirror from '@uiw/react-codemirror';
import { html as htmlLang } from '@codemirror/lang-html';
import { css as cssLang } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView } from '@codemirror/view';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CodeFiles, CodeTask } from '../content';
import { compileReact, REACT_EXTRAS } from '../lib/react';
import { buildPreviewDoc, buildTestDoc, type DocExtras, type TestResult } from '../lib/sandbox';
import { useDarkMode } from '../lib/useDarkMode';
import PasteNudge, { isBigPaste } from './PasteNudge';
import type { OnComplete } from './workspace';

const LANGS = { html: htmlLang(), css: cssLang(), js: javascript(), jsx: javascript({ jsx: true }) };
const TAB_NAMES = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
const TEST_TIMEOUT_MS = 20000;
const draftKey = (id: string) => `brainboost.draft.${id}`;

interface LogLine { level: string; text: string }

/** Turn the editor files into something the sandbox can run (compiling JSX for React tasks). */
function prepare(task: CodeTask, files: CodeFiles): { files: CodeFiles; extras?: DocExtras } | { error: string } {
  if (task.framework !== 'react') return { files };
  try {
    return { files: compileReact(files), extras: REACT_EXTRAS };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

function previewFor(task: CodeTask, files: CodeFiles): { doc: string | null; error?: string } {
  const p = prepare(task, files);
  return 'error' in p ? { doc: null, error: p.error } : { doc: buildPreviewDoc(p.files, p.extras) };
}

function loadDraft(task: CodeTask): CodeFiles {
  try {
    const raw = localStorage.getItem(draftKey(task.id));
    if (raw) return { ...task.starter, ...JSON.parse(raw) };
  } catch { /* ignore bad drafts */ }
  return task.starter;
}

export default function CodeWorkspace({ task, onComplete }: { task: CodeTask; onComplete: OnComplete }) {
  const dark = useDarkMode();
  const [files, setFiles] = useState<CodeFiles>(() => loadDraft(task));
  const [tab, setTab] = useState<keyof CodeFiles>(task.tabs.includes('js') ? 'js' : task.tabs[0]);
  const [previewDoc, setPreviewDoc] = useState(() => previewFor(task, files).doc ?? '');
  const [previewKey, setPreviewKey] = useState(0);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [nudge, setNudge] = useState(false);
  const [testRun, setTestRun] = useState<{ id: string; doc: string } | null>(null);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [failedRuns, setFailedRuns] = useState(0);
  const previewRef = useRef<HTMLIFrameElement>(null);
  const testRef = useRef<HTMLIFrameElement>(null);
  const hasPage = task.tabs.includes('html');

  // Save the draft and rebuild the preview shortly after typing stops.
  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem(draftKey(task.id), JSON.stringify(files));
      refreshPreview();
    }, 600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, task.id]);

  // Messages from the sandboxes.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!e.data?.__bb) return;
      if (e.source === previewRef.current?.contentWindow) {
        if (e.data.type === 'log') setLogs((l) => [...l.slice(-199), { level: e.data.level, text: e.data.text }]);
        if (e.data.type === 'error') setLogs((l) => [...l, { level: 'error', text: '⚠ ' + e.data.message }]);
      }
      if (e.source === testRef.current?.contentWindow && e.data.type === 'results' && e.data.runId === testRun?.id) {
        const res = [...(e.data.results as TestResult[])];
        const errors = (e.data.errors as string[]) ?? [];
        if (errors.length) res.unshift({ name: 'Your code threw an error', pass: false, message: errors.join('\n') });
        setResults(res);
        setTestRun(null);
        if (res.some((r) => !r.pass)) setFailedRuns((n) => n + 1);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [testRun]);

  // If the tests hang (for example an infinite loop in a timer), remove the iframe and report it.
  useEffect(() => {
    if (!testRun) return;
    const id = setTimeout(() => {
      setTestRun(null);
      setResults([{ name: 'Tests did not finish', pass: false, message: `No result after ${TEST_TIMEOUT_MS / 1000}s. Look for an infinite loop or code that never finishes.` }]);
      setFailedRuns((n) => n + 1);
    }, TEST_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [testRun]);

  const pasteGuard = useMemo(
    () =>
      EditorView.domEventHandlers({
        paste(e) {
          if (isBigPaste(e.clipboardData?.getData('text') ?? '')) setNudge(true);
          return false;
        },
      }),
    [],
  );

  function refreshPreview() {
    const p = previewFor(task, files);
    if (p.doc === null) {
      setLogs([{ level: 'error', text: '⚠ ' + p.error }]);
      return;
    }
    setLogs([]);
    setPreviewDoc(p.doc);
  }

  const runTests = () => {
    const p = prepare(task, files);
    if ('error' in p) {
      setResults([{ name: 'Your code has a syntax error', pass: false, message: p.error }]);
      setFailedRuns((n) => n + 1);
      return;
    }
    setResults(null);
    const id = Math.random().toString(36).slice(2);
    setTestRun({ id, doc: buildTestDoc(p.files, task.tests, id, p.extras) });
  };

  const rerun = () => {
    refreshPreview();
    setPreviewKey((k) => k + 1);
  };

  const resetCode = () => {
    if (!window.confirm('Throw away your code and go back to the starter code?')) return;
    setFiles(task.starter);
    setResults(null);
  };

  const passed = results?.filter((r) => r.pass).length ?? 0;
  const allPass = results !== null && results.length === task.tests.length && passed === results.length;

  const finish = () =>
    onComplete({
      correctness: 1,
      failedAttempts: failedRuns,
      review: (
        <div className="compare">
          <div>
            <h4>Your {task.framework === 'react' ? 'React code' : 'JavaScript'}</h4>
            <pre className="code">{files.js}</pre>
          </div>
          <div>
            <h4>One model solution</h4>
            <pre className="code">{task.solution.js}</pre>
            <p className="muted small">There are many correct solutions. Look for ideas, not for an exact match.</p>
          </div>
        </div>
      ),
    });

  return (
    <section className="code-ws">
      <div className="editor-col panel">
        <div className="tabs" role="tablist">
          {task.tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'tab on' : 'tab'} onClick={() => setTab(t)}>
              {t === 'js' && task.framework === 'react' ? 'React (JSX)' : TAB_NAMES[t]}
            </button>
          ))}
          <button className="tab reset" onClick={resetCode} title="Go back to the starter code">↺ Reset</button>
        </div>
        <CodeMirror
          value={files[tab]}
          height="420px"
          theme={dark ? 'dark' : 'light'}
          extensions={[tab === 'js' && task.framework === 'react' ? LANGS.jsx : LANGS[tab], pasteGuard, EditorView.lineWrapping]}
          onChange={(v) => setFiles((f) => ({ ...f, [tab]: v }))}
          basicSetup={{ autocompletion: false }}
        />
        <PasteNudge show={nudge} onClose={() => setNudge(false)} />
      </div>

      <div className="output-col">
        <div className={'panel preview-panel' + (hasPage ? '' : ' hidden-preview')}>
          <div className="panel-bar">
            <span>{hasPage ? 'Live preview' : 'Your code runs here'}</span>
            <button className="btn small" onClick={rerun}>▶ Rerun</button>
          </div>
          <iframe
            key={previewKey}
            ref={previewRef}
            title="Preview"
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            className="preview"
          />
        </div>

        <div className="panel console">
          <div className="panel-bar"><span>Console</span><button className="btn small ghost" onClick={() => setLogs([])}>Clear</button></div>
          <div className="console-body" aria-live="polite">
            {logs.length === 0 ? <span className="muted small">console.log output appears here</span> :
              logs.map((l, i) => <div key={i} className={'log ' + l.level}>{l.text}</div>)}
          </div>
        </div>

        <div className="panel tests">
          <div className="panel-bar">
            <span>Tests {results && <b>{passed}/{task.tests.length}</b>}</span>
            <button className="btn primary small" onClick={runTests} disabled={!!testRun}>
              {testRun ? 'Running…' : 'Run tests'}
            </button>
          </div>
          <ul className="test-list" aria-live="polite">
            {task.tests.map((t) => {
              const r = results?.find((x) => x.name === t.name);
              return (
                <li key={t.name} className={r ? (r.pass ? 'pass' : 'fail') : ''}>
                  <span className="test-icon">{r ? (r.pass ? '✓' : '✗') : '○'}</span>
                  <div>
                    {t.name}
                    {r && !r.pass && r.message && <div className="test-msg">{r.message}</div>}
                  </div>
                </li>
              );
            })}
            {results?.filter((r) => !task.tests.some((t) => t.name === r.name)).map((r) => (
              <li key={r.name} className="fail"><span className="test-icon">✗</span><div>{r.name}<div className="test-msg">{r.message}</div></div></li>
            ))}
          </ul>
          {allPass && (
            <div className="success">
              <b>🎉 All tests pass!</b>
              <button className="btn primary" onClick={finish}>Finish & reflect →</button>
            </div>
          )}
        </div>
        {testRun && (
          <iframe ref={testRef} title="Test runner" sandbox="allow-scripts" srcDoc={testRun.doc} className="test-frame" aria-hidden />
        )}
      </div>
    </section>
  );
}
