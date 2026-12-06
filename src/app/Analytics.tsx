import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { analytics, toCsv, type Overview } from '../lib/api';
import { useAuth } from '../lib/auth';
import { download } from '../lib/util';
import Seg from '../components/Seg';
import { Bars, DailyChart, Kpi } from '../components/Charts';
import Gate from './Gate';

function Dash() {
  const { profile } = useAuth();
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [ov, setOv] = useState<Overview | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { setOv(null); analytics(days).then(setOv).catch((e) => setErr(e.message)); }, [days]);
  const csv = () => {
    if (!ov) return;
    const rows: (string | number)[][] = [['SIKANA report', profile?.business_name || profile?.display_name || '', `Last ${days} days`, new Date().toISOString().slice(0, 10)], [], ['Date', 'Scans', 'Unique visitors'], ...ov.daily.map((d) => [d.d, d.scans, d.uniques]), [], ['Code', 'Scans'], ...ov.top.map((t) => [t.name, t.n]), [], ['Device', 'Scans'], ...ov.devices.map((x) => [x.k, x.n]), [], ['Country', 'Scans'], ...ov.countries.map((x) => [x.k, x.n])];
    const u = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv' })); download(u, `sikana-report-${days}d.csv`); setTimeout(() => URL.revokeObjectURL(u), 3000);
  };
  const avg = ov ? (ov.scans / days).toFixed(1) : '0';
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Analytics</h1>
        <div className="flex items-center gap-2"><div className="w-52"><Seg<'7' | '30' | '90'> label="Range" value={String(days) as '7'} onChange={(v) => setDays(+v as 7)} options={[{ k: '7', l: '7 days' }, { k: '30', l: '30 days' }, { k: '90', l: '90 days' }]} /></div>
          <button className="iconbtn" aria-label="Export CSV" onClick={csv} disabled={!ov}><FileSpreadsheet size={20} /></button><button className="iconbtn" aria-label="Print or save as PDF" onClick={() => window.print()} disabled={!ov}><Printer size={20} /></button></div></div>
      <div className="hidden print:block"><h1 className="text-2xl font-bold">SIKANA scan report</h1><p>{profile?.business_name || profile?.display_name} · last {days} days · {new Date().toLocaleDateString()}</p></div>
      {err && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{err}</p>}
      {!ov && !err && <p className="py-10 text-center text-muted" role="status">Loading analytics…</p>}
      {ov && <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Kpi label="Total scans" value={ov.scans} /><Kpi label="Unique visitors" value={ov.uniques} hint="Counted per day" /><Kpi label="Average per day" value={avg} /></div>
        <DailyChart data={ov.daily} days={days} />
        <section className="card p-4"><h2 className="mb-2 font-semibold">Top codes</h2>{ov.top.length ? <ul className="divide-y divide-line">{ov.top.map((t) => <li key={t.id}><Link to={'/app/codes/' + t.id} className="flex items-center justify-between py-2.5 hover:text-brand"><span className="truncate">{t.name}</span><span className="font-bold tabular-nums">{t.n}</span></Link></li>)}</ul> : <p className="text-sm text-muted">No scans in this period. Dynamic codes record scans; static codes can’t be tracked.</p>}</section>
        <div className="grid gap-3 sm:grid-cols-2"><Bars title="Devices" rows={ov.devices} /><Bars title="Operating systems" rows={ov.os} /><Bars title="Countries" rows={ov.countries} /><Bars title="Referrers" rows={ov.referrers} /></div></>}
    </div>
  );
}
export default function Analytics() { return <Gate what="see analytics"><Dash /></Gate>; }
