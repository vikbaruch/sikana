import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// Emits /sw.js with the real list of built files (so the shell is precached) and a per-build version (so updates are detected).
function serviceWorker(): Plugin {
  return {
    name: 'emit-service-worker',
    apply: (config, env) => env.command === 'build' && !config.build?.ssr,
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map')).map((f) => '/' + f);
      const extra = ['/', '/shell.html', '/manifest.webmanifest', '/logo.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-64.png'];
      const src = readFileSync('sw.template.js', 'utf8').replace('__VERSION__', String(Date.now())).replace('__PRECACHE__', JSON.stringify([...new Set([...extra, ...files])]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    },
  };
}

export default defineConfig({ plugins: [react(), serviceWorker()] });
