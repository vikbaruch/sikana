const e = import.meta.env;
const trim = (s: string) => (s || '').replace(/\/$/, '');
export const ENV = {
  siteUrl: trim(e.VITE_SITE_URL || 'http://localhost:4173'),
  supabaseUrl: trim(e.VITE_SUPABASE_URL || ''),
  supabaseAnon: (e.VITE_SUPABASE_ANON_KEY || '') as string,
  redirectBase: trim(e.VITE_REDIRECT_BASE || (e.VITE_SUPABASE_URL ? trim(e.VITE_SUPABASE_URL) + '/functions/v1/r' : '')),
  gaId: (e.VITE_GA_ID || '') as string,
  clarityId: (e.VITE_CLARITY_ID || '') as string,
  contactEmail: (e.VITE_CONTACT_EMAIL || '') as string,
};
export const backendOn = !!(ENV.supabaseUrl && ENV.supabaseAnon);
