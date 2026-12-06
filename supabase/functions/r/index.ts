// Redirect + scan counter for dynamic QR codes.  GET /functions/v1/r/<short_code>
// Deploy:  supabase functions deploy r --no-verify-jwt
// Secrets: supabase secrets set SCAN_SALT="<long random string>"
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const SALT = Deno.env.get('SCAN_SALT') ?? 'change-me';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|curl|wget|headless/i;

const page = (title: string, body: string, status: number) =>
  new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content=noindex><title>${title}</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#F7F8FC;color:#111318"><main style="max-width:26rem;padding:1.5rem;text-align:center"><h1 style="font-size:1.4rem">${title}</h1><p style="color:#5B6070">${body}</p></main>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

function parseUA(ua: string) {
  const os = /android/i.test(ua) ? 'Android' : /iphone|ipad|ipod/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : /linux/i.test(ua) ? 'Linux' : 'Other';
  const device = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop';
  const browser = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Other';
  return { os, device, browser };
}

async function sha(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  const code = new URL(req.url).pathname.split('/').filter(Boolean).pop() ?? '';
  if (!/^[a-z0-9]{4,16}$/.test(code)) return page('Code not found', 'This QR code link isn’t valid.', 404);

  const { data: q } = await sb.from('qr_codes').select('id,destination,status,owner').eq('short_code', code).eq('is_dynamic', true).maybeSingle();
  if (!q || !/^https?:\/\//i.test(q.destination ?? '')) return page('Code not found', 'This QR code doesn’t exist or was deleted.', 404);

  const { data: owner } = await sb.from('profiles').select('status').eq('id', q.owner).maybeSingle();
  if (q.status !== 'active' || owner?.status !== 'active') return page('This code is paused', 'The owner has turned this QR code off for now.', 410);

  const ua = req.headers.get('user-agent') ?? '';
  if (!BOT.test(ua)) {
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
    const day = new Date().toISOString().slice(0, 10);
    let ref: string | null = null;
    try { const r = req.headers.get('referer'); if (r) ref = new URL(r).hostname; } catch { /* ignore */ }
    const log = (async () => {
      const visitor = await sha(`${SALT}|${day}|${ip}|${ua}`);        // salted and rotated daily; the IP itself is never stored
      await sb.from('scans').insert({ qr_id: q.id, visitor, ...parseUA(ua), country: req.headers.get('cf-ipcountry'), referrer: ref });
    })().catch(() => {});
    // @ts-ignore EdgeRuntime exists on Supabase Edge Functions
    if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(log); else await log;
  }
  return new Response(null, { status: 302, headers: { location: q.destination!, 'cache-control': 'no-store' } });
});
