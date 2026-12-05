import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Share2, Bookmark, LocateFixed, FileCode2 } from 'lucide-react';
import { FORMS, TYPE_LABEL, type QRType } from '../lib/payload';
import type { History } from '../lib/storage';
import QRImage, { qrSvg, type EC } from '../components/QRImage';
import { TYPE_ICON } from '../components/ResultSheet';
import { copyText, download } from '../lib/util';
import { useToast } from '../lib/toast';

const TYPES = Object.keys(FORMS) as QRType[];
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export default function Create({ history }: { history: History }) {
  const toast = useToast();
  const [type, setType] = useState<QRType>('url');
  const [vals, setVals] = useState<Record<string, Record<string, string>>>({});
  const [fg, setFg] = useState('#111318');
  const [bg, setBg] = useState('#FFFFFF');
  const [ec, setEc] = useState<EC>('M');
  const [size, setSize] = useState(512);
  const [err, setErr] = useState('');

  const form = FORMS[type];
  const v = vals[type] || {};
  const content = useMemo(() => form.build(v), [type, vals]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: string, val: string) => setVals((s) => ({ ...s, [type]: { ...s[type], [k]: val } }));
  useEffect(() => { setErr(''); }, [type]);
  const ready = !!content && !err;
  const lowContrast = contrast(fg, bg) < 3;
  const opts = { width: size, margin: 2, errorCorrectionLevel: ec, color: { dark: fg, light: bg } } as const;
  const save = () => { history.add('generated', type, content); };

  const png = async () => { save(); download(await QRCode.toDataURL(content, opts), `qr-${type}-${size}.png`); toast('PNG downloaded'); };
  const svg = async () => {
    save(); const s = await qrSvg(content, { fg, bg, ec });
    const url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); download(url, `qr-${type}.svg`); setTimeout(() => URL.revokeObjectURL(url), 2000); toast('SVG downloaded');
  };
  const blob = async () => (await fetch(await QRCode.toDataURL(content, opts))).blob();
  const copyImg = async () => {
    try { if (!('ClipboardItem' in window)) throw 0; await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]); save(); toast('Image copied'); }
    catch { toast('Copying images isn’t supported here. Use Download PNG.'); }
  };
  const share = async () => {
    try {
      const file = new File([await blob()], `qr-${type}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else await navigator.share({ text: content });
      save();
    } catch { /* cancelled */ }
  };
  const locate = () => navigator.geolocation?.getCurrentPosition((p) => setVals((s) => ({ ...s, location: { lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) } })), () => toast('Couldn’t get your location'), { timeout: 8000 });

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-4 text-2xl font-bold">Create</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_320px] md:items-start">
        <div className="space-y-5">
          <div role="tablist" aria-label="Content type" className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
            {TYPES.map((t) => { const I = TYPE_ICON[t]; const on = t === type; return (
              <button key={t} role="tab" aria-selected={on} onClick={() => setType(t)} className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-muted hover:text-ink'}`}>
                <I size={20} />{TYPE_LABEL[t]}</button>); })}
          </div>

          <div className="card space-y-4 p-4">
            {form.fields.map((f) => (
              <div key={f.key}>
                <label className="label" htmlFor={`f-${f.key}`}>{f.label}</label>
                {f.options ? (
                  <select id={`f-${f.key}`} className="input" value={v[f.key] ?? f.options[0]} onChange={(e) => set(f.key, e.target.value)}>
                    {f.options.map((o) => <option key={o} value={o}>{o === 'nopass' ? 'None (open network)' : o}</option>)}
                  </select>
                ) : f.area ? (
                  <textarea id={`f-${f.key}`} rows={3} className="input py-3" placeholder={f.placeholder} value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                ) : (
                  <input id={`f-${f.key}`} className="input" type={f.type === 'url' || f.type === 'email' || f.type === 'tel' ? f.type : 'text'} inputMode={f.mode as any} autoCapitalize="none" autoCorrect="off" placeholder={f.placeholder} value={v[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                )}
              </div>
            ))}
            {type === 'location' && <button className="btn-soft w-full" onClick={locate}><LocateFixed size={18} />Use my location</button>}
          </div>

          <details className="card group p-4">
            <summary className="cursor-pointer list-none font-semibold">Style and quality</summary>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {([['Code color', fg, setFg], ['Background', bg, setBg]] as const).map(([l, val, fn]) => (
                  <label key={l} className="block"><span className="label">{l}</span>
                    <span className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-line px-2"><input type="color" value={val} onChange={(e) => fn(e.target.value.toUpperCase())} className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0" /><span className="text-sm tabular-nums text-muted">{val}</span></span>
                  </label>))}
              </div>
              {lowContrast && <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">Low contrast. Dark code on a light background scans best.</p>}
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label" htmlFor="size">PNG size</label>
                  <select id="size" className="input" value={size} onChange={(e) => setSize(+e.target.value)}>{[256, 512, 1024, 2048].map((s) => <option key={s} value={s}>{s} px</option>)}</select></div>
                <div><label className="label" htmlFor="ec">Error correction</label>
                  <select id="ec" className="input" value={ec} onChange={(e) => setEc(e.target.value as EC)}>{([['L', 'Low (7%)'], ['M', 'Medium (15%)'], ['Q', 'Quartile (25%)'], ['H', 'High (30%)']] as const).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
              </div>
            </div>
          </details>
        </div>

        <div className="space-y-3 md:sticky md:top-6">
          <div className="card p-4">
            {content ? <QRImage text={content} fg={fg} bg={bg} ec={ec} className="border border-line" onError={setErr} />
              : <div className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Fill in the details to see your QR code.</div>}
            {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-primary" disabled={!ready} onClick={png}><Download size={18} />PNG</button>
            <button className="btn-primary" disabled={!ready} onClick={svg}><FileCode2 size={18} />SVG</button>
            <button className="btn-soft" disabled={!ready} onClick={copyImg}><Copy size={18} />Copy image</button>
            {'share' in navigator ? <button className="btn-soft" disabled={!ready} onClick={share}><Share2 size={18} />Share</button>
              : <button className="btn-soft" disabled={!ready} onClick={async () => { await copyText(content); save(); toast('Content copied'); }}><Copy size={18} />Copy text</button>}
          </div>
          <button className="btn-soft w-full" disabled={!ready} onClick={() => { save(); toast('Saved to history'); }}><Bookmark size={18} />Save to history</button>
        </div>
      </div>
    </div>
  );
}
