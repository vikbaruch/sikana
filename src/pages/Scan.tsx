import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, Flashlight, FlashlightOff, ImageUp, SwitchCamera, Loader2, RefreshCw } from 'lucide-react';
import { decodeImage } from '../lib/decode';

type State = 'starting' | 'live' | 'denied' | 'error' | 'unsupported';

export default function Scan({ onResult }: { onResult: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const cb = useRef(onResult); cb.current = onResult;
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [state, setState] = useState<State>('starting');
  const [torchOk, setTorchOk] = useState(false);
  const [torch, setTorch] = useState(false);
  const [cams, setCams] = useState(1);
  const [hit, setHit] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let dead = false, raf = 0, last = 0;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };

    const tick = (t: number) => {
      if (dead) return;
      const v = video.current;
      if (v && v.readyState >= 2 && t - last > 110) {
        last = t;
        const s = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight));
        canvas.width = Math.round(v.videoWidth * s); canvas.height = Math.round(v.videoHeight * s);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
        if (code?.data) { setHit(true); navigator.vibrate?.(60); stop(); window.setTimeout(() => !dead && cb.current(code.data), 380); return; }
      }
      raf = requestAnimationFrame(tick);
    };

    (async () => {
      setHit(false); setTorch(false); setTorchOk(false); setNote('');
      if (!navigator.mediaDevices?.getUserMedia) { setState('unsupported'); return; }
      setState('starting');
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
        stream.current = s;
        const v = video.current!; v.srcObject = s; await v.play();
        const caps: any = s.getVideoTracks()[0].getCapabilities?.() ?? {};
        setTorchOk(!!caps.torch);
        navigator.mediaDevices.enumerateDevices().then((d) => !dead && setCams(d.filter((x) => x.kind === 'videoinput').length)).catch(() => {});
        setState('live'); raf = requestAnimationFrame(tick);
      } catch (e: any) {
        if (dead) return;
        setState(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'denied' : 'error');
        setNote(e?.name === 'NotFoundError' ? 'No camera was found on this device.' : e?.name === 'NotReadableError' ? 'The camera is in use by another app.' : '');
      }
    })();
    return () => { dead = true; cancelAnimationFrame(raf); stop(); };
  }, [facing, attempt]);

  const toggleTorch = async () => {
    const track = stream.current?.getVideoTracks()[0]; if (!track) return;
    try { await track.applyConstraints({ advanced: [{ torch: !torch } as any] }); setTorch(!torch); } catch { setNote('Flashlight is not available on this camera.'); }
  };

  const pick = async (f?: File) => {
    if (!f) return; setBusy(true); setNote('');
    try {
      const text = await decodeImage(f);
      if (text) onResult(text); else setNote('No QR code found in that image. Try a sharper, closer photo.');
    } catch { setNote('That file couldn’t be read as an image.'); }
    setBusy(false);
  };

  const blocked = state === 'denied' || state === 'error' || state === 'unsupported';
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Scan</h1>
      <div className="relative aspect-square w-full overflow-hidden rounded-[32px] bg-[#111318]">
        <video ref={video} playsInline muted className={`h-full w-full object-cover ${facing === 'user' ? '-scale-x-100' : ''} ${blocked ? 'hidden' : ''}`} />
        {state === 'starting' && <div className="absolute inset-0 grid place-items-center text-white/80"><Loader2 className="animate-spin" size={30} /></div>}
        {state === 'live' && (
          <div className="pointer-events-none absolute inset-[14%]">
            <div className={`absolute inset-0 rounded-3xl border-[3px] transition-colors duration-200 ${hit ? 'border-green-400 bg-green-400/15' : 'border-white/90'}`} />
            {!hit && <div className="scanline absolute inset-x-3 h-0.5 rounded bg-brand shadow-[0_0_12px_#7856FF]" />}
          </div>
        )}
        {blocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Camera size={34} className="text-white/70" />
            <p className="font-semibold">{state === 'denied' ? 'Camera access is blocked' : state === 'unsupported' ? 'Camera isn’t available here' : 'Couldn’t start the camera'}</p>
            <p className="text-sm text-white/70">
              {state === 'denied' ? 'Allow camera access in your browser’s site settings, then try again. You can also scan from a photo below.'
                : state === 'unsupported' ? 'Camera scanning needs HTTPS (or localhost) and a supported browser. You can still scan from a photo.' : note || 'Try again, or scan from a photo.'}
            </p>
            {state !== 'unsupported' && <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}><RefreshCw size={17} />Try again</button>}
          </div>
        )}
        {state === 'live' && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-3">
            {torchOk && <button onClick={toggleTorch} aria-pressed={torch} aria-label="Flashlight" className={`grid h-12 w-12 place-items-center rounded-full backdrop-blur ${torch ? 'bg-brand text-white' : 'bg-black/50 text-white'}`}>{torch ? <Flashlight size={22} /> : <FlashlightOff size={22} />}</button>}
            {cams > 1 && <button onClick={() => setFacing(facing === 'environment' ? 'user' : 'environment')} aria-label="Switch camera" className="grid h-12 w-12 place-items-center rounded-full bg-black/50 text-white backdrop-blur"><SwitchCamera size={22} /></button>}
          </div>
        )}
      </div>
      {state === 'live' && !hit && <p className="text-center text-sm text-muted">Fit the code inside the frame.</p>}
      {hit && <p className="text-center text-sm font-semibold text-green-600">Code detected</p>}

      <label className={`btn-soft w-full cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        {busy ? <Loader2 className="animate-spin" size={18} /> : <ImageUp size={18} />}Scan from photo
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {note && state === 'live' && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{note}</p>}
      {note && !blocked && state !== 'live' && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{note}</p>}
      {blocked && note && state !== 'error' && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{note}</p>}
    </div>
  );
}
