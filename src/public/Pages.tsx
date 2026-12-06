import { lazy, Suspense, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ScanLine, QrCode, Palette, Store, BarChart3, ShieldCheck, ArrowRight, Copy } from 'lucide-react';
import { ARTICLES, FAQS, TOOL_PAGES, type Block } from '../lib/content';
import { buildQR, DEFAULTS } from '../lib/qrRender';
import { ENV, backendOn } from '../lib/env';
import { useAuth } from '../lib/auth';
import { useSeo } from '../lib/useSeo';
import { useInstall } from '../lib/pwa';
import { copyText } from '../lib/util';
import ClientOnly from '../components/ClientOnly';

const ToolHost = lazy(() => import('../components/ToolHost'));
const Wrap = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`mx-auto w-full max-w-5xl px-4 md:px-8 ${className}`}>{children}</div>;
const FaqList = ({ idx }: { idx: number[] }) => <div className="divide-y divide-line rounded-3xl border border-line bg-surface">{idx.map((i) => <details key={i} className="group px-5 py-4"><summary className="cursor-pointer list-none font-semibold marker:hidden">{FAQS[i].q}</summary><p className="mt-2 text-[15px] leading-relaxed text-muted">{FAQS[i].a}</p></details>)}</div>;
const Cta = ({ to, children, soft }: { to: string; children: ReactNode; soft?: boolean }) => <Link to={to} className={soft ? 'btn-soft' : 'btn-primary'}>{children}</Link>;

export function Landing() {
  const inst = useInstall();
  const qr = useMemo(() => { try { return buildQR(ENV.siteUrl, { ...DEFAULTS, dots: 'rounded', fg: '#111318', fg2: '#7856FF', frame: 'label', label: 'Scan me' }).svg; } catch { return ''; } }, []);
  const feats = [
    [ScanLine, 'Scan with confidence', 'Camera or image upload. See where a link goes and spot warning signs before you open it.', '/qr-code-scanner'],
    [QrCode, 'QR codes and barcodes', 'Links, Wi-Fi, WhatsApp, contacts, Code 128, EAN-13 and more. Download PNG or SVG.', '/qr-code-generator'],
    [Palette, 'Codes that look like you', 'Shapes, gradients, your logo in the middle, and frames like “Scan for menu”.', '/qr-code-generator'],
    [Store, 'Business kits', 'Menu, WhatsApp chat, Google review, event and contact codes, ready in a minute.', '/business'],
    [BarChart3, 'Edit and track', 'Dynamic codes you can redirect or pause, with scans by day, device and country.', '/business'],
    [ShieldCheck, 'Private by design', 'No account to scan. Scans stay on your device. No selling data, ever.', '/privacy'],
  ] as const;
  return (
    <>
      <Wrap className="grid items-center gap-10 pb-6 pt-10 md:grid-cols-[1.2fr_1fr] md:pt-16">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">Scan. Create. Connect.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">SIKANA reads QR codes and barcodes and makes your own. No account to scan. Sign in only when you want codes you can edit and track.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Cta to="/app/scan"><ScanLine size={18} />Open the scanner</Cta><Cta to="/app/create" soft><QrCode size={18} />Create a QR code</Cta></div>
          <ClientOnly>{inst.can && !inst.standalone && <button className="mt-3 text-sm font-semibold text-brand underline" onClick={inst.install}>Install the app</button>}</ClientOnly>
        </div>
        <div className="mx-auto w-full max-w-[18rem] rounded-[2rem] border border-line bg-surface p-4 shadow-xl" aria-hidden dangerouslySetInnerHTML={{ __html: qr }} />
      </Wrap>
      <Wrap className="mt-14">
        <h2 className="text-2xl font-bold md:text-3xl">Everything you need around a code</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{feats.map(([I, t, d, to]) => (
          <li key={t}><Link to={to} className="card block h-full p-5 transition hover:border-brand"><I className="text-brand" size={26} /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-[15px] text-muted">{d}</p></Link></li>))}</ul>
      </Wrap>
      <Wrap className="mt-14"><div className="rounded-[2rem] bg-brand p-8 text-white md:p-12"><h2 className="text-2xl font-bold md:text-3xl">Running a business?</h2><p className="mt-2 max-w-xl text-white/85">Print a menu code once and update the link whenever prices change. See which codes get scanned.</p><Link to="/business" className="btn mt-5 bg-white text-brand">See business tools <ArrowRight size={18} /></Link></div></Wrap>
      <Wrap className="mt-14"><h2 className="text-2xl font-bold">Learn the basics</h2><ul className="mt-4 grid gap-2 sm:grid-cols-2">{ARTICLES.slice(0, 4).map((a) => <li key={a.slug}><Link to={'/learn/' + a.slug} className="card block p-4 font-semibold hover:border-brand">{a.title}</Link></li>)}</ul></Wrap>
      <Wrap className="mt-14"><h2 className="mb-4 text-2xl font-bold">Common questions</h2><FaqList idx={[0, 2, 4, 9, 11]} /><p className="mt-3"><Link to="/faq" className="font-semibold text-brand underline">All questions</Link></p></Wrap>
    </>
  );
}

export function ToolPage({ path }: { path: string }) {
  const t = TOOL_PAGES.find((x) => x.path === path)!;
  return (
    <Wrap className="pt-8 md:pt-12">
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">{t.h1}</h1>
      <p className="mt-3 max-w-3xl text-lg text-muted">{t.answer}</p>
      <div className="mt-8"><ClientOnly fallback={<div className="card grid h-72 place-items-center text-sm text-muted">Loading tool…</div>}><Suspense fallback={<div className="card grid h-72 place-items-center text-sm text-muted">Loading tool…</div>}><ToolHost tool={t.tool} /></Suspense></ClientOnly></div>
      <section className="mt-12 max-w-3xl"><h2 className="text-2xl font-bold">{t.stepsTitle}</h2><ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-relaxed">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol></section>
      <section className="mt-12 max-w-3xl"><h2 className="mb-4 text-2xl font-bold">Questions</h2><FaqList idx={t.faq} /></section>
      <section className="mt-12"><h2 className="text-xl font-bold">Related</h2><ul className="mt-3 flex flex-wrap gap-2">{t.related.map((r) => <li key={r}><Link to={r} className="btn-soft min-h-[40px] text-sm">{TOOL_PAGES.find((x) => x.path === r)?.h1 ?? ARTICLES.find((a) => '/learn/' + a.slug === r)?.title ?? 'Business tools'}</Link></li>)}</ul></section>
    </Wrap>
  );
}

export function Business() {
  const kits = [['Restaurant menu', 'Link to your menu and change it without reprinting.'], ['WhatsApp chat', 'One scan opens a chat with your business.'], ['Google review', 'Send happy customers straight to your review page.'], ['Event info', 'Details, map and registration in one code.'], ['Pay or donate', 'Point to a payment link from your provider.'], ['Business contact', 'Let people save your contact card in one tap.']];
  return (
    <Wrap className="pt-8 md:pt-12">
      <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">QR codes for business</h1>
      <p className="mt-3 max-w-3xl text-lg text-muted">Print a code once and keep it working. SIKANA gives shops, restaurants, salons and event organisers ready-made QR kits, editable dynamic codes and simple scan reports.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Cta to="/signup">Create a business account</Cta><Cta to="/qr-code-generator" soft>Try the generator free</Cta></div>
      <h2 className="mt-12 text-2xl font-bold">Business kits</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{kits.map(([t, d]) => <li key={t} className="card p-5"><h3 className="font-bold">{t}</h3><p className="mt-1 text-[15px] text-muted">{d}</p></li>)}</ul>
      <h2 className="mt-12 text-2xl font-bold">Dynamic codes and analytics</h2>
      <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-6 text-[15px] leading-relaxed"><li>Change where a printed code points, any time.</li><li>Pause a code during a closure or when a campaign ends.</li><li>Total and unique scans by day, device, operating system and country.</li><li>Export CSV or print a report for your team.</li><li>Privacy first: no IP addresses and no names are stored about the people who scan.</li></ul>
      <p className="mt-4 max-w-3xl text-sm text-muted">Read more in <Link className="text-brand underline" to="/learn/static-vs-dynamic-qr-codes">static vs dynamic QR codes</Link> and <Link className="text-brand underline" to="/learn/qr-codes-for-small-businesses-in-rwanda">QR codes for small businesses in Rwanda</Link>.</p>
    </Wrap>
  );
}

export function LearnIndex() {
  return <Wrap className="pt-8 md:pt-12"><h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">Guides</h1><p className="mt-3 max-w-2xl text-lg text-muted">Plain answers about QR codes and barcodes.</p>
    <ul className="mt-8 grid gap-3 md:grid-cols-2">{ARTICLES.map((a) => <li key={a.slug}><Link to={'/learn/' + a.slug} className="card block h-full p-5 hover:border-brand"><h2 className="font-bold">{a.title}</h2><p className="mt-1 text-[15px] text-muted">{a.summary}</p></Link></li>)}</ul></Wrap>;
}

const Blocks = ({ blocks }: { blocks: Block[] }) => <>{blocks.map((b, i) => <section key={i} className="mt-6">{b.h && <h2 className="text-xl font-bold">{b.h}</h2>}{b.p?.map((p) => <p key={p} className="mt-2 text-[16px] leading-relaxed">{p}</p>)}{b.ul && <ul className="mt-2 list-disc space-y-1 pl-6 text-[16px] leading-relaxed">{b.ul.map((u) => <li key={u}>{u}</li>)}</ul>}</section>)}</>;

export function ArticlePage() {
  const { slug } = useParams();
  const a = ARTICLES.find((x) => x.slug === slug);
  useSeo(a ? undefined : { title: 'Page not found | SIKANA', noindex: true });
  if (!a) return <NotFound />;
  return (
    <Wrap className="pt-8 md:pt-12"><article className="max-w-3xl">
      <p className="text-sm"><Link to="/learn" className="text-brand underline">Guides</Link></p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">{a.title}</h1>
      <p className="mt-4 rounded-2xl bg-brand/10 p-4 text-[16px] font-medium">{a.summary}</p>
      <Blocks blocks={a.blocks} />
      <p className="mt-8 text-sm text-muted">Last updated {a.updated}</p>
      {a.cta && <div className="mt-6"><Cta to={a.cta.to}>{a.cta.label}<ArrowRight size={18} /></Cta></div>}
      <h2 className="mt-12 text-lg font-bold">More guides</h2><ul className="mt-2 space-y-1">{ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 4).map((x) => <li key={x.slug}><Link className="text-brand underline" to={'/learn/' + x.slug}>{x.title}</Link></li>)}</ul>
    </article></Wrap>
  );
}

export const FaqPage = () => <Wrap className="pt-8 md:pt-12"><h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">Frequently asked questions</h1><div className="mt-8 max-w-3xl"><FaqList idx={FAQS.map((_, i) => i)} /></div></Wrap>;

export const AboutPage = () => (
  <Wrap className="pt-8 md:pt-12"><div className="max-w-3xl"><h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">About SIKANA</h1>
    <p className="mt-4 text-lg leading-relaxed">SIKANA is an everyday scanning and code utility. It scans QR codes and barcodes, creates them, and helps businesses keep their printed codes working.</p>
    <p className="mt-4 leading-relaxed text-muted">It is built with Rwanda in mind: fast on entry-level phones, light on data, and useful to small businesses that need a menu, a WhatsApp link or a review code without technical help. It is designed for everyone, anywhere.</p>
    <h2 className="mt-8 text-xl font-bold">What we hold ourselves to</h2><ul className="mt-2 list-disc space-y-1 pl-6"><li>Scanning stays free and needs no account.</li><li>No selling or sharing of scan data.</li><li>Honest limits: we tell you what a safety check can and cannot do.</li></ul></div></Wrap>
);

export const PrivacyPage = () => (
  <Wrap className="pt-8 md:pt-12"><div className="max-w-3xl space-y-4 leading-relaxed"><h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">Privacy</h1>
    <h2 className="pt-4 text-xl font-bold">Without an account</h2><p>Scanning, barcodes and static QR codes work entirely in your browser. Camera frames and images are processed on your device and are not uploaded. History is stored in your browser only, so clearing browser data removes it.</p>
    <h2 className="pt-4 text-xl font-bold">With an account</h2><p>We store your email, name, account type (personal or business), and the codes you save. Passwords are handled by our authentication provider and are never visible to us.</p>
    <h2 className="pt-4 text-xl font-bold">Scans of dynamic codes</h2><p>When someone scans a dynamic code, we record the time, device type, operating system, browser, approximate country (when available), the referring site, and a visitor identifier that is salted and changes daily so unique scans can be counted. We do not store IP addresses, names or exact locations.</p>
    <h2 className="pt-4 text-xl font-bold">Analytics</h2><p>Optional usage analytics load only if you accept the banner. We never send what you scan or create.</p>
    <h2 className="pt-4 text-xl font-bold">Link safety checks</h2><p>They run on your device and look for common warning signs. They cannot prove that a site is safe.</p>
    {ENV.contactEmail && <p>Questions: <a className="text-brand underline" href={`mailto:${ENV.contactEmail}`}>{ENV.contactEmail}</a></p>}</div></Wrap>
);

export function BadgePage() {
  const [done, setDone] = useState(false);
  const html = `<a href="${ENV.siteUrl}/" rel="noopener"><img src="${ENV.siteUrl}/badge.svg" alt="Made with SIKANA" width="180" height="48"></a>`;
  return (
    <Wrap className="pt-8 md:pt-12"><div className="max-w-3xl"><h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">Link to SIKANA</h1>
      <p className="mt-3 text-lg text-muted">If you recommend SIKANA on your site, newsletter or documents, here is a badge and link text you can use.</p>
      <img src="/badge.svg" alt="Made with SIKANA" width={180} height={48} className="mt-6" />
      <pre className="card mt-4 overflow-x-auto whitespace-pre-wrap break-all p-4 text-sm">{html}</pre>
      <button className="btn-soft mt-3" onClick={async () => { await copyText(html); setDone(true); }}><Copy size={18} />{done ? 'Copied' : 'Copy HTML'}</button>
      <h2 className="mt-8 text-xl font-bold">Link text ideas</h2><ul className="mt-2 list-disc space-y-1 pl-6"><li><Link className="text-brand underline" to="/qr-code-generator">Free QR code generator</Link></li><li><Link className="text-brand underline" to="/qr-code-scanner">Online QR code scanner</Link></li><li><Link className="text-brand underline" to="/barcode-generator">Barcode generator</Link></li></ul></div></Wrap>
  );
}

export function NotFound() {
  useSeo({ title: 'Page not found | SIKANA', noindex: true });
  return <Wrap className="py-20 text-center"><h1 className="text-4xl font-extrabold">Page not found</h1><p className="mt-3 text-muted">That page doesn’t exist, or it moved.</p><div className="mt-6 flex justify-center gap-3"><Cta to="/">Home</Cta><Cta to="/app/scan" soft>Open scanner</Cta></div></Wrap>;
}

export function AuthPage({ mode }: { mode: 'login' | 'signup' | 'reset' }) {
  useSeo({ title: (mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Reset password') + ' | SIKANA', noindex: true });
  const { signIn, signUp, reset, profile } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '', name: '', type: 'personal' as 'personal' | 'business', business: '' });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (profile) return <Navigate to="/app/library" replace />;
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    if (mode === 'login') { const err = await signIn(f.email, f.password); if (err) setMsg({ ok: false, t: err }); else nav('/app/library'); }
    else if (mode === 'signup') {
      const r = await signUp(f);
      if (r.error) setMsg({ ok: false, t: r.error }); else if (r.needsConfirm) setMsg({ ok: true, t: 'Check your email to confirm your account, then sign in.' }); else nav('/app/library');
    } else { const err = await reset(f.email); setMsg(err ? { ok: false, t: err } : { ok: true, t: 'If that email has an account, a reset link is on its way.' }); }
    setBusy(false);
  };
  return (
    <Wrap className="py-10"><div className="mx-auto max-w-md">
      <h1 className="text-3xl font-extrabold tracking-tight">{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset your password'}</h1>
      {!backendOn ? <p className="mt-4 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">Accounts aren’t enabled on this site yet. You can still scan and create codes without one.</p> : (
        <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
          {mode === 'signup' && <>
            <fieldset><legend className="label">Account type</legend><div className="grid grid-cols-2 gap-2">{(['personal', 'business'] as const).map((t) => <label key={t} className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-2xl border text-sm font-semibold capitalize ${f.type === t ? 'border-brand bg-brand text-white' : 'border-line'}`}><input type="radio" name="type" className="sr-only" checked={f.type === t} onChange={() => set('type', t)} />{t}</label>)}</div></fieldset>
            <div><label className="label" htmlFor="name">Your name</label><input id="name" className="input" autoComplete="name" required value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
            {f.type === 'business' && <div><label className="label" htmlFor="biz">Business name</label><input id="biz" className="input" autoComplete="organization" required value={f.business} onChange={(e) => set('business', e.target.value)} /></div>}
          </>}
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" autoComplete="email" required value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
          {mode !== 'reset' && <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={f.password} onChange={(e) => set('password', e.target.value)} />{mode === 'signup' && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}</div>}
          {msg && <p role="alert" className={`rounded-xl px-3 py-2 text-sm ${msg.ok ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-red-500/10 text-red-600'}`}>{msg.t}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</button>
        </form>)}
      <p className="mt-4 space-x-3 text-center text-sm text-muted">{mode !== 'login' && <Link className="text-brand underline" to="/login">Sign in</Link>}{mode !== 'signup' && <Link className="text-brand underline" to="/signup">Create account</Link>}{mode === 'login' && <Link className="text-brand underline" to="/reset">Forgot password?</Link>}</p>
    </div></Wrap>
  );
}
