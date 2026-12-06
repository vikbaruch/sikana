import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Copy, Share2, Bookmark, LocateFixed, FileCode2, ImagePlus, X } from 'lucide-react';
import { FORMS, TYPE_LABEL, type FormType } from '../lib/payload';
import type { History } from '../lib/storage';
import { buildQR, sizedSvg, svgToPng, DEFAULTS, type Dots, type EC, type Frame, type QROpts } from '../lib/qrRender';
import { TYPE_ICON } from '../components/ResultSheet';
import Seg from '../components/Seg';
import { copyText, download } from '../lib/util';
import { useToast } from '../lib/toast';
import { useAuth } from '../lib/auth';
import { createCode, encodedFor } from '../lib/api';
import { ENV, backendOn } from '../lib/env';

const TYPES = Object.keys(FORMS) as FormType[];
const KITS: { name: string; type: FormType; label: string; hint?: string }[] = [
  { name: 'Restaurant menu', type: 'url', label: 'Scan for menu', hint: 'Paste the link to your menu' },
  { name: 'WhatsApp chat', type: 'whatsapp', label: 'Chat with us' },
  { name: 'Google review', type: 'url', label: 'Leave a review', hint: 'Paste your Google review link' },
  { name: 'Event info', type: 'url', label: 'Event details', hint: 'Paste the link to your event page' },
  { name: 'Pay or donate', type: 'url', label: 'Pay or donate', hint: 'Paste a payment link from your provider' },
  { name: 'Business contact', type: 'contact', label: 'Save our contact' },
];
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export default function CreateQR({ history, initialType }: { history: History; initialType?: FormType }) {
  const toast = useToast();
  const nav = useNavigate();
  const { userId, profile } = useAuth();
  const [dynamic, setDynamic] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState<FormType>(initialType || 'url');
  const [vals, setVals] = useState<Record<string, Record<string, string>>>({});
  const [o, setO] = useState<QROpts>(DEFAULTS);
  const [size, setSize] = useState(1024);
  const [hint, setHint] = useState('');

  const form = FORMS[type];
  const v = vals[type] || {};
  const content = useMemo(() => form.build(v), [type, vals]); // eslint-disable-line react-hooks/exhaustive-deps
  const canDynamic = type === 'url' || type === 'whatsapp';
  const isDyn = dynamic && canDynamic && !!ENV.redirectBase;
  const previewText = isDyn && content ? ENV.redirectBase + '/abcd1234' : content;   // realistic density for the short link
  const built = useMemo(() => { if (!previewText) return null; try { return buildQR(previewText, o); } catch { return 'err' as const; } }, [previewText, o]);
  const ok = !!built && built !== 'err';
  const set = (k: string, val: string) => setVals((s) => ({ ...s, [type]: { ...s[type], [k]: val } }));
  const up = (p: Partial<QROpts>) => setO((s) => ({ ...s, ...p }));
  const low = Math.min(contrast(o.fg, o.bg), o.fg2 ? contrast(o.fg2, o.bg) : 99) < 3;
  const save = () => { history.add('generated', type, content); };
  const png = () => svgToPng((built as any).svg, (built as any).w, (built as any).h, size);

  const cloud = async () => {
    setBusy(true);
    try {
      const row = await createCode({ name: name.trim() || `${TYPE_LABEL[type]} ${new Date().toLocaleDateString()}`, kind: type, content: isDyn ? null : content, destination: isDyn ? content : null, is_dynamic: isDyn, design: o });
      history.add('generated', type, isDyn ? encodedFor(row) : content);
      toast(isDyn ? 'Dynamic code created' : 'Saved to your library');
      nav('/app/codes/' + row.id);
    } catch (e: any) { toast(e.message || 'Couldn’t save'); }
    setBusy(false);
  };
  const kit = (k: (typeof KITS)[number]) => { setType(k.type); setHint(k.hint || ''); setO((s) => ({ ...s, frame: 'label', label: k.label, dots: 'rounded' })); };
  const dl = (href: string, name: string, msg: string) => { save(); download(href, name); toast(msg); };
  const doPng = async () => { const b = await png(); const u = URL.createObjectURL(b); dl(u, `sikana-${type}.png`, 'PNG downloaded'); setTimeout(() => URL.revokeObjectURL(u), 3000); };
  const doSvg = () => { const b = built as any; const u = URL.createObjectURL(new Blob([sizedSvg(b.svg, b.w, b.h, 1024)], { type: 'image/svg+xml' })); dl(u, `sikana-${type}.svg`, 'SVG downloaded'); setTimeout(() => URL.revokeObjectURL(u), 3000); };
  const copyImg = async () => {
    try { if (!('ClipboardItem' in window)) throw 0; await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]); save(); toast('Image copied'); }
    catch { toast('Copying images isn’t supported here. Use PNG download.'); }
  };
  const share = async () => {
    try {
      const file = new File([await png()], `sikana-${type}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else await navigator.share({ text: content });
      save();
    } catch { /* cancelled */ }
  };
  const locate = () => navigator.geolocation?.getCurrentPosition((p) => setVals((s) => ({ ...s, location: { lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) } })), () => toast('Couldn’t get your location'), { timeout: 8000 });
  const pickLogo = (f?: File) => {
    if (!f) return; const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const s = 160, c = document.createElement('canvas'); c.width = c.height = s; const m = Math.min(im.width, im.height); c.getContext('2d')!.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, s, s); up({ logo: c.toDataURL('image/png') }); }; im.onerror = () => toast('That image couldn’t be read'); im.src = r.result as string; };
    r.readAsDataURL(f);
  };
  const color = (l: string, val: string, fn: (v: string) => void) => (
    <label className="block"><span className="label">{l}</span>
      <span className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-line px-2"><input type="color" value={val} onChange={(e) => fn(e.target.value.toUpperCase())} className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0" /><span className="text-sm tabular-nums text-muted">{val}</span></span>
    </label>
  );

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px] md:items-start">
      <div className="space-y-5">
        <section>
          <h2 className="mb-2 text-sm font-semibold text-muted">Quick start for business</h2>
          <div className="flex flex-wrap gap-2">{KITS.map((k) => <button key={k.name} onClick={() => kit(k)} className="min-h-[40px] rounded-full border border-line bg-surface px-4 text-sm font-semibold transition hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">{k.name}</button>)}</div>
        </section>

        <div role="tablist" aria-label="Content type" className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
          {TYPES.map((t) => { const I = TYPE_ICON[t]; const on = t === type; return (
            <button key={t} role="tab" aria-selected={on} onClick={() => { setType(t); setHint(''); }} className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-muted hover:text-ink'}`}><I size={20} />{TYPE_LABEL[t]}</button>); })}
        </div>

        <div className="card space-y-4 p-4">
          {hint && <p className="rounded-xl bg-brand/10 px-3 py-2 text-sm text-brand">{hint}</p>}
          {form.fields.map((f) => (
            <div key={f.key}>
              <label className="label" htmlFor={`f-${f.key}`}>{f.label}</label>
              {f.options ? (
                <select id={`f-${f.key}`} className="input" value={v[f.key] ?? f.options[0]} onChange={(e) => set(f.key, e.target.value)}>{f.options.map((x) => <option key={x} value={x}>{x === 'nopass' ? 'None (open network)' : x}</option>)}</select>
              ) : f.area ? (
                <textarea id={`f-${f.key}`} rows={3} className="input py-3" placeholder={f.placeholder} value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
              ) : (
                <input id={`f-${f.key}`} className="input" type={f.type === 'url' || f.type === 'email' || f.type === 'tel' ? f.type : 'text'} inputMode={f.mode as any} autoCapitalize="none" autoCorrect="off" placeholder={f.placeholder} value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
              )}
            </div>
          ))}
          {type === 'location' && <button className="btn-soft w-full" onClick={locate}><LocateFixed size={18} />Use my location</button>}
        </div>

        <details className="card p-4">
          <summary className="cursor-pointer list-none font-semibold">Design your code</summary>
          <div className="mt-4 space-y-4">
            <div><span className="label">Shape</span><Seg<Dots> label="Dot shape" value={o.dots} onChange={(dots) => up({ dots })} options={[{ k: 'square', l: 'Square' }, { k: 'rounded', l: 'Rounded' }, { k: 'dots', l: 'Dots' }]} />{o.dots === 'dots' && <p className="mt-2 text-xs text-muted">Dots are the hardest style for some scanners to read. Print them large and test before sharing.</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              {color(o.fg2 ? 'Gradient start' : 'Code color', o.fg, (fg) => up({ fg }))}
              {color('Background', o.bg, (bg) => up({ bg }))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-5 w-5 accent-[#7856FF]" checked={!!o.fg2} onChange={(e) => up({ fg2: e.target.checked ? '#7856FF' : '' })} />Use a gradient</label>
              {o.fg2 && <div className="w-40">{color('Gradient end', o.fg2, (fg2) => up({ fg2 }))}</div>}
            </div>
            {low && <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">Low contrast. Dark code on a light background scans best.</p>}
            <div><span className="label">Frame</span><Seg<Frame> label="Frame" value={o.frame} onChange={(frame) => up({ frame })} options={[{ k: 'none', l: 'None' }, { k: 'outline', l: 'Outline' }, { k: 'label', l: 'Label' }]} /></div>
            {o.frame === 'label' && <div><label className="label" htmlFor="flabel">Frame text</label><input id="flabel" className="input" maxLength={24} value={o.label} onChange={(e) => up({ label: e.target.value })} /></div>}
            <div>
              <span className="label">Logo in the center</span>
              {o.logo ? <div className="flex items-center gap-3"><img src={o.logo} alt="Your logo" className="h-12 w-12 rounded-xl border border-line object-cover" /><button className="btn-soft" onClick={() => up({ logo: '' })}><X size={16} />Remove</button></div>
                : <label className="btn-soft w-full cursor-pointer"><ImagePlus size={18} />Add logo or photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => { pickLogo(e.target.files?.[0]); e.target.value = ''; }} /></label>}
              {o.logo && <p className="mt-2 text-xs text-muted">Error correction is set to High so the code still scans. Test it before printing.</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="size">PNG size</label><select id="size" className="input" value={size} onChange={(e) => setSize(+e.target.value)}>{[512, 1024, 2048, 4096].map((s) => <option key={s} value={s}>{s} px</option>)}</select></div>
              <div><label className="label" htmlFor="ec">Error correction</label><select id="ec" className="input" disabled={!!o.logo} value={o.logo ? 'H' : o.ec} onChange={(e) => up({ ec: e.target.value as EC })}>{([['L', 'Low (7%)'], ['M', 'Medium (15%)'], ['Q', 'Quartile (25%)'], ['H', 'High (30%)']] as const).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            </div>
          </div>
        </details>
      </div>

      <div className="space-y-3 md:sticky md:top-6">
        <div className="card p-4">
          {ok ? <div role="img" aria-label="QR code preview" className="overflow-hidden rounded-2xl [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: (built as any).svg }} />
            : <div className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">{built === 'err' ? <span role="alert" className="text-red-600">Too long to fit in a QR code. Shorten it or lower the error correction.</span> : 'Fill in the details to see your QR code.'}</div>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-primary" disabled={!ok} onClick={doPng}><Download size={18} />PNG</button>
          <button className="btn-primary" disabled={!ok} onClick={doSvg}><FileCode2 size={18} />SVG</button>
          <button className="btn-soft" disabled={!ok} onClick={copyImg}><Copy size={18} />Copy image</button>
          {'share' in navigator ? <button className="btn-soft" disabled={!ok} onClick={share}><Share2 size={18} />Share</button>
            : <button className="btn-soft" disabled={!ok} onClick={async () => { await copyText(content); save(); toast('Content copied'); }}><Copy size={18} />Copy text</button>}
        </div>
        <button className="btn-soft w-full" disabled={!ok} onClick={() => { save(); toast('Saved to history'); }}><Bookmark size={18} />Save to this device</button>
        {backendOn && (
          <div className="card space-y-3 p-4">
            <h2 className="font-semibold">Your library</h2>
            {!userId ? <p className="text-sm text-muted"><Link to="/signup" className="font-semibold text-brand underline">Create a free account</Link> or <Link to="/login" className="font-semibold text-brand underline">sign in</Link> to keep codes in the cloud and make editable codes with scan analytics.</p> : (<>
              <div><label className="label" htmlFor="cname">Name this code</label><input id="cname" className="input" maxLength={120} placeholder={profile?.role === 'business' ? 'Table 4 menu' : 'My website'} value={name} onChange={(e) => setName(e.target.value)} /></div>
              {canDynamic && <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#7856FF]" checked={dynamic} disabled={!ENV.redirectBase} onChange={(e) => setDynamic(e.target.checked)} /><span><b>Dynamic code</b><br /><span className="text-muted">Edit the destination later, pause it and see scan analytics. The code holds a short link.</span></span></label>}
              <button className="btn-primary w-full" disabled={!ok || busy} onClick={cloud}>{busy ? 'Saving…' : isDyn ? 'Create dynamic code' : 'Save to library'}</button>
            </>)}
          </div>
        )}
        <p className="px-1 text-xs text-muted">Static codes work forever and don’t need our servers. Scan your code with another phone before printing.</p>
      </div>
    </div>
  );
}
