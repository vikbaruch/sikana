import { useConsent } from '../lib/analytics';

/** Only appears when GA or Clarity is configured in .env. */
export default function ConsentBanner() {
  const { pending, decide } = useConsent();
  if (!pending) return null;
  return (
    <div role="dialog" aria-label="Analytics choice" className="fixed inset-x-3 z-50 mx-auto max-w-md rounded-3xl border border-line bg-surface p-4 shadow-[0_12px_36px_rgba(17,19,24,.25)]" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
      <p className="text-sm"><b>Help us improve SIKANA?</b> Allow anonymous usage analytics. We never send what you scan or create.</p>
      <div className="mt-3 grid grid-cols-2 gap-2"><button className="btn-soft" onClick={() => decide('no')}>No thanks</button><button className="btn-primary" onClick={() => decide('yes')}>Allow</button></div>
    </div>
  );
}
