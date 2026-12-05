import { useEffect, useState } from 'react';
export type ThemePref = 'light' | 'dark' | 'system';
const KEY = 'qrstudio.theme';

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(() => { try { return (localStorage.getItem(KEY) as ThemePref) || 'system'; } catch { return 'system'; } });
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = pref === 'dark' || (pref === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#111318' : '#F7F8FC');
    };
    apply(); mq.addEventListener('change', apply);
    try { localStorage.setItem(KEY, pref); } catch { /* ignore */ }
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
  return [pref, setPref] as const;
}
