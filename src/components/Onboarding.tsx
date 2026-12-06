import { useEffect, useRef, useState } from 'react';
import { ScanLine, QrCode, BarChart3, Smartphone, X } from 'lucide-react';

const KEY = 'sikana.onboarded';
const STEPS = [
  { Icon: ScanLine, title: 'Scan anything', body: 'Use the camera or upload an image. SIKANA reads QR codes and barcodes and shows where a link goes before you open it.' },
  { Icon: QrCode, title: 'Create your own', body: 'Make QR codes and barcodes. Change the shape and colors, add your logo and a frame, or start from a business kit.' },
  { Icon: BarChart3, title: 'Track what works', body: 'Create a free account to make editable codes you can pause and redirect, and see how many people scan them.' },
  { Icon: Smartphone, title: 'Install it, keep it private', body: 'Add SIKANA to your home screen for one-tap scanning. Scans and history stay on your device.' },
];
export const replayTour = () => window.dispatchEvent(new Event('sikana:tour'));

export default function Onboarding() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { /* ignore */ }
    const f = () => { setI(0); setOpen(true); };
    window.addEventListener('sikana:tour', f); return () => window.removeEventListener('sikana:tour', f);
  }, []);
  useEffect(() => { if (open) btn.current?.focus(); }, [open, i]);
  if (!open) return null;
  const close = () => { try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } setOpen(false); };
  const { Icon, title, body } = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center bg-black/55 md:items-center" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby="tour-title" className="sheet-in w-full max-w-md rounded-t-[32px] bg-bg p-6 md:rounded-[32px]" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.5rem)' }}>
        <div className="mb-4 flex justify-between"><span className="text-sm font-semibold text-muted">Step {i + 1} of {STEPS.length}</span><button className="iconbtn -mr-2 -mt-2" aria-label="Skip tour" onClick={close}><X size={20} /></button></div>
        <span className="mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-brand text-white"><Icon size={32} /></span>
        <h2 id="tour-title" className="text-2xl font-bold">{title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
        <div className="my-5 flex gap-1.5" aria-hidden>{STEPS.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-brand' : 'w-1.5 bg-brand/25'}`} />)}</div>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-soft" onClick={() => (i ? setI(i - 1) : close())}>{i ? 'Back' : 'Skip'}</button>
          <button ref={btn} className="btn-primary" onClick={() => (last ? close() : setI(i + 1))}>{last ? 'Get started' : 'Next'}</button>
        </div>
      </div>
    </div>
  );
}
