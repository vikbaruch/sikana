import { createClient } from '@supabase/supabase-js';
import { ENV, backendOn } from './env';

// Created only in the browser, and only when the env vars are set. Without them the app runs as a local-only tool.
export const supabase = typeof window !== 'undefined' && backendOn
  ? createClient(ENV.supabaseUrl, ENV.supabaseAnon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
