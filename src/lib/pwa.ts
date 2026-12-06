import { useEffect, useState } from 'react';

let waiting: ServiceWorker | null = null;
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());

export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      const track = (w: ServiceWorker | null) => w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) { waiting = w; notify(); }
      });
      if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; notify(); }
      reg.addEventListener('updatefound', () => track(reg.installing));
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }).catch(() => { /* registration can fail on http or private modes */ });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
  });
}

export function useUpdateReady() {
  const [ready, setReady] = useState(!!waiting);
  useEffect(() => { const f = () => setReady(!!waiting); subs.add(f); return () => { subs.delete(f); }; }, []);
  return { ready, apply: () => waiting?.postMessage('SKIP_WAITING') };
}

// Install prompt (Chromium). iOS has no prompt; Settings shows manual steps instead.
let deferred: any = null;
const isubs = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; isubs.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; isubs.forEach((f) => f()); });
}

export function useInstall() {
  const [can, setCan] = useState(!!deferred);
  useEffect(() => { const f = () => setCan(!!deferred); isubs.add(f); return () => { isubs.delete(f); }; }, []);
  const [env, setEnv] = useState({ standalone: false, ios: false, mounted: false });
  useEffect(() => setEnv({
    standalone: matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true,
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    mounted: true,
  }), []);
  const { standalone, ios, mounted } = env;
  return { can, standalone, ios, mounted, install: async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; setCan(false); } };
}
