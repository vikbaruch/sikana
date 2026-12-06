import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { ENV } from './env';

export type Role = 'admin' | 'business' | 'personal';
export interface Profile { id: string; email: string | null; display_name: string | null; role: Role; business_name: string | null; status: 'active' | 'suspended'; created_at: string }
interface Ctx {
  ready: boolean; userId: string | null; profile: Profile | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (o: { email: string; password: string; name: string; type: 'personal' | 'business'; business: string }) => Promise<{ error?: string; needsConfirm?: boolean }>;
  signOut: () => Promise<void>;
  reset: (email: string) => Promise<string | null>;
  updateProfile: (p: Partial<Pick<Profile, 'display_name' | 'business_name'>>) => Promise<string | null>;
}
const AuthCtx = createContext<Ctx>({ ready: true, userId: null, profile: null, signIn: async () => 'Accounts are not enabled', signUp: async () => ({ error: 'Accounts are not enabled' }), signOut: async () => {}, reset: async () => 'Accounts are not enabled', updateProfile: async () => 'Accounts are not enabled' });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabase);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const load = useCallback(async (id: string | null) => {
    setUserId(id);
    if (!supabase || !id) { setProfile(null); return; }
    const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    setProfile((data as Profile) ?? null);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null)).finally(() => setReady(true));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { load(s?.user.id ?? null); });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const value = useMemo<Ctx>(() => ({
    ready, userId, profile,
    signIn: async (email, password) => (await supabase!.auth.signInWithPassword({ email, password })).error?.message ?? null,
    signUp: async ({ email, password, name, type, business }) => {
      const { data, error } = await supabase!.auth.signUp({ email, password, options: { emailRedirectTo: ENV.siteUrl + '/app', data: { display_name: name, account_type: type, business_name: business } } });
      return error ? { error: error.message } : { needsConfirm: !data.session };
    },
    signOut: async () => { await supabase?.auth.signOut(); },
    reset: async (email) => (await supabase!.auth.resetPasswordForEmail(email, { redirectTo: ENV.siteUrl + '/app/settings' })).error?.message ?? null,
    updateProfile: async (p) => {
      if (!supabase || !userId) return 'Not signed in';
      const { error } = await supabase.from('profiles').update(p).eq('id', userId);
      if (!error) await load(userId);
      return error?.message ?? null;
    },
  }), [ready, userId, profile, load]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
