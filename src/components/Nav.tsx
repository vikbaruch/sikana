import { Home, ScanLine, QrCode, History, Settings } from 'lucide-react';

export type Tab = 'home' | 'scan' | 'create' | 'history' | 'settings';
export const TABS: Tab[] = ['home', 'scan', 'create', 'history', 'settings'];
const ITEMS = [
  { id: 'home', label: 'Home', Icon: Home, strong: false },
  { id: 'scan', label: 'Scan', Icon: ScanLine, strong: true },
  { id: 'create', label: 'Create', Icon: QrCode, strong: true },
  { id: 'history', label: 'History', Icon: History, strong: false },
  { id: 'settings', label: 'Settings', Icon: Settings, strong: false },
] as const;

export function BottomNav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <nav aria-label="Primary" className="fixed inset-x-3 z-40 mx-auto max-w-md rounded-[28px] border border-line bg-[color-mix(in_srgb,var(--surface)_86%,transparent)] shadow-[0_10px_32px_rgba(17,19,24,.2)] backdrop-blur-xl md:hidden"
      style={{ bottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
      <ul className="flex items-stretch gap-0.5 p-1.5">
        {ITEMS.map(({ id, label, Icon, strong }) => {
          const active = tab === id;
          return (
            <li key={id} className="flex-1">
              <button onClick={() => go(id)} aria-current={active ? 'page' : undefined}
                className={`flex w-full flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${active ? 'text-brand' : 'text-muted'}`}>
                <span className={`grid h-8 w-11 place-items-center rounded-2xl transition ${active && strong ? 'bg-brand text-white' : strong ? 'bg-brand/10 text-brand' : active ? 'bg-brand/10' : ''}`}>
                  <Icon size={21} strokeWidth={active ? 2.4 : 2} />
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SideNav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface p-5 md:flex">
      <div className="mb-8 flex items-center gap-3">
        <img src="logo.png" alt="" width={40} height={40} className="h-10 w-10" />
        <span className="text-lg font-bold tracking-tight">QR Studio</span>
      </div>
      <nav aria-label="Primary"><ul className="space-y-1">
        {ITEMS.map(({ id, label, Icon, strong }) => {
          const active = tab === id;
          return (
            <li key={id}>
              <button onClick={() => go(id)} aria-current={active ? 'page' : undefined}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${active ? (strong ? 'bg-brand text-white' : 'bg-brand/10 text-brand') : 'text-muted hover:bg-brand/5 hover:text-ink'}`}>
                <Icon size={20} />{label}
              </button>
            </li>
          );
        })}
      </ul></nav>
      <p className="mt-auto text-xs text-muted">Everything stays on this device.</p>
    </aside>
  );
}
