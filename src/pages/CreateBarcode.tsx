import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Download, FileCode2, Bookmark } from 'lucide-react';
import type { History } from '../lib/storage';
import { download } from '../lib/util';
import { useToast } from '../lib/toast';

const FMT = [
  { k: 'CODE128', l: 'Code 128', hint: 'Any letters, numbers or symbols', ph: 'SIKANA-0001' },
  { k: 'EAN13', l: 'EAN-13', hint: '12 or 13 digits', ph: '590123412345' },
  { k: 'UPC', l: 'UPC-A', hint: '11 or 12 digits', ph: '01234567890' },
  { k: 'EAN8', l: 'EAN-8', hint: '7 or 8 digits', ph: '1234567' },
  { k: 'CODE39', l: 'Code 39', hint: 'Capital letters, digits and - . $ / + %', ph: 'SIKANA' },
];

export default function CreateBarcode({ history }: { history: History }) {
  const toast = useToast();
  const svg = useRef<SVGSVGElement>(null);
  const [fmt, setFmt] = useState('CODE128');
  const [val, setVal] = useState('');
  const [fg, setFg] = useState('#111318');
  const [scale, setScale] = useState(3);
  const [ok, setOk] = useState(false);
  const f = FMT.find((x) => x.k === fmt)!;
  const value = val.trim();

  useEffect(() => {
    const s = svg.current; if (!s) return;
    s.innerHTML = ''; s.removeAttribute('viewBox');
    if (!value) { setOk(false); return; }
    try {
      JsBarcode(s as any, value, { format: fmt, lineColor: fg, background: '#FFFFFF', width: 2, height: 90, margin: 12, fontSize: 16, displayValue: true });
      const w = parseFloat(s.getAttribute('width') || '0'), h = parseFloat(s.getAttribute('height') || '0');
      s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('data-w', String(w)); s.setAttribute('data-h', String(h));
      s.removeAttribute('width'); s.removeAttribute('height'); s.style.width = '100%'; s.style.height = 'auto'; setOk(true);
    } catch { setOk(false); }
  }, [fmt, value, fg]);

  const save = () => history.add('generated', 'barcode', value, fmt === 'EAN13' ? 'EAN_13' : fmt === 'EAN8' ? 'EAN_8' : fmt === 'UPC' ? 'UPC_A' : fmt === 'CODE39' ? 'CODE_39' : 'CODE_128');
  const doPng = () => {
    const c = document.createElement('canvas');
    JsBarcode(c, value, { format: fmt, lineColor: fg, background: '#FFFFFF', width: scale + 1, height: 90 * (scale + 1) / 2, margin: 12 * (scale + 1) / 2, fontSize: 16 * (scale + 1) / 2, displayValue: true });
    save(); download(c.toDataURL('image/png'), `sikana-${fmt.toLowerCase()}.png`); toast('PNG downloaded');
  };
  const doSvg = () => {
    const s = svg.current!.cloneNode(true) as SVGSVGElement;
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', String(+s.getAttribute('data-w')! * 2)); s.setAttribute('height', String(+s.getAttribute('data-h')! * 2)); s.removeAttribute('style');
    const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: 'image/svg+xml' }));
    save(); download(u, `sikana-${fmt.toLowerCase()}.svg`); setTimeout(() => URL.revokeObjectURL(u), 3000); toast('SVG downloaded');
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px] md:items-start">
      <div className="space-y-5">
        <div className="card space-y-4 p-4">
          <div><label className="label" htmlFor="bf">Barcode type</label><select id="bf" className="input" value={fmt} onChange={(e) => setFmt(e.target.value)}>{FMT.map((x) => <option key={x.k} value={x.k}>{x.l}</option>)}</select></div>
          <div><label className="label" htmlFor="bv">Value</label><input id="bv" className="input" inputMode={fmt === 'CODE128' || fmt === 'CODE39' ? 'text' : 'numeric'} autoCapitalize="characters" placeholder={f.ph} value={val} onChange={(e) => setVal(e.target.value)} />
            <p className={`mt-1.5 text-sm ${value && !ok ? 'text-red-600' : 'text-muted'}`} role={value && !ok ? 'alert' : undefined}>{value && !ok ? `Not valid for ${f.l}. Use: ${f.hint}.` : f.hint}</p></div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="label">Bar color</span><span className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-line px-2"><input type="color" value={fg} onChange={(e) => setFg(e.target.value.toUpperCase())} className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0" /><span className="text-sm tabular-nums text-muted">{fg}</span></span></label>
            <div><label className="label" htmlFor="bs">PNG size</label><select id="bs" className="input" value={scale} onChange={(e) => setScale(+e.target.value)}><option value={2}>Small</option><option value={3}>Medium</option><option value={5}>Large</option></select></div>
          </div>
        </div>
        <p className="px-1 text-sm text-muted">Generating a barcode doesn’t register a product. Retail shelves need numbers issued through GS1 or your local GS1 office. Code 128 and Code 39 are fine for your own inventory and labels.</p>
      </div>
      <div className="space-y-3 md:sticky md:top-6">
        <div className="card p-4">
          <svg ref={svg} role="img" aria-label="Barcode preview" className={ok ? 'block overflow-hidden rounded-xl' : 'hidden'} />
          {!ok && <div className="grid aspect-[4/3] place-items-center rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Enter a value to see your barcode.</div>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-primary" disabled={!ok} onClick={doPng}><Download size={18} />PNG</button>
          <button className="btn-primary" disabled={!ok} onClick={doSvg}><FileCode2 size={18} />SVG</button>
        </div>
        <button className="btn-soft w-full" disabled={!ok} onClick={() => { save(); toast('Saved to history'); }}><Bookmark size={18} />Save to history</button>
      </div>
    </div>
  );
}
