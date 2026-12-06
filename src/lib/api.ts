import { supabase } from './supabase';
import { ENV } from './env';
import type { Profile } from './auth';

export interface QRRow {
  id: string; owner: string; name: string; kind: string; content: string | null; destination: string | null; is_dynamic: boolean;
  short_code: string | null; status: 'active' | 'paused'; design: Record<string, any>; campaign: string | null; created_at: string; updated_at: string;
  scans?: number; last_scan?: string | null;
}
export interface KN { k: string; n: number }
export interface Overview { scans: number; uniques: number; daily: { d: string; scans: number; uniques: number }[]; devices: KN[]; os: KN[]; countries: KN[]; referrers: KN[]; top: { id: string; name: string; n: number }[] }
export interface AdminOverview { users: { total: number; admin: number; business: number; personal: number; suspended: number; new_7d: number }; codes: { total: number; dynamic: number }; scans_30d: number }

const db = () => { if (!supabase) throw new Error('Accounts are not enabled on this site.'); return supabase; };
const ok = <T,>(r: { data: T | null; error: { message: string } | null }): T => { if (r.error) throw new Error(r.error.message); return r.data as T; };

export const encodedFor = (r: QRRow) => (r.is_dynamic ? `${ENV.redirectBase}/${r.short_code}` : r.content || '');

export const listCodes = async () => ok(await db().from('qr_codes_with_stats').select('*').order('created_at', { ascending: false })) as QRRow[];
export const getCode = async (id: string) => ok(await db().from('qr_codes_with_stats').select('*').eq('id', id).single()) as QRRow;
export const createCode = async (row: Pick<QRRow, 'name' | 'kind' | 'content' | 'destination' | 'is_dynamic' | 'design'> & { campaign?: string | null }) => {
  const { data: u } = await db().auth.getUser();
  return ok(await db().from('qr_codes').insert({ ...row, owner: u.user!.id }).select('*').single()) as QRRow;
};
export const updateCode = async (id: string, patch: Partial<Pick<QRRow, 'name' | 'destination' | 'status' | 'campaign' | 'design'>>) => ok(await db().from('qr_codes').update(patch).eq('id', id).select('*').single()) as QRRow;
export const deleteCode = async (id: string) => { const r = await db().from('qr_codes').delete().eq('id', id); if (r.error) throw new Error(r.error.message); };
export const analytics = async (days: number, qr?: string) => ok(await db().rpc('analytics_overview', { p_days: days, p_qr: qr ?? null })) as Overview;
export const adminOverview = async () => ok(await db().rpc('admin_overview')) as AdminOverview;
export const listUsers = async () => ok(await db().from('profiles').select('*').order('created_at', { ascending: false }).limit(300)) as Profile[];
export const updateUser = async (id: string, patch: Partial<Pick<Profile, 'role' | 'status'>>) => { const r = await db().from('profiles').update(patch).eq('id', id); if (r.error) throw new Error(r.error.message); };

export function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => { const s = String(c); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n');
}
