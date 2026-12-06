import { useState } from 'react';
import { Trash2, History as HIcon, Search } from 'lucide-react';
import { summary, TYPE_LABEL, type Entry } from '../lib/payload';
import type { History } from '../lib/storage';
import EntryRow from '../components/EntryRow';
import Seg from '../components/Seg';

export default function HistoryPage({ history, open, embedded = false }: { history: History; open: (e: Entry) => void; embedded?: boolean }) {
  const [f, setF] = useState<'all' | 'scanned' | 'generated'>('all');
  const [q, setQ] = useState('');
  const [sure, setSure] = useState(false);
  const needle = q.trim().toLowerCase();
  const list = history.items.filter((e) => (f === 'all' || e.kind === f) && (!needle || (e.content + ' ' + summary(e.content, e.type) + ' ' + TYPE_LABEL[e.type]).toLowerCase().includes(needle)));
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-end justify-between">
        {embedded ? <h2 className="text-lg font-bold">History</h2> : <h1 className="text-2xl font-bold">History</h1>}
        {history.items.length > 0 && (sure
          ? <span className="flex items-center gap-2 text-sm"><button className="rounded-xl px-3 py-2 font-semibold text-red-600" onClick={() => { history.clear(); setSure(false); }}>Delete all</button><button className="rounded-xl px-3 py-2 text-muted" onClick={() => setSure(false)}>Cancel</button></span>
          : <button className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:text-red-600" onClick={() => setSure(true)}><Trash2 size={16} />Clear all</button>)}
      </div>
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input type="search" aria-label="Search history" className="input pl-11" placeholder="Search your history" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Seg label="Filter" value={f} onChange={setF} options={[{ k: 'all', l: 'All' }, { k: 'scanned', l: 'Scanned' }, { k: 'generated', l: 'Created' }]} />
      {list.length ? <ul className="card p-1.5">{list.map((e) => <EntryRow key={e.id} e={e} onOpen={open} onDelete={history.remove} />)}</ul> : (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><HIcon size={26} /></span>
          <p className="font-semibold">{needle ? 'Nothing matches your search' : 'No history yet'}</p>
          <p className="mt-1 max-w-xs text-sm text-muted">{needle ? 'Try a different word, or clear the search.' : 'Scanned codes are saved automatically. Created codes are saved when you tap Save, download, copy or share.'}</p>
        </div>
      )}
    </div>
  );
}
