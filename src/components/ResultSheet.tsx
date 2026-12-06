import { useEffect } from 'react';
import { X, Copy, Share2, ExternalLink, Phone, Mail, MessageSquare, MapPin, UserPlus, Wifi, Link2, Type, Contact, MessageCircle, Barcode, Search, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';
import { actionsFor, details, parseWifi, TYPE_LABEL, type Entry, type QRType } from '../lib/payload';
import { checkContent } from '../lib/safety';
import { canShare, copyText, fmtDate, shareText } from '../lib/util';
import { useToast } from '../lib/toast';
import QRImage from './QRImage';

export const TYPE_ICON: Record<QRType, typeof Link2> = { url: Link2, text: Type, wifi: Wifi, email: Mail, phone: Phone, sms: MessageSquare, contact: Contact, whatsapp: MessageCircle, location: MapPin, barcode: Barcode };
const ACTION_ICON: Record<string, typeof Link2> = { 'Open link': ExternalLink, 'Open WhatsApp': MessageCircle, Call: Phone, 'Send email': Mail, 'Send SMS': MessageSquare, 'Open in Maps': MapPin, 'Save contact': UserPlus, 'Search this code online': Search };

export default function ResultSheet({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const toast = useToast();
  const acts = actionsFor(entry.content, entry.type);
  const Icon = TYPE_ICON[entry.type];
  const check = checkContent(entry.content, entry.type);
  const risky = check?.level === 'warning';
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [onClose]);

  const copy = async (text: string, msg: string) => toast((await copyText(text)) ? msg : 'Copy failed');
  const tone = check?.level === 'warning' ? 'bg-red-500/10 text-red-700 dark:text-red-400' : check?.level === 'caution' ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-green-500/10 text-green-700 dark:text-green-400';
  const Shield = check?.level === 'warning' ? ShieldAlert : check?.level === 'caution' ? AlertTriangle : ShieldCheck;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Scan result" onClick={(e) => e.stopPropagation()}
        className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[32px] bg-bg p-5 shadow-2xl md:rounded-[32px]"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.25rem)' }}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={22} /></span>
            <div><h2 className="text-lg font-bold leading-tight">{TYPE_LABEL[entry.type]}</h2><p className="text-xs text-muted">{entry.kind === 'scanned' ? 'Scanned' : 'Created'} {fmtDate(entry.ts)}</p></div>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {entry.kind === 'generated' && entry.type !== 'barcode' && <div className="mx-auto mb-4 w-48"><QRImage text={entry.content} className="border border-line" /></div>}

        {check && (
          <div className={`mb-3 rounded-2xl p-3.5 text-sm ${tone}`}>
            <p className="flex items-center gap-2 font-semibold"><Shield size={18} />{check.level === 'warning' ? 'Warning signs found' : check.level === 'caution' ? 'Check before you continue' : 'No warning signs found'}</p>
            {check.findings.length > 0 ? <ul className="mt-1.5 list-disc space-y-1 pl-6">{check.findings.map((f) => <li key={f.text}>{f.text}</li>)}</ul>
              : <p className="mt-1 opacity-90">This quick check runs on your device. It can’t prove a site is safe, so only enter details on sites you trust.</p>}
          </div>
        )}
        {check?.host && <div className="mb-3 px-1"><p className="text-xs text-muted">This will open</p><p className="break-all text-lg font-bold">{check.host}</p></div>}

        <pre className="card mb-3 max-h-52 overflow-auto whitespace-pre-wrap break-all p-4 font-sans text-[15px] leading-relaxed">{details(entry.content, entry.type, entry.format)}</pre>
        {entry.type === 'wifi' && <p className="mb-3 px-1 text-xs text-muted">Browsers can’t join Wi-Fi for you. Copy the password, then pick “{parseWifi(entry.content).ssid}” in your device’s Wi-Fi settings.</p>}
        {entry.type === 'barcode' && <p className="mb-3 px-1 text-xs text-muted">This is the code’s value. Product names and prices need a product database, which SIKANA doesn’t use.</p>}

        <div className="grid gap-2">
          {acts.map((a) => {
            const AI = ACTION_ICON[a.label] || ExternalLink;
            const cls = risky && a.external ? 'btn bg-red-600 text-white' : 'btn-primary';
            return <a key={a.label} className={cls} href={a.href} download={a.download} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><AI size={18} />{risky && a.external ? 'Open anyway' : a.label}</a>;
          })}
          {entry.type === 'wifi' && parseWifi(entry.content).password && <button className="btn-primary" onClick={() => copy(parseWifi(entry.content).password, 'Password copied')}><Copy size={18} />Copy password</button>}
          <div className={`grid gap-2 ${canShare() ? 'grid-cols-2' : ''}`}>
            <button className={acts.length || entry.type === 'wifi' ? 'btn-soft' : 'btn-primary'} onClick={() => copy(entry.content, 'Copied')}><Copy size={18} />Copy</button>
            {canShare() && <button className="btn-soft" onClick={() => shareText(entry.content)}><Share2 size={18} />Share</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
