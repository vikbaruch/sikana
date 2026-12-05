import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BottomNav, SideNav, TABS, type Tab } from './components/Nav';
import ResultSheet from './components/ResultSheet';
import Home from './pages/Home';
import Scan from './pages/Scan';
import Create from './pages/Create';
import HistoryPage from './pages/History';
import Settings from './pages/Settings';
import { useHistory } from './lib/storage';
import { useTheme } from './lib/theme';
import { useUpdateReady } from './lib/pwa';
import { ToastProvider } from './lib/toast';
import { detectType, type Entry } from './lib/payload';

const fromHash = (): Tab => { const h = location.hash.slice(1) as Tab; return TABS.includes(h) ? h : 'home'; };

export default function App() {
  const [tab, setTab] = useState<Tab>(fromHash);
  const [open, setOpen] = useState<Entry | null>(null);
  const history = useHistory();
  const [theme, setTheme] = useTheme();
  const upd = useUpdateReady();

  useEffect(() => { const f = () => setTab(fromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = useCallback((t: Tab) => { location.hash = t; window.scrollTo(0, 0); }, []);
  const scanned = (text: string) => setOpen(history.add('scanned', detectType(text), text));

  return (
    <ToastProvider>
      <SideNav tab={tab} go={go} />
      <div className="md:pl-64">
        {upd.ready && (
          <div className="fixed inset-x-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-bg shadow-lg" style={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}>
            <span>A new version is ready.</span>
            <button onClick={upd.apply} className="flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 font-semibold text-white"><RefreshCw size={14} />Update</button>
          </div>
        )}
        <main className="px-4 pb-[calc(env(safe-area-inset-bottom)+7.5rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)] md:px-8 md:pb-12 md:pt-8">
          {tab === 'home' && <Home history={history} go={go} open={setOpen} />}
          {tab === 'scan' && !open && <Scan onResult={scanned} />}
          {tab === 'create' && <Create history={history} />}
          {tab === 'history' && <HistoryPage history={history} open={setOpen} />}
          {tab === 'settings' && <Settings theme={theme} setTheme={setTheme} history={history} />}
        </main>
      </div>
      <BottomNav tab={tab} go={go} />
      {open && <ResultSheet entry={open} onClose={() => setOpen(null)} />}
    </ToastProvider>
  );
}
