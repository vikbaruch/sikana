import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Link2 } from 'lucide-react';
import { listCodes, type QRRow } from '../lib/api';
import { TYPE_LABEL, type QRType } from '../lib/payload';
import { TYPE_ICON } from '../components/ResultSheet';
import Seg from '../components/Seg';
import Gate from './Gate';
import HistoryPage from '../pages/History';
import { useApp } from './AppLayout';

function MyCodes() {
  const [rows, setRows] = useState<QRRow[] | null>(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'dynamic' | 'static'>('all');
  useEffect(() => { listCodes().then(setRows).catch((e) => setErr(e.message)); }, []);
  const needle = q.trim().toLowerCase();
  const list = (rows || []).filter((r) => (f === 'all' || (f === 'dynamic') === r.is_dynamic) && (!needle || (r.name + ' ' + (r.campaign || '') + ' ' + TYPE_LABEL[r.kind as QRType]).toLowerCase().includes(needle)));
  return (
    <div className="space-y-4">
      <div className="relative"><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type="search" aria-label="Search your codes" className="input pl-11" placeholder="Search your codes" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Seg label="Filter" value={f} onChange={setF} options={[{ k: 'all', l: 'All' }, { k: 'dynamic', l: 'Dynamic' }, { k: 'static', l: 'Static' }]} />
      {err && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{err}</p>}
      {!rows && !err && <p className="py-10 text-center text-muted" role="status">Loading your codes…</p>}
      {rows && !list.length && <div className="card px-6 py-12 text-center"><p className="font-semibold">{rows.length ? 'No codes match' : 'No codes yet'}</p><p className="mx-auto mt-1 max-w-xs text-sm text-muted">{rows.length ? 'Try a different search.' : 'Create a code and choose Save to library. Make it dynamic to edit it later and see scans.'}</p>{!rows.length && <Link to="/app/create" className="btn-primary mt-4">Create your first code</Link>}</div>}
      {list.length > 0 && <ul className="card p-1.5">{list.map((r) => { const I = TYPE_ICON[(r.kind as QRType)] || Link2; return (
        <li key={r.id}><Link to={'/app/codes/' + r.id} className="flex items-center gap-3 rounded-2xl p-2.5 hover:bg-brand/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><I size={20} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{r.name}</span><span className="block truncate text-xs text-muted">{TYPE_LABEL[r.kind as QRType] || r.kind} · {r.is_dynamic ? 'Dynamic' : 'Static'}{r.status === 'paused' ? ' · Paused' : ''}</span></span>
          {r.is_dynamic && <span className="text-right"><span className="block font-bold tabular-nums">{r.scans ?? 0}</span><span className="text-xs text-muted">scans</span></span>}
        </Link></li>); })}</ul>}
    </div>
  );
}

export default function Library() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'history' ? 'history' : 'codes';
  const { history, openEntry } = useApp();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-end justify-between"><h1 className="text-2xl font-bold">Library</h1><Link to="/app/create" className="btn-primary min-h-[40px] px-4 text-sm"><Plus size={16} />New</Link></div>
      <Seg label="Library section" value={tab} onChange={(t) => setSp(t === 'history' ? { tab: 'history' } : {})} options={[{ k: 'codes', l: 'My codes' }, { k: 'history', l: 'On this device' }]} />
      {tab === 'codes' ? <Gate what="see your codes"><MyCodes /></Gate> : <HistoryPage history={history} open={openEntry} embedded />}
    </div>
  );
}
