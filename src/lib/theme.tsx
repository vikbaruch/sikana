import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
export type ThemePref = 'light' | 'dark' | 'system';
const KEY = 'qrstudio.theme';
const Ctx = createContext<[ThemePref, (t: ThemePref) => void]>(['system', () => {}]);
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = useState<ThemePref>('system');
  useEffect(() => { try { setPref((localStorage.getItem(KEY) as ThemePref) || 'system'); } catch { /* ignore */ } }, []);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = pref === 'dark' || (pref === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#111318' : '#F7F8FC');
    };
    apply(); mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
  const set = (t: ThemePref) => { setPref(t); try { localStorage.setItem(KEY, t); } catch { /* ignore */ } };
  return <Ctx.Provider value={[pref, set]}>{children}</Ctx.Provider>;
}
