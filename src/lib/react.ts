import { transform } from 'sucrase';
import runtime from '../generated/react-runtime.js?raw';
import type { CodeFiles } from '../content/types';
import type { DocExtras } from './sandbox';

/** Lets compiled `import` statements find the React globals. */
const SHIM = `var exports = {}; var module = { exports: exports };
function require(name) {
  if (name === 'react') return window.React;
  if (name === 'react-dom/client' || name === 'react-dom') return window.ReactDOM;
  throw new Error('Only "react" and "react-dom/client" can be imported here (you tried "' + name + '").');
}`;

export const REACT_EXTRAS: DocExtras = { head: runtime + '\n' + SHIM, settleMs: 60 };

/** Compile JSX and imports to plain JavaScript. Throws a readable error on a syntax error. */
export function compileReact(files: CodeFiles): CodeFiles {
  try {
    const out = transform(files.js, { transforms: ['jsx', 'imports'], jsxRuntime: 'classic', production: true });
    return { ...files, js: out.code };
  } catch (e) {
    throw new Error('Syntax error: ' + (e as Error).message);
  }
}
