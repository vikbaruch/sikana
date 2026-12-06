import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileCode2, Pause, Play, Trash2, Save, FileSpreadsheet, Copy } from 'lucide-react';
import { analytics, deleteCode, encodedFor, getCode, toCsv, updateCode, type Overview, type QRRow } from '../lib/api';
import { buildQR, sizedSvg, svgToPng, DEFAULTS } from '../lib/qrRender';
import { download, copyText } from '../lib/util';
import { useToast } from '../lib/toast';
import Seg from '../components/Seg';
import { Bars, DailyChart, Kpi } from '../components/Charts';
import Gate from './Gate';

function Detail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [row, setRow] = useState<QRRow | null>(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState('');
  const [dest, setDest] = useState('');
  const [campaign, setCampaign] = useState('');
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [ov, setOv] = useState<Overview | null>(null);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { getCode(id!).then((r) => { setRow(r); setName(r.name); setDest(r.destination || ''); setCampaign(r.campaign || ''); }).catch((e) => setErr(e.message)); }, [id]);
  useEffect(() => { if (row?.is_dynamic) analytics(days, row.id).then(setOv).catch(() => {}); }, [row?.id, row?.is_dynamic, days]);

  const built = useMemo(() => { if (!row) return null; try { return buildQR(encodedFor(row), { ...DEFAULTS, ...row.design }); } catch { return null; } }, [row]);
  if (err) return <p role="alert" className="mx-auto max-w-md rounded-2xl bg-red-500/10 p-4 text-sm text-red-600">{err}</p>;
  if (!row) return <p className="py-20 text-center text-muted" role="status">Loading…</p>;

  const dirty = name !== row.name || (row.is_dynamic && dest !== (row.destination || '')) || campaign !== (row.campaign || '');
  const destOk = !row.is_dynamic || /^https?:\/\/\S+$/i.test(dest);
  const run = async (fn: () => Promise<void>) => { setBusy(true); try { await fn(); } catch (e: any) { toast(e.message || 'Something went wrong'); } setBusy(false); };
  const save = () => run(async () => { setRow(await updateCode(row.id, { name: name.trim() || row.name, campaign: campaign.trim() || null, ...(row.is_dynamic ? { destination: dest.trim() } : {}) })); toast('Saved'); });
  const toggle = () => run(async () => { const r = await updateCode(row.id, { status: row.status === 'active' ? 'paused' : 'active' }); setRow(r); toast(r.status === 'active' ? 'Code is active' : 'Code paused'); });
  const remove = () => run(async () => { await deleteCode(row.id); toast('Deleted'); nav('/app/library'); });
  const png = async () => { const b = await svgToPng(built!.svg, built!.w, built!.h, 1024); const u = URL.createObjectURL(b); download(u, `sikana-${row.name}.png`); setTimeout(() => URL.revokeObjectURL(u), 3000); };
  const svg = () => { const u = URL.createObjectURL(new Blob([sizedSvg(built!.svg, built!.w, built!.h, 1024)], { type: 'image/svg+xml' })); download(u, `sikana-${row.name}.svg`); setTimeout(() => URL.revokeObjectURL(u), 3000); };
  const csv = () => { if (!ov) return; const u = URL.createObjectURL(new Blob([toCsv([['Date', 'Scans', 'Unique visitors'], ...ov.daily.map((d) => [d.d, d.scans, d.uniques])])], { type: 'text/csv' })); download(u, `sikana-${row.name}-${days}d.csv`); setTimeout(() => URL.revokeObjectURL(u), 3000); };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/app/library" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft size={16} />Library</Link>
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="space-y-3">
          <div className="card p-3">{built ? <div role="img" aria-label="QR code" className="overflow-hidden rounded-2xl [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: built.svg }} /> : <p className="p-6 text-sm text-muted">Couldn’t draw this code.</p>}</div>
          <div className="grid grid-cols-2 gap-2"><button className="btn-primary" disabled={!built} onClick={png}><Download size={18} />PNG</button><button className="btn-primary" disabled={!built} onClick={svg}><FileCode2 size={18} />SVG</button></div>
          {row.is_dynamic && <button className="btn-soft w-full" onClick={async () => toast((await copyText(encodedFor(row))) ? 'Short link copied' : 'Copy failed')}><Copy size={18} />Copy short link</button>}
        </div>
        <div className="space-y-4">
          <div><h1 className="text-2xl font-bold">{row.name}</h1><p className="text-sm text-muted">{row.is_dynamic ? 'Dynamic code' : 'Static code'}{row.status === 'paused' ? ' · Paused' : ''}</p></div>
          <div className="card space-y-4 p-4">
            <div><label className="label" htmlFor="n">Name</label><input id="n" className="input" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label className="label" htmlFor="c">Campaign (optional)</label><input id="c" className="input" maxLength={60} placeholder="Spring promo" value={campaign} onChange={(e) => setCampaign(e.target.value)} /></div>
            {row.is_dynamic
              ? <div><label className="label" htmlFor="d">Destination</label><input id="d" type="url" className="input" value={dest} onChange={(e) => setDest(e.target.value)} /><p className={`mt-1 text-xs ${destOk ? 'text-muted' : 'text-red-600'}`}>{destOk ? 'The printed code stays the same. Changes apply immediately.' : 'Enter a full address starting with http:// or https://'}</p></div>
              : <p className="rounded-xl bg-brand/10 p-3 text-sm">This is a static code. Its content is built into the image, so it can’t be edited or tracked. Make a dynamic code if you need that.</p>}
            <button className="btn-primary w-full" disabled={!dirty || !destOk || busy} onClick={save}><Save size={18} />Save changes</button>
          </div>
          {row.is_dynamic && <button className="btn-soft w-full" disabled={busy} onClick={toggle}>{row.status === 'active' ? <><Pause size={18} />Pause this code</> : <><Play size={18} />Resume this code</>}</button>}
          {!sure ? <button className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-red-600" onClick={() => setSure(true)}><Trash2 size={16} />Delete code</button>
            : <div className="card flex items-center justify-between gap-3 p-3 text-sm"><span>Delete permanently{row.is_dynamic ? ' (printed copies will stop working)' : ''}?</span><span className="flex gap-2"><button className="rounded-xl px-3 py-2 font-semibold text-red-600" onClick={remove}>Delete</button><button className="rounded-xl px-3 py-2 text-muted" onClick={() => setSure(false)}>Cancel</button></span></div>}
        </div>
      </div>

      {row.is_dynamic && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Scans</h2><div className="flex items-center gap-2"><div className="w-52"><Seg<'7' | '30' | '90'> label="Range" value={String(days) as '7'} onChange={(v) => setDays(+v as 7)} options={[{ k: '7', l: '7 days' }, { k: '30', l: '30 days' }, { k: '90', l: '90 days' }]} /></div><button className="iconbtn" aria-label="Export CSV" onClick={csv} disabled={!ov}><FileSpreadsheet size={20} /></button></div></div>
          {!ov ? <p className="text-muted" role="status">Loading analytics…</p> : <>
            <div className="grid grid-cols-2 gap-3"><Kpi label="Total scans" value={ov.scans} /><Kpi label="Unique visitors" value={ov.uniques} hint="Counted per day" /></div>
            <DailyChart data={ov.daily} days={days} />
            <div className="grid gap-3 sm:grid-cols-2"><Bars title="Devices" rows={ov.devices} /><Bars title="Operating systems" rows={ov.os} /><Bars title="Countries" rows={ov.countries} /><Bars title="Referrers" rows={ov.referrers} /></div>
            {!ov.scans && <p className="text-sm text-muted">No scans yet. Scan the code with your phone to test it. Link previews and bots are not counted.</p>}</>}
        </section>
      )}
    </div>
  );
}
export default function CodeDetail() { return <Gate what="view this code"><Detail /></Gate>; }
