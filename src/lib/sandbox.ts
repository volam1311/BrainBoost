import type { CodeFiles, CodeTest } from '../content/types';

/** Stop a single synchronous run after this many milliseconds. */
const LOOP_LIMIT_MS = 1500;

/**
 * Add a time check at the start of every `for`, `while` and `do` loop body,
 * so an infinite loop throws an error instead of freezing the tab.
 * A small scanner skips strings, template literals and comments.
 * Loops without braces are left alone.
 */
export function guardLoops(src: string): string {
  let out = '';
  let i = 0;
  const n = src.length;
  const isIdent = (c: string | undefined) => !!c && /[\w$]/.test(c);

  while (i < n) {
    const c = src[i];
    const next = src[i + 1];
    // Comments
    if (c === '/' && next === '/') {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? n : end;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    if (c === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? n : end + 2;
      out += src.slice(i, stop);
      i = stop;
      continue;
    }
    // Strings and template literals
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    // Keywords
    if (!isIdent(src[i - 1])) {
      const m = /^(for|while|do)\b/.exec(src.slice(i, i + 6));
      if (m) {
        const kw = m[1];
        let j = i + kw.length;
        if (kw !== 'do') {
          while (j < n && /\s/.test(src[j])) j++;
          if (src[j] === '(') {
            let depth = 0;
            for (; j < n; j++) {
              if (src[j] === '(') depth++;
              else if (src[j] === ')' && --depth === 0) { j++; break; }
            }
          }
        }
        let k = j;
        while (k < n && /\s/.test(src[k])) k++;
        if (src[k] === '{') {
          out += src.slice(i, k + 1) + ' __bbGuard();';
          i = k + 1;
          continue;
        }
        out += src.slice(i, j);
        i = j;
        continue;
      }
    }
    out += c;
    i++;
  }
  return out;
}

const escapeScript = (s: string) => s.replace(/<\/script/gi, '<\\/script');

const PRELUDE = `
window.__bbLast = performance.now();
(function beat(){ window.__bbLast = performance.now(); setTimeout(beat, 50); })();
window.__bbGuard = function(){
  if (performance.now() - window.__bbLast > ${LOOP_LIMIT_MS}) {
    window.__bbLast = performance.now();
    throw new Error('A loop ran for over ${LOOP_LIMIT_MS / 1000}s. Is it infinite?');
  }
};
window.alert = function(m){ console.log('[alert]', m); };
window.confirm = function(){ return true; };
window.prompt = function(){ return null; };
(function(){
  function show(v){
    if (typeof v === 'string') return v;
    try { var s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch (e) { return String(v); }
  }
  ['log', 'info', 'warn', 'error'].forEach(function(level){
    var orig = console[level];
    console[level] = function(){
      var text = Array.prototype.map.call(arguments, show).join(' ');
      parent.postMessage({ __bb: true, type: 'log', level: level, text: text }, '*');
      orig.apply(console, arguments);
    };
  });
})();
window.__bbErrors = [];
window.addEventListener('error', function(e){
  window.__bbErrors.push(String(e.message));
  parent.postMessage({ __bb: true, type: 'error', message: String(e.message) }, '*');
});
`;

const HELPERS = `
function assert(cond, msg){ if(!cond) throw new Error(msg || 'Assertion failed'); }
function $(sel){ var el = document.querySelector(sel); if(!el) throw new Error('Could not find element ' + sel); return el; }
function type(sel, value){
  var el = $(sel);
  // Use the native setter so React notices the change.
  var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(value));
  el.dispatchEvent(new Event('input', {bubbles:true}));
  el.dispatchEvent(new Event('change', {bubbles:true}));
}
function tick(){ return wait(20); }
function click(sel){ $(sel).click(); }
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function approx(a, b, eps){ return Math.abs(a - b) <= (eps == null ? 1e-6 : eps); }
`;

/** Extra setup for a document, such as the React runtime. */
export interface DocExtras {
  /** Script source put before the user's code (not loop-guarded). */
  head?: string;
  /** Milliseconds to wait before the tests start, for example so React can render. */
  settleMs?: number;
}

const headScript = (extras?: DocExtras) => (extras?.head ? `<script>${escapeScript(extras.head)}</script>` : '');

/** Build the document for the live preview. */
export function buildPreviewDoc(files: CodeFiles, extras?: DocExtras): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${files.css}</style>
<script>${PRELUDE}</script>${headScript(extras)}</head><body>${files.html}
<script>${escapeScript(guardLoops(files.js))}</script></body></html>`;
}

/** Build a document that runs the user's code, then the tests, and posts results to the parent. */
export function buildTestDoc(files: CodeFiles, tests: CodeTest[], runId: string, extras?: DocExtras): string {
  const testFns = tests
    .map((t) => `{ name: ${JSON.stringify(t.name)}, fn: async function(){ ${t.code}\n } }`)
    .join(',\n');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${files.css}</style>
<script>${PRELUDE}</script>${headScript(extras)}</head><body>${files.html}
<script>${escapeScript(guardLoops(files.js))}</script>
<script>
(async function(){
  // Helpers live inside this function so they never clash with names in the user's code.
  ${HELPERS}
  var tests = [${escapeScript(testFns)}];
  var results = [];
  await wait(${extras?.settleMs ?? 0});
  for (var i = 0; i < tests.length; i++) {
    window.__bbLast = performance.now();
    try {
      await Promise.race([
        tests[i].fn(),
        new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('Test timed out')); }, 4000); })
      ]);
      results.push({ name: tests[i].name, pass: true });
    } catch (e) {
      results.push({ name: tests[i].name, pass: false, message: String(e && e.message || e) });
    }
  }
  parent.postMessage({ __bb: true, type: 'results', runId: ${JSON.stringify(runId)}, results: results, errors: window.__bbErrors }, '*');
})();
</script></body></html>`;
}

export interface TestResult {
  name: string;
  pass: boolean;
  message?: string;
}
