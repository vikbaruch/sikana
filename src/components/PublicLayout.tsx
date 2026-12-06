import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useSeo } from '../lib/useSeo';
import { useAuth } from '../lib/auth';
import InstallBanner from './InstallBanner';
import ConsentBanner from './ConsentBanner';

const LINKS: [string, string][] = [['/qr-code-scanner', 'Scanner'], ['/qr-code-generator', 'Generator'], ['/barcode-generator', 'Barcodes'], ['/business', 'Business'], ['/learn', 'Learn']];

export default function PublicLayout() {
  useSeo();
  const { profile } = useAuth();
  const cls = ({ isActive }: { isActive: boolean }) => `rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-brand/10 ${isActive ? 'text-brand' : 'text-ink'}`;
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 md:px-8">
          <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight"><img src="/logo.png" alt="" width={34} height={34} className="h-[34px] w-[34px]" />SIKANA</Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">{LINKS.map(([to, l]) => <NavLink key={to} to={to} className={cls}>{l}</NavLink>)}</nav>
          <div className="flex items-center gap-2">
            {profile ? <Link to="/app/library" className="btn-primary min-h-[40px] px-4 text-sm">Dashboard</Link>
              : <><Link to="/login" className="hidden px-3 text-sm font-semibold sm:block">Sign in</Link><Link to="/app/scan" className="btn-primary min-h-[40px] px-4 text-sm">Open app</Link></>}
            <details className="relative md:hidden">
              <summary className="iconbtn list-none" aria-label="Menu"><Menu size={22} /></summary>
              <div className="absolute right-0 top-12 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl">
                {LINKS.map(([to, l]) => <Link key={to} to={to} className="block rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-brand/10">{l}</Link>)}
                <Link to="/faq" className="block rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-brand/10">FAQ</Link>
                {!profile && <Link to="/login" className="block rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-brand/10">Sign in</Link>}
              </div>
            </details>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none"><Outlet /></main>
      <footer className="mt-16 border-t border-line">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 text-sm md:grid-cols-4 md:px-8">
          <div><p className="font-bold">SIKANA</p><p className="mt-2 text-muted">Scan. Create. Connect.<br />Built with Rwanda in mind, designed for everyone.</p></div>
          <FooterCol title="Tools" links={[['/qr-code-scanner', 'QR code scanner'], ['/qr-code-generator', 'QR code generator'], ['/barcode-scanner', 'Barcode scanner'], ['/barcode-generator', 'Barcode generator'], ['/wifi-qr-code-generator', 'Wi-Fi QR code']]} />
          <FooterCol title="Learn" links={[['/learn', 'Guides'], ['/faq', 'FAQ'], ['/business', 'For business'], ['/learn/are-qr-codes-safe', 'Are QR codes safe?']]} />
          <FooterCol title="Company" links={[['/about', 'About'], ['/privacy', 'Privacy'], ['/badge', 'Link to SIKANA'], ['/login', 'Sign in']]} />
        </div>
      </footer>
      <InstallBanner />
      <ConsentBanner />
    </div>
  );
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return <div><p className="font-semibold">{title}</p><ul className="mt-2 space-y-1.5">{links.map(([to, l]) => <li key={to}><Link to={to} className="text-muted hover:text-brand">{l}</Link></li>)}</ul></div>;
}
