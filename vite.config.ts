import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  // The Python worker loads Pyodide with a dynamic import, so build it as an ES module worker.
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 700 },
});
