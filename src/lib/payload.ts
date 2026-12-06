export type QRType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'contact' | 'whatsapp' | 'location' | 'barcode';

export interface Entry { id: string; kind: 'scanned' | 'generated'; type: QRType; content: string; ts: number; format?: string }

export const TYPE_LABEL: Record<QRType, string> = {
  url: 'Website', text: 'Text', wifi: 'Wi-Fi', email: 'Email', phone: 'Phone', sms: 'SMS',
  contact: 'Contact', whatsapp: 'WhatsApp', location: 'Location', barcode: 'Barcode',
};

export const prettyFormat = (f?: string) => (f ? f.replace(/_/g, ' ') : '');

export function detectType(s: string, format?: string): QRType {
  const t = s.trim();
  if (format && !/QR/i.test(format)) return 'barcode';
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(t)) return 'whatsapp';
  if (/^https?:\/\//i.test(t)) return 'url';
  if (/^WIFI:/i.test(t)) return 'wifi';
  if (/^mailto:/i.test(t)) return 'email';
  if (/^tel:/i.test(t)) return 'phone';
  if (/^smsto?:/i.test(t)) return 'sms';
  if (/^BEGIN:VCARD/i.test(t)) return 'contact';
  if (/^geo:/i.test(t)) return 'location';
  return 'text';
}

const wifiEsc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');

export function parseWifi(s: string) {
  const body = s.replace(/^WIFI:/i, '');
  const out: Record<string, string> = {};
  let key = '', val = '', inVal = false, esc = false;
  for (const ch of body) {
    if (esc) { (inVal ? (val += ch) : (key += ch)); esc = false; continue; }
    if (ch === '\\') { esc = true; continue; }
    if (!inVal && ch === ':') { inVal = true; continue; }
    if (ch === ';') { if (key) out[key.toUpperCase()] = val; key = ''; val = ''; inVal = false; continue; }
    inVal ? (val += ch) : (key += ch);
  }
  if (key) out[key.toUpperCase()] = val;
  return { ssid: out.S || '', password: out.P || '', security: out.T || 'nopass', hidden: out.H === 'true' };
}

function vcardField(s: string, name: string) {
  const m = s.match(new RegExp('^' + name + '[^:\\n]*:(.*)$', 'im'));
  return m ? m[1].trim() : '';
}

export function parseSms(c: string) {
  const m = c.match(/^smsto?:([^:?]*)(?:[:?](?:body=)?(.*))?$/is);
  let msg = m?.[2] || '';
  try { msg = decodeURIComponent(msg); } catch { /* keep raw */ }
  return { number: m?.[1] || '', message: msg };
}

export function summary(c: string, t: QRType): string {
  switch (t) {
    case 'wifi': return parseWifi(c).ssid || 'Wi-Fi network';
    case 'contact': return vcardField(c, 'FN') || 'Contact';
    case 'email': return c.replace(/^mailto:/i, '').split('?')[0];
    case 'phone': return c.replace(/^tel:/i, '');
    case 'sms': return parseSms(c).number;
    case 'location': return c.replace(/^geo:/i, '').split('?')[0];
    default: return c;
  }
}

export function details(c: string, t: QRType, format?: string): string {
  if (t === 'barcode') return `Format: ${prettyFormat(format) || 'Barcode'}\nValue: ${c}`;
  if (t === 'wifi') {
    const w = parseWifi(c);
    return `Network: ${w.ssid}\nSecurity: ${w.security === 'nopass' ? 'Open' : w.security}\nPassword: ${w.password || '(none)'}${w.hidden ? '\nHidden network' : ''}`;
  }
  if (t === 'contact') {
    return [['Name', vcardField(c, 'FN')], ['Company', vcardField(c, 'ORG')], ['Phone', vcardField(c, 'TEL')], ['Email', vcardField(c, 'EMAIL')], ['Website', vcardField(c, 'URL')]]
      .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') || c;
  }
  if (t === 'sms') { const s = parseSms(c); return `To: ${s.number}\nMessage: ${s.message || '(empty)'}`; }
  return c;
}

export interface Action { label: string; href: string; external?: boolean; download?: string }

export function actionsFor(c: string, t: QRType): Action[] {
  switch (t) {
    case 'url': case 'whatsapp': return [{ label: t === 'whatsapp' ? 'Open WhatsApp' : 'Open link', href: c.trim(), external: true }];
    case 'phone': return [{ label: 'Call', href: c.trim() }];
    case 'email': return [{ label: 'Send email', href: c.trim() }];
    case 'sms': { const s = parseSms(c); return [{ label: 'Send SMS', href: `sms:${s.number}${s.message ? '?body=' + encodeURIComponent(s.message) : ''}` }]; }
    case 'location': return [{ label: 'Open in Maps', href: 'https://www.google.com/maps?q=' + encodeURIComponent(c.replace(/^geo:/i, '').split('?')[0]), external: true }];
    case 'barcode': return [{ label: 'Search this code online', href: 'https://www.google.com/search?q=' + encodeURIComponent(c), external: true }];
    case 'contact': return [{ label: 'Save contact', href: 'data:text/vcard;charset=utf-8,' + encodeURIComponent(c), download: 'contact.vcf' }];
    default: return [];
  }
}

// ---------- Generator form definitions ----------
export interface Field { key: string; label: string; type?: string; placeholder?: string; options?: string[]; area?: boolean; required?: boolean; mode?: string }
export interface Form { fields: Field[]; build: (v: Record<string, string>) => string }

const need = (v: Record<string, string>, ...keys: string[]) => keys.every((k) => (v[k] || '').trim());

export type FormType = Exclude<QRType, 'barcode'>;
export const FORMS: Record<FormType, Form> = {
  url: {
    fields: [{ key: 'url', label: 'Website address', type: 'url', placeholder: 'example.com', required: true, mode: 'url' }],
    build: (v) => (need(v, 'url') ? (/^[a-z][a-z0-9+.-]*:\/\//i.test(v.url.trim()) ? v.url.trim() : 'https://' + v.url.trim()) : ''),
  },
  text: { fields: [{ key: 'text', label: 'Text', area: true, placeholder: 'Anything you want to share', required: true }], build: (v) => (need(v, 'text') ? v.text : '') },
  wifi: {
    fields: [
      { key: 'ssid', label: 'Network name', required: true },
      { key: 'password', label: 'Password', type: 'text' },
      { key: 'security', label: 'Security', options: ['WPA', 'WEP', 'nopass'] },
      { key: 'hidden', label: 'Hidden network', options: ['No', 'Yes'] },
    ],
    build: (v) => (need(v, 'ssid') ? `WIFI:T:${v.security || 'WPA'};S:${wifiEsc(v.ssid)};${v.security === 'nopass' ? '' : `P:${wifiEsc(v.password || '')};`}${v.hidden === 'Yes' ? 'H:true;' : ''};` : ''),
  },
  email: {
    fields: [
      { key: 'to', label: 'Email address', type: 'email', placeholder: 'name@example.com', required: true, mode: 'email' },
      { key: 'subject', label: 'Subject' },
      { key: 'body', label: 'Message', area: true },
    ],
    build: (v) => {
      if (!need(v, 'to')) return '';
      const q = [v.subject && 'subject=' + encodeURIComponent(v.subject), v.body && 'body=' + encodeURIComponent(v.body)].filter(Boolean).join('&');
      return `mailto:${v.to.trim()}${q ? '?' + q : ''}`;
    },
  },
  phone: { fields: [{ key: 'phone', label: 'Phone number', type: 'tel', placeholder: '+250 788 000 000', required: true, mode: 'tel' }], build: (v) => (need(v, 'phone') ? 'tel:' + v.phone.replace(/[^\d+]/g, '') : '') },
  sms: {
    fields: [{ key: 'phone', label: 'Phone number', type: 'tel', required: true, mode: 'tel' }, { key: 'message', label: 'Message', area: true }],
    build: (v) => (need(v, 'phone') ? `SMSTO:${v.phone.replace(/[^\d+]/g, '')}:${v.message || ''}` : ''),
  },
  contact: {
    fields: [
      { key: 'first', label: 'First name', required: true }, { key: 'last', label: 'Last name' }, { key: 'org', label: 'Company' },
      { key: 'phone', label: 'Phone', type: 'tel', mode: 'tel' }, { key: 'email', label: 'Email', type: 'email', mode: 'email' }, { key: 'url', label: 'Website', mode: 'url' },
    ],
    build: (v) => (need(v, 'first')
      ? ['BEGIN:VCARD', 'VERSION:3.0', `N:${v.last || ''};${v.first};;;`, `FN:${v.first} ${v.last || ''}`.trim(), v.org && `ORG:${v.org}`, v.phone && `TEL:${v.phone}`, v.email && `EMAIL:${v.email}`, v.url && `URL:${v.url}`, 'END:VCARD'].filter(Boolean).join('\n')
      : ''),
  },
  whatsapp: {
    fields: [{ key: 'phone', label: 'Phone number with country code', type: 'tel', placeholder: '250788000000', required: true, mode: 'tel' }, { key: 'message', label: 'Message (optional)', area: true }],
    build: (v) => { const d = (v.phone || '').replace(/\D/g, ''); return d ? `https://wa.me/${d}${v.message ? '?text=' + encodeURIComponent(v.message) : ''}` : ''; },
  },
  location: {
    fields: [{ key: 'lat', label: 'Latitude', placeholder: '-1.9441', required: true, mode: 'decimal' }, { key: 'lng', label: 'Longitude', placeholder: '30.0619', required: true, mode: 'decimal' }],
    build: (v) => (isFinite(+v.lat) && isFinite(+v.lng) && need(v, 'lat', 'lng') && Math.abs(+v.lat) <= 90 && Math.abs(+v.lng) <= 180 ? `geo:${(+v.lat)},${(+v.lng)}` : ''),
  },
};
