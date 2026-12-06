import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ScanLine, QrCode, ChevronRight, BarChart3 } from 'lucide-react';
import { useApp } from './AppLayout';
import { useAuth } from '../lib/auth';
import { analytics, type Overview } from '../lib/api';
import { backendOn } from '../lib/env';
import type { Entry } from '../lib/payload';
import EntryRow from '../components/EntryRow';

function Recent({ title, items, empty, open }: { title: string; items: Entry[]; empty: string; open: (e: Entry) => void }) {
  return (<section><h2 className="mb-2 px-1 text-base font-bold">{title}</h2>{items.length ? <ul className="card p-1.5">{items.map((e) => <EntryRow key={e.id} e={e} onOpen={open} />)}</ul> : <p className="card px-4 py-5 text-sm text-muted">{empty}</p>}</section>);
}

export default function AppHome() {
  const { history, openEntry } = useApp();
  const { profile } = useAuth();
  const nav = useNavigate();
  const [ov, setOv] = useState<Overview | null>(null);
  useEffect(() => { if (profile) analytics(7).then(setOv).catch(() => {}); }, [profile]);
  const scanned = history.items.filter((e) => e.kind === 'scanned');
  const generated = history.items.filter((e) => e.kind === 'generated');
  const name = profile?.business_name || profile?.display_name;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex items-center gap-3">
        <img src="/logo.png" alt="" width={52} height={52} className="h-[52px] w-[52px] md:hidden" />
        <div><h1 className="text-2xl font-bold tracking-tight">{name ? `Hi, ${name}` : 'SIKANA'}</h1><p className="text-[15px] text-muted">Scan. Create. Connect.</p></div>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={() => nav('/app/scan')} className="flex items-center gap-4 rounded-3xl bg-brand p-5 text-left text-white shadow-[0_10px_28px_rgba(120,86,255,.35)] transition active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"><ScanLine size={30} /><span><span className="block text-lg font-bold">Scan</span><span className="text-sm text-white/80">QR codes and barcodes</span></span></button>
        <button onClick={() => nav('/app/create')} className="card flex items-center gap-4 p-5 text-left transition active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"><span className="text-brand"><QrCode size={30} /></span><span><span className="block text-lg font-bold">Create</span><span className="text-sm text-muted">QR codes and barcodes</span></span></button>
      </div>
      {backendOn && (profile ? (
        <Link to="/app/analytics" className="card flex items-center justify-between p-5 hover:border-brand"><span className="flex items-center gap-3"><BarChart3 className="text-brand" /><span><span className="block font-bold">{ov ? `${ov.scans} scans this week` : 'Your analytics'}</span><span className="text-sm text-muted">{ov ? `${ov.uniques} unique visitors` : 'See how your codes perform'}</span></span></span><ChevronRight className="text-muted" /></Link>
      ) : (
        <div className="card p-5"><p className="font-bold">Track your codes</p><p className="mt-1 text-sm text-muted">Create a free account to make editable codes and see who scans them.</p><div className="mt-3 flex gap-2"><Link to="/signup" className="btn-primary min-h-[42px] text-sm">Create account</Link><Link to="/login" className="btn-soft min-h-[42px] text-sm">Sign in</Link></div></div>
      ))}
      <Recent title="Recently scanned" items={scanned.slice(0, 3)} empty="Nothing scanned yet. Point your camera at a code, or upload an image." open={openEntry} />
      <Recent title="Recently created" items={generated.slice(0, 3)} empty="Need a QR? Make one. It shows up here once saved." open={openEntry} />
    </div>
  );
}
