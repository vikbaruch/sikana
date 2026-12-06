import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useOutletContext } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { BottomNav, SideNav } from '../components/Nav';
import ResultSheet from '../components/ResultSheet';
import InstallBanner from '../components/InstallBanner';
import ConsentBanner from '../components/ConsentBanner';
import Onboarding from '../components/Onboarding';
import { useHistory, type History } from '../lib/storage';
import { useUpdateReady } from '../lib/pwa';
import { useSeo } from '../lib/useSeo';
import { detectType, type Entry } from '../lib/payload';

export interface AppCtx { history: History; openEntry: (e: Entry) => void; scanned: (t: string, f: string) => void; sheetOpen: boolean }
export const useApp = () => useOutletContext<AppCtx>();

export default function AppLayout() {
  useSeo({ title: 'SIKANA app', noindex: true });
  const history = useHistory();
  const [open, setOpen] = useState<Entry | null>(null);
  const upd = useUpdateReady();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const scanned = useCallback((t: string, f: string) => setOpen(history.add('scanned', detectType(t, f), t, f)), [history]);
  useEffect(() => { main.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [pathname]);   // move focus on route change

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <SideNav />
      <div className="md:pl-64">
        {upd.ready && (
          <div className="no-print fixed inset-x-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-bg shadow-lg" style={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}>
            <span>A new version is ready.</span><button onClick={upd.apply} className="flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 font-semibold text-white"><RefreshCw size={14} />Update</button>
          </div>
        )}
        <main id="main" ref={main} tabIndex={-1} className="px-4 pb-[calc(env(safe-area-inset-bottom)+7.5rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)] outline-none md:px-8 md:pb-12 md:pt-8 print:p-0">
          <Suspense fallback={<p className="py-20 text-center text-muted" role="status">Loading…</p>}>
            <Outlet context={{ history, openEntry: setOpen, scanned, sheetOpen: !!open } satisfies AppCtx} />
          </Suspense>
        </main>
      </div>
      <BottomNav />
      {open && <ResultSheet entry={open} onClose={() => setOpen(null)} />}
      <Onboarding />
      <InstallBanner aboveNav />
      <ConsentBanner />
    </>
  );
}
