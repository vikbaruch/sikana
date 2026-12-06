import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { metaFor } from './seo';
import { ENV } from './env';

function setMeta(sel: string, attr: string, val: string, create?: () => HTMLElement) {
  let el = document.head.querySelector<HTMLElement>(sel);
  if (!el && create) { el = create(); document.head.appendChild(el); }
  el?.setAttribute(attr, val);
}

/** Keeps the title, description, canonical and robots tags right during client-side navigation. */
export function useSeo(override?: { title: string; noindex?: boolean }) {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = metaFor(pathname.replace(/\/$/, '') || '/');
    const title = override?.title ?? m?.title ?? 'SIKANA';
    document.title = title;
    if (m) {
      setMeta('meta[name="description"]', 'content', m.description);
      setMeta('link[rel="canonical"]', 'href', m.canonical);
      setMeta('meta[property="og:title"]', 'content', m.title);
      setMeta('meta[property="og:description"]', 'content', m.description);
      setMeta('meta[property="og:url"]', 'content', m.canonical);
    } else setMeta('link[rel="canonical"]', 'href', ENV.siteUrl + pathname);
    const noindex = override?.noindex ?? !m;
    const robots = document.head.querySelector('meta[name="robots"]');
    if (noindex) setMeta('meta[name="robots"]', 'content', 'noindex,nofollow', () => { const e = document.createElement('meta'); e.setAttribute('name', 'robots'); return e; });
    else robots?.remove();
  }, [pathname, override?.title, override?.noindex]);
}
