import { useEffect } from 'react';
import { X, Copy, Share2, ExternalLink, Phone, Mail, MessageSquare, MapPin, UserPlus, Wifi, Link2, Type, Contact, MessageCircle } from 'lucide-react';
import { actionsFor, details, parseWifi, TYPE_LABEL, type Entry, type QRType } from '../lib/payload';
import { canShare, copyText, fmtDate, shareText } from '../lib/util';
import { useToast } from '../lib/toast';
import QRImage from './QRImage';

export const TYPE_ICON: Record<QRType, typeof Link2> = { url: Link2, text: Type, wifi: Wifi, email: Mail, phone: Phone, sms: MessageSquare, contact: Contact, whatsapp: MessageCircle, location: MapPin };
const ACTION_ICON: Record<string, typeof Link2> = { 'Open link': ExternalLink, 'Open WhatsApp': MessageCircle, Call: Phone, 'Send email': Mail, 'Send SMS': MessageSquare, 'Open in Maps': MapPin, 'Save contact': UserPlus };

export default function ResultSheet({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const toast = useToast();
  const acts = actionsFor(entry.content, entry.type);
  const Icon = TYPE_ICON[entry.type];
  const isWeb = entry.type === 'url' || entry.type === 'whatsapp';
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [onClose]);

  const copy = async (text: string, msg: string) => toast((await copyText(text)) ? msg : 'Copy failed');
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="QR code result" onClick={(e) => e.stopPropagation()}
        className="sheet-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[32px] bg-bg p-5 shadow-2xl md:rounded-[32px]"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.25rem)' }}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={22} /></span>
            <div><h2 className="text-lg font-bold leading-tight">{TYPE_LABEL[entry.type]}</h2><p className="text-xs text-muted">{entry.kind === 'scanned' ? 'Scanned' : 'Created'} {fmtDate(entry.ts)}</p></div>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {entry.kind === 'generated' && <div className="mx-auto mb-4 w-48"><QRImage text={entry.content} className="border border-line" /></div>}

        <pre className="card mb-3 max-h-52 overflow-auto whitespace-pre-wrap break-all p-4 font-sans text-[15px] leading-relaxed">{details(entry.content, entry.type)}</pre>
        {isWeb && <p className="mb-3 px-1 text-xs text-muted">Check the address above before opening. QR codes can point to unexpected sites.</p>}
        {entry.type === 'wifi' && <p className="mb-3 px-1 text-xs text-muted">Browsers can’t join Wi-Fi for you. Copy the password, then pick “{parseWifi(entry.content).ssid}” in your device’s Wi-Fi settings.</p>}

        <div className="grid gap-2">
          {acts.map((a) => {
            const AI = ACTION_ICON[a.label] || ExternalLink;
            return <a key={a.label} className="btn-primary" href={a.href} download={a.download} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><AI size={18} />{a.label}</a>;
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
