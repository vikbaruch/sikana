import type { KN } from '../lib/api';

export function Kpi({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <div className="card p-4"><p className="text-sm text-muted">{label}</p><p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>{hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}</div>;
}

/** Daily bars, filling missing days with zero. Accessible: values are listed in a visually hidden table. */
export function DailyChart({ data, days }: { data: { d: string; scans: number }[]; days: number }) {
  const map = new Map(data.map((x) => [x.d, x.scans]));
  const series = Array.from({ length: days }, (_, i) => { const d = new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10); return { d, n: map.get(d) || 0 }; });
  const max = Math.max(1, ...series.map((s) => s.n));
  const W = 600, H = 160, bw = W / days;
  return (
    <div className="card p-4">
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="h-auto w-full" role="img" aria-label={`Scans per day for the last ${days} days`}>
        {[0, 0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={H - H * f} y2={H - H * f} stroke="var(--line)" />)}
        {series.map((s, i) => { const h = (s.n / max) * (H - 6); return <rect key={s.d} x={i * bw + bw * 0.15} y={H - h} width={bw * 0.7} height={Math.max(h, s.n ? 2 : 0)} rx={Math.min(3, bw * 0.3)} fill="#7856FF"><title>{`${s.d}: ${s.n}`}</title></rect>; })}
        <text x="0" y={H + 16} fontSize="11" fill="var(--muted)">{series[0].d.slice(5)}</text>
        <text x={W} y={H + 16} fontSize="11" textAnchor="end" fill="var(--muted)">{series[series.length - 1].d.slice(5)}</text>
        <text x={W} y="12" fontSize="11" textAnchor="end" fill="var(--muted)">peak {max}</text>
      </svg>
      <table className="sr-only"><caption>Scans per day</caption><tbody>{series.filter((s) => s.n).map((s) => <tr key={s.d}><th>{s.d}</th><td>{s.n}</td></tr>)}</tbody></table>
    </div>
  );
}

export function Bars({ title, rows }: { title: string; rows: KN[] }) {
  const total = rows.reduce((a, r) => a + r.n, 0) || 1;
  return (
    <section className="card p-4">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {rows.length ? <ul className="space-y-2.5">{rows.slice(0, 6).map((r) => (
        <li key={r.k}><div className="mb-1 flex justify-between text-sm"><span className="truncate">{r.k}</span><span className="tabular-nums text-muted">{r.n} · {Math.round((r.n / total) * 100)}%</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-brand/10"><div className="h-full rounded-full bg-brand" style={{ width: `${(r.n / total) * 100}%` }} /></div></li>))}</ul>
        : <p className="text-sm text-muted">No data yet.</p>}
    </section>
  );
}
