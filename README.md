# QR Studio

React + TypeScript + Tailwind + Vite PWA. QR generation: `qrcode`. Decoding: `jsqr`. Icons: `lucide-react`.

    npm install
    npm run dev       # http://localhost (camera works on localhost)
    npm run build     # outputs dist/ including sw.js with the precache list
    npm run preview   # test the service worker and install flow locally

Deploy `dist/` to any static host over HTTPS (Netlify, Vercel, Cloudflare Pages, GitHub Pages).
The service worker is only registered in production builds.

## Limits
- Camera needs HTTPS or localhost. iOS requires Safari for Add to Home Screen.
- Flashlight and camera switching depend on the browser and device (Chrome on Android supports torch; iOS Safari does not).
- Browsers cannot join Wi-Fi networks; the result screen shows the details and copies the password.
- "Copy image" needs ClipboardItem support (not in all browsers); PNG/SVG download always works.
- Offline: the app shell, scanning, generating, history and settings work. Opening links, Maps and WhatsApp need a connection.
