import { useState } from "react";
import {
  Sun,
  Moon,
  Smartphone,
  Download,
  Trash2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import type { ThemePref } from "../lib/theme";
import type { History } from "../lib/storage";
import { useInstall, useUpdateReady } from "../lib/pwa";
import { useToast } from "../lib/toast";

export const VERSION = "1.1.0";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-base font-bold">{title}</h2>
      <div className="card space-y-3 p-4 text-[15px]">{children}</div>
    </section>
  );
}

export default function Settings({
  theme,
  setTheme,
  history,
}: {
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  history: History;
}) {
  const inst = useInstall();
  const upd = useUpdateReady();
  const toast = useToast();
  const [sure, setSure] = useState(false);
  const opts = [
    ["light", "Light", Sun],
    ["dark", "Dark", Moon],
    ["system", "System", Smartphone],
  ] as const;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Section title="Appearance">
        <div
          role="radiogroup"
          aria-label="Theme"
          className="grid grid-cols-3 gap-2"
        >
          {opts.map(([k, l, I]) => (
            <button
              key={k}
              role="radio"
              aria-checked={theme === k}
              onClick={() => setTheme(k)}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border text-sm font-semibold transition ${theme === k ? "border-brand bg-brand text-white" : "border-line text-muted"}`}
            >
              <I size={20} />
              {l}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Install app">
        {inst.standalone ? (
          <p className="text-muted">SIKANA is installed on this device.</p>
        ) : (
          <>
            {inst.can && (
              <button className="btn-primary w-full" onClick={inst.install}>
                <Download size={18} />
                Install SIKANA
              </button>
            )}
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                <b className="text-ink">Android (Chrome):</b> tap the install
                button above, or open the ⋮ menu and choose Install app.
              </li>
              <li>
                <b className="text-ink">iPhone and iPad (Safari):</b> tap Share,
                then Add to Home Screen. Other iOS browsers can’t install apps.
              </li>
              <li>
                <b className="text-ink">Desktop (Chrome, Edge):</b> use the
                install icon in the address bar.
              </li>
            </ul>
          </>
        )}
        <p className="text-sm text-muted">
          Installing needs HTTPS. After your first visit online, the app opens
          offline. Scanning and creating work offline; opening links, Maps and
          WhatsApp still need a connection.
        </p>
      </Section>

      <Section title="Privacy">
        <p className="flex gap-3 text-muted">
          <ShieldCheck className="mt-0.5 shrink-0 text-brand" size={20} />
          Scanning and creating happen on your device. Camera frames and photos
          are never uploaded, there is no account, and no analytics or tracking.
          History is stored only in this browser, so clearing browser data or
          switching devices removes it. Link safety checks also run on your
          device.
        </p>
        {!sure ? (
          <button
            className="btn-soft w-full"
            disabled={!history.items.length}
            onClick={() => setSure(true)}
          >
            <Trash2 size={18} />
            Clear history ({history.items.length})
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              className="btn bg-red-600 text-white"
              onClick={() => {
                history.clear();
                setSure(false);
                toast("History cleared");
              }}
            >
              Delete all
            </button>
            <button className="btn-soft" onClick={() => setSure(false)}>
              Cancel
            </button>
          </div>
        )}
      </Section>

      <Section title="About">
        <div className="flex items-center gap-3">
          <img src="logo.png" alt="" className="h-12 w-12" />
          <div>
            <p className="font-bold">SIKANA</p>
            <p className="text-sm text-muted">Version {VERSION}</p>
          </div>
        </div>
        <p className="text-muted">
          Everyday scanning and code creation. Built with Rwanda in mind,
          designed for everyone.
        </p>
        {upd.ready && (
          <button className="btn-primary w-full" onClick={upd.apply}>
            <RefreshCw size={18} />
            Update to latest version
          </button>
        )}
      </Section>
    </div>
  );
}
