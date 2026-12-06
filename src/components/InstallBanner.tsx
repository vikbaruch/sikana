import { useEffect, useState } from 'react';
import { Download, Share, X, SquarePlus } from 'lucide-react';
import { useInstall } from '../lib/pwa';
import { useConsent } from '../lib/analytics';

const KEY = 'sikana.installDismissed';
const SNOOZE = 7 * 864e5;

/** Dismissible "install the app" prompt, shown anywhere the app is not installed. Browsers don't allow forcing installation. */
export default function InstallBanner({ aboveNav = false }: { aboveNav?: boolean }) {
  const inst = useInstall();
  const consent = useConsent();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!inst.mounted || inst.standalone) return;
    let last = 0; try { last = +(localStorage.getItem(KEY) || 0); } catch { /* ignore */ }
    if (Date.now() - last < SNOOZE) return;
    const t = setTimeout(() => setShow(true), 3500);
    return () => clearTimeout(t);
  }, [inst.mounted, inst.standalone]);

  const dismiss = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ } setShow(false); };
  const canShow = show && !inst.standalone && !consent.pending && (inst.can || inst.ios);
  if (!canShow) return null;

  return (
    <div role="dialog" aria-label="Install SIKANA" className="sheet-in fixed inset-x-3 z-40 mx-auto max-w-md rounded-3xl border border-line bg-surface p-4 shadow-[0_12px_36px_rgba(17,19,24,.25)]"
      style={{ bottom: `calc(env(safe-area-inset-bottom) + ${aboveNav ? 96 : 12}px)` }}>
      <div className="flex items-start gap-3">
        <img src="/icons/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Install SIKANA</p>
          {inst.can ? <p className="text-sm text-muted">Open it from your home screen, scan faster, and use it offline.</p>
            : <ol className="mt-1 space-y-1 text-sm text-muted"><li className="flex items-center gap-1.5">1. Tap <Share size={15} className="text-brand" /> Share in Safari</li><li className="flex items-center gap-1.5">2. Choose <SquarePlus size={15} className="text-brand" /> Add to Home Screen</li></ol>}
        </div>
        <button onClick={dismiss} aria-label="Not now" className="iconbtn -mr-1 -mt-1"><X size={18} /></button>
      </div>
      {inst.can && <button className="btn-primary mt-3 w-full" onClick={async () => { await inst.install(); setShow(false); }}><Download size={18} />Install app</button>}
    </div>
  );
}
