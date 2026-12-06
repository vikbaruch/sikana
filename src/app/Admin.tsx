import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminOverview, listUsers, updateUser, type AdminOverview } from '../lib/api';
import { useAuth, type Profile, type Role } from '../lib/auth';
import { Kpi } from '../components/Charts';
import { useToast } from '../lib/toast';
import Gate from './Gate';

function Console() {
  const { userId } = useAuth();
  const toast = useToast();
  const [ov, setOv] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const load = () => { adminOverview().then(setOv).catch((e) => setErr(e.message)); listUsers().then(setUsers).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  const change = async (u: Profile, patch: Partial<Pick<Profile, 'role' | 'status'>>) => { try { await updateUser(u.id, patch); toast('Updated'); load(); } catch (e: any) { toast(e.message); } };
  const needle = q.trim().toLowerCase();
  const list = users.filter((u) => !needle || `${u.email} ${u.display_name} ${u.business_name}`.toLowerCase().includes(needle));
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">Admin</h1>
      {err && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{err}</p>}
      {ov && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Kpi label="Users" value={ov.users.total} hint={`${ov.users.new_7d} new this week`} /><Kpi label="Businesses" value={ov.users.business} /><Kpi label="Codes" value={ov.codes.total} hint={`${ov.codes.dynamic} dynamic`} /><Kpi label="Scans, 30 days" value={ov.scans_30d} /></div>}
      <div className="relative"><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type="search" aria-label="Search users" className="input pl-11" placeholder="Search by name, email or business" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <ul className="space-y-2">{list.map((u) => (
        <li key={u.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0"><p className="truncate font-semibold">{u.business_name || u.display_name || u.email}{u.status === 'suspended' && <span className="ml-2 rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-600">Suspended</span>}</p><p className="truncate text-sm text-muted">{u.email} · joined {new Date(u.created_at).toLocaleDateString()}</p></div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={'r' + u.id}>Role for {u.email}</label>
            <select id={'r' + u.id} className="input min-h-[40px] w-auto py-0 text-sm" value={u.role} disabled={u.id === userId} onChange={(e) => change(u, { role: e.target.value as Role })}><option value="personal">Personal</option><option value="business">Business</option><option value="admin">Admin</option></select>
            <button className="btn-soft min-h-[40px] px-3 text-sm" disabled={u.id === userId} onClick={() => change(u, { status: u.status === 'active' ? 'suspended' : 'active' })}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
          </div>
        </li>))}</ul>
      {!list.length && <p className="text-center text-muted">No users found.</p>}
      <p className="text-xs text-muted">Suspended users can’t create codes and their dynamic codes stop redirecting. You can’t change your own role here.</p>
    </div>
  );
}
export default function Admin() { return <Gate role="admin" what="open the admin console"><Console /></Gate>; }
