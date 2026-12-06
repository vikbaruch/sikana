import jsQR from 'jsqr';

export interface Scan { text: string; format: string }

// 1) Native BarcodeDetector where the browser has it (fast, reads QR + 1D barcodes)
const BD: any = (globalThis as any).BarcodeDetector;
let nativeP: Promise<any> | null = null;
const native = () => BD ? (nativeP ??= BD.getSupportedFormats().then((f: string[]) => new BD({ formats: f })).catch(() => null)) : Promise.resolve(null);

// 3) ZXing fallback for barcodes (loaded only when needed, bundled so it works offline)
let zx: Promise<typeof import('@zxing/library')> | null = null;
async function zxing(img: ImageData): Promise<Scan | null> {
  const Z = await (zx ??= import('@zxing/library'));
  const gray = new Uint8ClampedArray(img.width * img.height);
  for (let i = 0, j = 0; i < gray.length; i++, j += 4) gray[i] = (img.data[j] * 299 + img.data[j + 1] * 587 + img.data[j + 2] * 114) / 1000;
  const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(gray, img.width, img.height)));
  const reader = new Z.MultiFormatReader();
  reader.setHints(new Map<any, any>([[Z.DecodeHintType.TRY_HARDER, true]]));
  try { const r = reader.decode(bmp); return { text: r.getText(), format: Z.BarcodeFormat[r.getBarcodeFormat()] }; } catch { return null; }
}

export async function detectCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, thorough = true): Promise<Scan | null> {
  const nd = await native();
  if (nd) { try { const r = await nd.detect(canvas); if (r[0]?.rawValue) return { text: r[0].rawValue, format: String(r[0].format).toUpperCase() }; } catch { /* fall through */ } }
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const q = jsQR(img.data, img.width, img.height, { inversionAttempts: thorough ? 'attemptBoth' : 'dontInvert' });
  if (q?.data) return { text: q.data, format: 'QR_CODE' };
  return nd ? null : zxing(img);
}

/** Decode a QR code or barcode from an image file. Tries several sizes because very large photos can defeat decoders. */
export async function decodeImage(file: File): Promise<Scan | null> {
  const bmp = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    for (const max of [1600, 1000, 640]) {
      const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
      canvas.width = Math.max(1, Math.round(bmp.width * s)); canvas.height = Math.max(1, Math.round(bmp.height * s));
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const r = await detectCanvas(canvas, ctx, true);
      if (r) return r;
    }
    return null;
  } finally { bmp.close(); }
}
