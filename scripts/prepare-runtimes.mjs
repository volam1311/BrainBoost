// Prepares the code runtimes the sandbox needs:
//  - src/generated/react-runtime.js: React + ReactDOM as globals, inlined into React task sandboxes
//  - public/pyodide/: the Python (Pyodide) runtime, served with the site so it works without a CDN
import { build } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

mkdirSync(join(root, 'src/generated'), { recursive: true });
await build({
  stdin: {
    contents: `import * as React from 'react';
import * as ReactDOMClient from 'react-dom/client';
window.React = React;
window.ReactDOM = ReactDOMClient;`,
    resolveDir: root,
    loader: 'js',
  },
  bundle: true,
  minify: true,
  format: 'iife',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: join(root, 'src/generated/react-runtime.js'),
  logLevel: 'warning',
});

const pyDir = join(root, 'public/pyodide');
mkdirSync(pyDir, { recursive: true });
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  const src = join(root, 'node_modules/pyodide', f);
  const dest = join(pyDir, f);
  if (!existsSync(dest) || statSync(dest).size !== statSync(src).size) copyFileSync(src, dest);
}
console.log('Runtimes ready: React (src/generated), Python (public/pyodide)');
