# SIKANA

Scan. Create. Connect. A mobile-first PWA plus a public SEO site and a dashboard for signed-in users and businesses.

Stack: React + TypeScript + Tailwind + Vite, React Router, Supabase (auth, Postgres, one Edge Function), prerendered public pages.

## What is where
| Area | Where |
|---|---|
| Public SEO site (prerendered) | `src/public`, `src/lib/content.ts`, `src/lib/seo.ts`, `scripts/prerender.mjs` |
| Scanner, generators, history (works with no account) | `src/pages` |
| Signed-in app: library, dynamic codes, analytics, reports, admin | `src/app` |
| Database, roles, security rules, analytics SQL | `supabase/migrations/0001_init.sql` |
| Redirect + scan counter for dynamic codes | `supabase/functions/r/index.ts` |
| Config and secrets | `.env` (public values only), Supabase secrets (private values) |

## Run locally
    npm install
    npm run dev        # camera works on localhost
    npm run build      # builds the app, prerenders public pages, writes sitemap.xml + robots.txt
    npm run preview    # test the service worker and install flow

Without Supabase values in `.env`, the app runs as a local-only tool: scanning, creating and history work; account features show a notice.

## Turn on accounts, dynamic codes and analytics (Supabase)
1. Create a project at supabase.com. Copy the Project URL and the **anon** key into `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). The anon key is public by design; never put the service-role key in `.env`.
2. SQL editor: paste and run `supabase/migrations/0001_init.sql`.
3. Authentication > URL configuration: set Site URL to your domain and add `https://usesikana.vercel.app/app/**` to redirect URLs. Decide whether email confirmation is required.
4. Deploy the redirect function (needs the Supabase CLI):
       supabase login && supabase link --project-ref <ref>
       supabase secrets set SCAN_SALT="<long random string>"
       supabase functions deploy r --no-verify-jwt
   Dynamic codes then point at `https://<ref>.supabase.co/functions/v1/r/<code>`. For a short branded link, put a custom domain or proxy in front and set `VITE_REDIRECT_BASE`.
5. **The first account you create becomes the admin** (the main system user). Sign up with your own email first. Admins can change other users' roles and suspend accounts from `/app/admin`. Nobody can make themselves admin through the sign-up form.

## Roles
- **admin**: system owner. Sees platform totals and all users; can change roles and suspend accounts.
- **business**: business account with a business name; same tools, aimed at menus, reviews, campaigns and reports.
- **personal**: individual account.
Access is enforced in the database (row level security), not just in the interface.

## Deploy
Any static host with HTTPS. The build output in `dist/` includes rewrites for Netlify/Cloudflare (`_redirects`) and Vercel (`vercel.json`) so `/app/*`, `/login`, `/signup` and `/reset` use the app shell. Set the same `.env` values in the host's build settings, set `VITE_SITE_URL` to the final domain, then follow `docs/SEO.md`.

## PWA and install prompts
Manifest, service worker (offline shell, update prompt), install banner on every page where the app isn't installed (Android/Chrome install button; iOS Safari Add to Home Screen steps; dismissible for 7 days). Browsers do not allow forcing installation.

## Limits to know
- Camera needs HTTPS or localhost. Flashlight works on Chrome for Android, not iOS Safari. iOS installs only from Safari.
- Wi-Fi networks can't be joined by a browser; the app shows the details and copies the password.
- Link safety checks are on-device heuristics, not a guarantee. Short links can't be expanded without a server.
- Scan analytics exist only for dynamic codes. Country comes from a request header that may be missing; counts exclude common bots and link previews. Unique visitors are counted per day (salted hash, no IP stored).
- Offline: shell, scanning, creating, history. Account data, analytics and opening links need internet.
- Not built: billing/subscriptions, team members inside a business, bulk generation, API, hosted profile pages, Kinyarwanda/French translations.
