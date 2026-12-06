import type { QRType } from './payload';

export type Level = 'ok' | 'caution' | 'warning';
export interface Check { level: Level; host?: string; findings: { level: Level; text: string }[] }

const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'lnkd.in', 'rebrand.ly']);
const ODD_TLDS = new Set(['zip', 'mov', 'tk', 'ml', 'ga', 'cf', 'gq']);
const rank: Record<Level, number> = { ok: 0, caution: 1, warning: 2 };

/** On-device heuristics only. They spot common warning signs; they cannot prove a site is safe. */
export function checkContent(raw: string, type: QRType): Check | null {
  const f: Check['findings'] = [];
  let host: string | undefined;
  if (type === 'url' || type === 'whatsapp') {
    let u: URL; try { u = new URL(raw.trim()); } catch { return null; }
    host = u.hostname.toLowerCase();
    if (u.protocol === 'http:') f.push({ level: 'caution', text: 'Not encrypted (http). Don’t enter passwords or payment details.' });
    if (u.username || u.password) f.push({ level: 'warning', text: 'Text before an @ in the address is a common trick to disguise the real site.' });
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) f.push({ level: 'warning', text: 'Goes to a raw IP address instead of a website name.' });
    if (host.split('.').some((p) => p.startsWith('xn--'))) f.push({ level: 'warning', text: 'Uses look-alike international characters, which can imitate a known site.' });
    if (SHORTENERS.has(host)) f.push({ level: 'caution', text: 'Short link: the real destination stays hidden until you open it.' });
    if (ODD_TLDS.has(host.split('.').pop() || '')) f.push({ level: 'caution', text: 'Unusual domain ending. Check the address carefully.' });
    if (host.split('.').length >= 5) f.push({ level: 'caution', text: 'Many subdomains. The real site is the name just before the last dot.' });
    if (u.port && !['80', '443'].includes(u.port)) f.push({ level: 'caution', text: 'Uses an unusual port.' });
    if (raw.length > 250) f.push({ level: 'caution', text: 'Very long address.' });
  } else if (type === 'phone' && /[*#]/.test(raw)) {
    f.push({ level: 'warning', text: 'This is a USSD code, not a normal phone number. USSD codes can send money or change settings. Dial it only if you know what it does.' });
  } else return null;
  const level = f.reduce<Level>((m, x) => (rank[x.level] > rank[m] ? x.level : m), 'ok');
  return { level, host, findings: f };
}
