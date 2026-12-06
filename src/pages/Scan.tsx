import { useEffect, useRef, useState } from 'react';
import { Camera, Flashlight, FlashlightOff, ImageUp, SwitchCamera, Loader2, RefreshCw, ImagePlus } from 'lucide-react';
import { decodeImage, detectCanvas, type Scan as ScanResult } from '../lib/decode';
import Seg from '../components/Seg';

type Cb = (text: string, format: string) => void;
type State = 'starting' | 'live' | 'denied' | 'error' | 'unsupported';

function CameraScanner({ onResult, onUpload }: { onResult: Cb; onUpload: () => void }) {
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
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let dead = false, raf = 0, last = 0, busy = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
    const found = (r: ScanResult) => { dead = true; setHit(true); navigator.vibrate?.(60); stop(); window.setTimeout(() => cb.current(r.text, r.format), 380); };

    const tick = (t: number) => {
      if (dead) return;
      const v = video.current;
      if (v && v.readyState >= 2 && !busy && t - last > 140) {
        last = t; busy = true;
        const s = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight));
        canvas.width = Math.round(v.videoWidth * s); canvas.height = Math.round(v.videoHeight * s);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        detectCanvas(canvas, ctx, false).then((r) => { busy = false; if (r && !dead) found(r); }).catch(() => { busy = false; });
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
  const blocked = state === 'denied' || state === 'error' || state === 'unsupported';

  return (
    <>
      <div className="relative aspect-square w-full overflow-hidden rounded-[32px] bg-[#111318]">
        <video ref={video} playsInline muted className={`h-full w-full object-cover ${facing === 'user' ? '-scale-x-100' : ''} ${blocked ? 'hidden' : ''}`} />
        {state === 'starting' && <div className="absolute inset-0 grid place-items-center text-white/80"><Loader2 className="animate-spin" size={30} /></div>}
        {state === 'live' && (
          <div className="pointer-events-none absolute inset-[12%]">
            <div className={`absolute inset-0 rounded-3xl border-[3px] transition-colors duration-200 ${hit ? 'border-green-400 bg-green-400/15' : 'border-white/90'}`} />
            {!hit && <div className="scanline absolute inset-x-3 h-0.5 rounded bg-brand shadow-[0_0_12px_#7856FF]" />}
          </div>
        )}
        {blocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Camera size={34} className="text-white/70" />
            <p className="font-semibold">{state === 'denied' ? 'Camera access is blocked' : state === 'unsupported' ? 'Camera isn’t available here' : 'Couldn’t start the camera'}</p>
            <p className="text-sm text-white/70">
              {state === 'denied' ? 'Allow camera access in your browser’s site settings, then try again.'
                : state === 'unsupported' ? 'Camera scanning needs HTTPS (or localhost) and a supported browser.' : note || 'Try again.'}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {state !== 'unsupported' && <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}><RefreshCw size={17} />Try again</button>}
              <button className="btn bg-white/15 text-white" onClick={onUpload}><ImageUp size={17} />Upload an image</button>
            </div>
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
      {note && state === 'live' && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{note}</p>}
    </>
  );
}

function UploadScanner({ onResult }: { onResult: Cb }) {
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [over, setOver] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const handle = async (f?: File) => {
    if (!f) return; setErr('');
    if (!f.type.startsWith('image/')) { setErr('Choose an image file (PNG, JPG, WebP).'); return; }
    setPreview(URL.createObjectURL(f)); setBusy(true);
    try {
      const r = await decodeImage(f);
      if (r) onResult(r.text, r.format); else setErr('No QR code or barcode found in that image. Try a sharper, closer photo with the whole code visible.');
    } catch { setErr('That image couldn’t be read. If it’s a HEIC photo, convert it to JPG or PNG first.'); }
    setBusy(false);
  };

  return (
    <>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); }}
        className={`relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-[32px] border-2 border-dashed p-6 text-center transition focus-within:outline focus-within:outline-2 focus-within:outline-brand ${over ? 'border-brand bg-brand/10' : 'border-line bg-surface'}`}>
        {preview && <img src={preview} alt="Selected image" className="absolute inset-0 h-full w-full object-contain p-3" />}
        {busy && <div className="absolute inset-0 grid place-items-center bg-black/45 text-white"><span className="flex items-center gap-2 font-semibold"><Loader2 className="animate-spin" size={20} />Reading code…</span></div>}
        {!preview && (<>
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><ImagePlus size={28} /></span>
          <span className="text-lg font-bold">Choose an image</span>
          <span className="max-w-[16rem] text-sm text-muted">Pick a screenshot or photo from your gallery, or drop one here.</span>
        </>)}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      {err && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{err}</p>}
      {preview && !busy && <label className="btn-soft w-full cursor-pointer"><ImageUp size={18} />Choose another image<input type="file" accept="image/*" className="sr-only" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} /></label>}
    </>
  );
}

export default function Scan({ onResult, manual = false }: { onResult: Cb; manual?: boolean }) {
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [armed, setArmed] = useState(!manual);
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Scan</h1>
      <Seg label="Scan method" value={mode} onChange={setMode} options={[{ k: 'camera', l: 'Camera', icon: <Camera size={17} /> }, { k: 'upload', l: 'Upload image', icon: <ImageUp size={17} /> }]} />
      {mode === 'camera' && !armed ? (
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-4 rounded-[32px] bg-[#111318] p-6 text-center text-white">
          <Camera size={36} className="text-white/70" />
          <p className="max-w-[16rem] text-sm text-white/75">Your camera only turns on when you press the button. Nothing is recorded or uploaded.</p>
          <button className="btn-primary" onClick={() => setArmed(true)}>Start camera</button>
        </div>
      ) : mode === 'camera' ? <CameraScanner onResult={onResult} onUpload={() => setMode('upload')} /> : <UploadScanner onResult={onResult} />}
      <p className="text-center text-xs text-muted">Reads QR codes and common barcodes: EAN, UPC, Code 128, Code 39 and more. Nothing leaves your device.</p>
    </div>
  );
}
