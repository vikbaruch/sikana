import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sun,
  Moon,
  Smartphone,
  Download,
  Trash2,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Shield,
  PlayCircle,
  UploadIcon,
} from "lucide-react";
import { useTheme, type ThemePref } from "../lib/theme";
import { useAuth } from "../lib/auth";
import { useInstall, useUpdateReady } from "../lib/pwa";
import { useToast } from "../lib/toast";
import { backendOn } from "../lib/env";
import { FAQS } from "../lib/content";
import { replayTour } from "../components/Onboarding";
import { useApp } from "./AppLayout";

export const VERSION = "2.0.0";
const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section>
    <h2 className="mb-2 px-1 text-base font-bold">{title}</h2>
    <div className="card space-y-3 p-4 text-[15px]">{children}</div>
  </section>
);

export default function Settings() {
  const { history } = useApp();
  const [theme, setTheme] = useTheme();
  const { profile, signOut, updateProfile } = useAuth();
  const inst = useInstall();
  const upd = useUpdateReady();
  const toast = useToast();
  const [sure, setSure] = useState(false);
  const [dn, setDn] = useState("");
  const [bn, setBn] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  useEffect(() => {
    setDn(profile?.display_name || "");
    setBn(profile?.business_name || "");
  }, [profile]);
  const opts: [ThemePref, string, typeof Sun][] = [
    ["light", "Light", Sun],
    ["dark", "Dark", Moon],
    ["system", "System", Smartphone],
  ];
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {backendOn && (
        <Section title="Account">
          {profile ? (
            <>
              <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-[16px] border border-line bg-surface">
                {profile.avatar || avatarPreview ? (
                  <img
                    src={profile.avatar || avatarPreview}
                    alt={`${profile.display_name || "SiKANA Account"} profile`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span
                    className="text-3xl font-bold uppercase text-muted"
                    aria-label="Profile initials"
                  >
                    {(profile.display_name || profile.email || "?")
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toLowerCase() || "?"}
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  id="avatar-upload"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith("image/")) {
                      toast("Please choose an image file");
                      e.target.value = "";
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string")
                        setAvatarPreview(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center bg-black/60 text-white"
                  aria-label="Upload profile picture"
                  title="Upload profile picture"
                >
                  <UploadIcon size={18} />
                </label>
              </div>
              <p className="text-muted">
                <b className="text-ink">{profile.email}</b> ·{" "}
                <span className="capitalize">{profile.role}</span> account
              </p>
              <div>
                <label className="label" htmlFor="dn">
                  Your name
                </label>
                <input
                  id="dn"
                  className="input"
                  value={dn}
                  onChange={(e) => setDn(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="email">
                  Your email
                </label>
                <input
                  id="email"
                  className="input"
                  value={profile?.email}
                  disabled
                />
              </div>
              {profile.role === "business" && (
                <div>
                  <label className="label" htmlFor="bn">
                    Business name
                  </label>
                  <input
                    id="bn"
                    className="input"
                    value={bn}
                    onChange={(e) => setBn(e.target.value)}
                  />
                </div>
              )}
              <button
                className="btn-soft w-full"
                disabled={
                  dn === (profile.display_name || "") &&
                  bn === (profile.business_name || "")
                }
                onClick={async () => {
                  const e = await updateProfile({
                    display_name: dn.trim() || null,
                    ...(profile.role === "business"
                      ? { business_name: bn.trim() || null }
                      : {}),
                  });
                  toast(e || "Saved");
                }}
              >
                Save profile
              </button>
              {profile.role === "admin" && (
                <Link to="/app/admin" className="btn-soft w-full">
                  <Shield size={18} />
                  Admin console
                </Link>
              )}
              <button className="btn-soft w-full" onClick={signOut}>
                <LogOut size={18} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <p className="text-muted">
                Sign in to keep codes in the cloud, make editable codes and see
                scan analytics.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-soft">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-primary">
                  Create account
                </Link>
              </div>
            </>
          )}
        </Section>
      )}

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
                button, or open the ⋮ menu and choose Install app.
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
          After your first visit online, the app opens offline. Scanning,
          creating and history work offline; opening links and anything needing
          your account need a connection.
        </p>
      </Section>

      <Section title="Guide and help">
        <button className="btn-soft w-full" onClick={replayTour}>
          <PlayCircle size={18} />
          Replay the welcome tour
        </button>
        <div className="divide-y divide-line">
          {FAQS.slice(0, 8).map((f) => (
            <details key={f.q} className="py-3">
              <summary className="cursor-pointer font-semibold marker:hidden">
                {f.q}
              </summary>
              <p className="mt-1.5 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section title="Privacy">
        <p className="flex gap-3 text-muted">
          <ShieldCheck className="mt-0.5 shrink-0 text-brand" size={20} />
          Scanning and creating happen on your device. Camera frames and photos
          are never uploaded. History stays in this browser, so clearing browser
          data or switching devices removes it. Link safety checks run on your
          device.
        </p>
        <Link
          to="/privacy"
          className="text-brand transition hover:no-underline block ml-[32px] underline"
        >
          Full privacy policy
        </Link>
        {!sure ? (
          <button
            className="btn-soft w-full"
            disabled={!history.items.length}
            onClick={() => setSure(true)}
          >
            <Trash2 size={18} />
            Clear device history ({history.items.length})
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
          <img src="/logo.png" alt="" className="h-12 w-12" />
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
