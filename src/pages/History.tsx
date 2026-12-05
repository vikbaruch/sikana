import { useState } from 'react';
import { Trash2, History as HIcon } from 'lucide-react';
import type { Entry } from '../lib/payload';
import type { History } from '../lib/storage';
import EntryRow from '../components/EntryRow';

export default function HistoryPage({ history, open }: { history: History; open: (e: Entry) => void }) {
  const [f, setF] = useState<'all' | 'scanned' | 'generated'>('all');
  const [sure, setSure] = useState(false);
  const list = history.items.filter((e) => f === 'all' || e.kind === f);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-end justify-between">
        <h1 className="text-2xl font-bold">History</h1>
        {history.items.length > 0 && (sure
          ? <span className="flex items-center gap-2 text-sm"><button className="rounded-xl px-3 py-2 font-semibold text-red-600" onClick={() => { history.clear(); setSure(false); }}>Delete all</button><button className="rounded-xl px-3 py-2 text-muted" onClick={() => setSure(false)}>Cancel</button></span>
          : <button className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:text-red-600" onClick={() => setSure(true)}><Trash2 size={16} />Clear all</button>)}
      </div>
      <div role="tablist" className="grid grid-cols-3 rounded-2xl border border-line bg-surface p-1">
        {(['all', 'scanned', 'generated'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={f === k} onClick={() => setF(k)} className={`min-h-[40px] rounded-xl text-sm font-semibold capitalize transition ${f === k ? 'bg-brand text-white' : 'text-muted'}`}>{k === 'generated' ? 'Created' : k}</button>
        ))}
      </div>
      {list.length ? <ul className="card p-1.5">{list.map((e) => <EntryRow key={e.id} e={e} onOpen={open} onDelete={history.remove} />)}</ul> : (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><HIcon size={26} /></span>
          <p className="font-semibold">No history yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Scanned codes are saved automatically. Created codes are saved when you tap Save, download, copy or share.</p>
        </div>
      )}
    </div>
  );
}
