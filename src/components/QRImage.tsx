import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export type EC = 'L' | 'M' | 'Q' | 'H';

export async function qrSvg(text: string, o: { fg: string; bg: string; ec: EC; margin?: number }) {
  return QRCode.toString(text, { type: 'svg', margin: o.margin ?? 2, errorCorrectionLevel: o.ec, color: { dark: o.fg, light: o.bg } });
}

export default function QRImage({ text, fg = '#111318', bg = '#FFFFFF', ec = 'M', className = '', onError }:
  { text: string; fg?: string; bg?: string; ec?: EC; className?: string; onError?: (m: string) => void }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let ok = true;
    qrSvg(text, { fg, bg, ec }).then((s) => { if (ok) { setSvg(s); onError?.(''); } })
      .catch(() => { if (ok) { setSvg(''); onError?.('This is too long to fit in a QR code. Shorten it or lower the error correction level.'); } });
    return () => { ok = false; };
  }, [text, fg, bg, ec]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div role="img" aria-label="QR code" className={`overflow-hidden rounded-2xl [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
