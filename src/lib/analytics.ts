import { useEffect, useState } from 'react';
import { ENV } from './env';

// Optional Google Analytics 4 / Microsoft Clarity. They load ONLY if an ID is set in .env AND the visitor accepts.
// Scanned or generated content is never sent. Nothing is loaded for people who decline.
const KEY = 'sikana.analytics';
export const analyticsConfigured = !!(ENV.gaId || ENV.clarityId);
const read = () => { try { return localStorage.getItem(KEY) as 'yes' | 'no' | null; } catch { return null; } };

let loaded = false;
export function loadAnalytics() {
  if (loaded || typeof document === 'undefined' || read() !== 'yes') return;
  loaded = true;
  const add = (src: string) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
  if (ENV.gaId) {
    const w = window as any; w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); w.gtag('config', ENV.gaId, { anonymize_ip: true });
    add('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ENV.gaId));
  }
  if (ENV.clarityId) {
    const w = window as any;
    w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
    add('https://www.clarity.ms/tag/' + encodeURIComponent(ENV.clarityId));
  }
}

export function useConsent() {
  const [choice, setChoice] = useState<'yes' | 'no' | null | undefined>(undefined);   // undefined until mounted
  useEffect(() => { setChoice(read()); loadAnalytics(); }, []);
  return {
    pending: analyticsConfigured && choice === null,
    decide: (v: 'yes' | 'no') => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } setChoice(v); loadAnalytics(); },
  };
}
