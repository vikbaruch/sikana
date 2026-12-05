import { ScanLine, QrCode, ChevronRight } from 'lucide-react';
import type { Tab } from '../components/Nav';
import type { Entry } from '../lib/payload';
import type { History } from '../lib/storage';
import EntryRow from '../components/EntryRow';

function Recent({ title, items, empty, open }: { title: string; items: Entry[]; empty: string; open: (e: Entry) => void }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-base font-bold">{title}</h2>
      {items.length ? <ul className="card p-1.5">{items.map((e) => <EntryRow key={e.id} e={e} onOpen={open} />)}</ul>
        : <p className="card px-4 py-5 text-sm text-muted">{empty}</p>}
    </section>
  );
}

export default function Home({ history, go, open }: { history: History; go: (t: Tab) => void; open: (e: Entry) => void }) {
  const scanned = history.items.filter((e) => e.kind === 'scanned');
  const generated = history.items.filter((e) => e.kind === 'generated');
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex items-center gap-3">
        <img src="logo.png" alt="" width={52} height={52} className="h-[52px] w-[52px] md:hidden" />
        <div><h1 className="text-2xl font-bold">QR Studio</h1><p className="text-[15px] text-muted">Scan any code or make your own.</p></div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={() => go('scan')} className="flex items-center gap-4 rounded-3xl bg-brand p-5 text-left text-white shadow-[0_10px_28px_rgba(120,86,255,.35)] transition active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <ScanLine size={30} /><span><span className="block text-lg font-bold">Scan QR code</span><span className="text-sm text-white/80">Camera or photo</span></span>
        </button>
        <button onClick={() => go('create')} className="card flex items-center gap-4 p-5 text-left transition active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          <span className="text-brand"><QrCode size={30} /></span><span><span className="block text-lg font-bold">Create QR code</span><span className="text-sm text-muted">Links, Wi-Fi, contacts and more</span></span>
        </button>
      </div>

      <Recent title="Recently scanned" items={scanned.slice(0, 3)} empty="Nothing scanned yet. Point your camera at a code." open={open} />
      <Recent title="Recently created" items={generated.slice(0, 3)} empty="Codes you create and save will show up here." open={open} />

      <button onClick={() => go('history')} className="card flex w-full items-center justify-between px-5 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
        <span><span className="block font-semibold">All history</span><span className="text-sm text-muted">{scanned.length} scanned, {generated.length} created</span></span>
        <ChevronRight className="text-muted" />
      </button>
    </div>
  );
}
