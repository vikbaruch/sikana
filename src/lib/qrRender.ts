import QRCode from 'qrcode';

export type Dots = 'square' | 'rounded' | 'dots';
export type Frame = 'none' | 'outline' | 'label';
export type EC = 'L' | 'M' | 'Q' | 'H';
export interface QROpts { fg: string; fg2: string; bg: string; ec: EC; dots: Dots; frame: Frame; label: string; logo: string }
export const DEFAULTS: QROpts = { fg: '#111318', fg2: '', bg: '#FFFFFF', ec: 'M', dots: 'square', frame: 'none', label: 'Scan me', logo: '' };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
let uid = 0;

/** Draws the QR code ourselves so we can do gradients, shapes, a logo and a frame. Throws if the text is too long. */
export function buildQR(text: string, o: QROpts): { svg: string; w: number; h: number } {
  const qr = QRCode.create(text, { errorCorrectionLevel: o.logo ? 'H' : o.ec });
  const n = qr.modules.size, d = qr.modules.data, Q = 3, S = n + Q * 2;
  const finder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const L = Math.max(5, Math.floor(n * 0.2)), s0 = (n - L) / 2;
  const underLogo = (r: number, c: number) => !!o.logo && c + 1 > s0 && c < s0 + L && r + 1 > s0 && r < s0 + L;

  let p = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!d[r * n + c] || underLogo(r, c) || (o.dots !== 'square' && finder(r, c))) continue;
    const x = c + Q, y = r + Q;
    p += o.dots === 'dots' ? `M${x + 0.04} ${y + 0.5}a.46 .46 0 1 0 .92 0a.46 .46 0 1 0 -.92 0z`
      : o.dots === 'rounded' ? `M${x + 0.3} ${y}h.4a.3 .3 0 0 1 .3 .3v.4a.3 .3 0 0 1 -.3 .3h-.4a.3 .3 0 0 1 -.3 -.3v-.4a.3 .3 0 0 1 .3 -.3z`
      : `M${x} ${y}h1v1h-1z`;
  }
  if (o.dots !== 'square') {
    for (const [fx, fy] of [[Q, Q], [Q + n - 7, Q], [Q, Q + n - 7]]) {
      p += `M${fx + 2} ${fy}h3a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2z`
        + `M${fx + 2.5} ${fy + 1}h2a1.5 1.5 0 0 1 1.5 1.5v2a1.5 1.5 0 0 1 -1.5 1.5h-2a1.5 1.5 0 0 1 -1.5 -1.5v-2a1.5 1.5 0 0 1 1.5 -1.5z`
        + `M${fx + 3} ${fy + 2}h1a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1z`;
    }
  }
  const gid = 'g' + ++uid;
  const defs = o.fg2 ? `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${S}" y2="${S}"><stop offset="0" stop-color="${o.fg}"/><stop offset="1" stop-color="${o.fg2}"/></linearGradient></defs>` : '';
  const fill = o.fg2 ? `url(#${gid})` : o.fg;
  let inner = `<rect width="${S}" height="${S}" fill="${o.bg}"${o.frame === 'none' ? '' : ' rx="1.6"'}/><path d="${p}" fill="${fill}" fill-rule="evenodd"/>`;
  if (o.logo) inner += `<rect x="${Q + s0 - 0.4}" y="${Q + s0 - 0.4}" width="${L + 0.8}" height="${L + 0.8}" rx="1.2" fill="${o.bg}"/><image href="${o.logo}" x="${Q + s0 + 0.3}" y="${Q + s0 + 0.3}" width="${L - 0.6}" height="${L - 0.6}" preserveAspectRatio="xMidYMid slice"/>`;

  const head = (w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="geometricPrecision">${defs}`;
  if (o.frame === 'label') {
    const F = 1.5, B = 6.5, w = S + F * 2, h = S + F + B + F;
    return { w, h, svg: `${head(w, h)}<rect width="${w}" height="${h}" rx="3" fill="${o.fg}"/><g transform="translate(${F} ${F})">${inner}</g><text x="${w / 2}" y="${F + S + (B + F) / 2 + 1}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="3" font-weight="700" fill="${o.bg}">${esc(o.label.slice(0, 24))}</text></svg>` };
  }
  if (o.frame === 'outline') {
    const F = 2, w = S + F * 2;
    return { w, h: w, svg: `${head(w, w)}<rect width="${w}" height="${w}" rx="3.5" fill="${o.bg}"/><rect x=".4" y=".4" width="${w - 0.8}" height="${w - 0.8}" rx="3.1" fill="none" stroke="${o.fg}" stroke-width=".8"/><g transform="translate(${F} ${F})">${inner}</g></svg>` };
  }
  return { w: S, h: S, svg: `${head(S, S)}${inner}</svg>` };
}

export const sizedSvg = (svg: string, w: number, h: number, px: number) => svg.replace('<svg ', `<svg width="${px}" height="${Math.round((px * h) / w)}" `);

export function svgToPng(svg: string, w: number, h: number, px: number): Promise<Blob> {
  const pw = px, ph = Math.round((px * h) / w);
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; c.getContext('2d')!.drawImage(img, 0, 0, pw, ph); c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'); };
    img.onerror = () => rej(new Error('image'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sizedSvg(svg, w, h, pw));
  });
}
