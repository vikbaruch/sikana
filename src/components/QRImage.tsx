import { useEffect, useMemo } from 'react';
import { buildQR, DEFAULTS, type QROpts } from '../lib/qrRender';

export default function QRImage({ text, opts, className = '', onError }: { text: string; opts?: Partial<QROpts>; className?: string; onError?: (m: string) => void }) {
  const svg = useMemo(() => { try { return buildQR(text, { ...DEFAULTS, ...opts }).svg; } catch { return ''; } }, [text, JSON.stringify(opts)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onError?.(svg ? '' : 'This is too long to fit in a QR code. Shorten it or lower the error correction level.'); }, [svg]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div role="img" aria-label="QR code" className={`overflow-hidden rounded-2xl [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
