import { NavLink } from "react-router-dom";
import {
  Home,
  ScanLine,
  QrCode,
  Library,
  Settings,
  BarChart3,
  Shield,
  LogOut,
} from "lucide-react";
import { useAuth } from "../lib/auth";

const MAIN = [
  { to: "/app", end: true, label: "Home", Icon: Home, strong: false },
  { to: "/app/scan", end: false, label: "Scan", Icon: ScanLine, strong: true },
  {
    to: "/app/create",
    end: false,
    label: "Create",
    Icon: QrCode,
    strong: true,
  },
  {
    to: "/app/library",
    end: false,
    label: "Library",
    Icon: Library,
    strong: false,
  },
  {
    to: "/app/settings",
    end: false,
    label: "Settings",
    Icon: Settings,
    strong: false,
  },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="no-print fixed inset-x-3 z-40 mx-auto max-w-md rounded-[28px] border border-line bg-[color-mix(in_srgb,var(--surface)_86%,transparent)] shadow-[0_10px_32px_rgba(17,19,24,.2)] backdrop-blur-xl md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
    >
      <ul className="flex items-stretch gap-0.5 p-1.5">
        {MAIN.map(({ to, end, label, Icon, strong }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex w-full flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${isActive ? "text-brand" : "text-muted"}`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-8 w-11 place-items-center rounded-2xl transition ${isActive && strong ? "bg-brand text-white" : strong ? "bg-brand/10 text-brand" : isActive ? "bg-brand/10" : ""}`}
                  >
                    <Icon size={21} strokeWidth={isActive ? 2.4 : 2} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SideNav() {
  const { profile, signOut } = useAuth();
  const items = [
    ...MAIN.slice(0, 4),
    {
      to: "/app/analytics",
      end: false,
      label: "Analytics",
      Icon: BarChart3,
      strong: false,
    },
    ...(profile?.role === "admin"
      ? [
          {
            to: "/app/admin",
            end: false,
            label: "Admin",
            Icon: Shield,
            strong: false,
          },
        ]
      : []),
    MAIN[4],
  ];
  return (
    <aside className="no-print fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface p-5 md:flex">
      <a href="/" className="mb-8 flex items-center gap-3">
        <img
          src="/logo.png"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10"
        />
        <span className="text-lg font-bold tracking-tight">SIKANA</span>
      </a>
      <nav aria-label="Primary">
        <ul className="space-y-1">
          {items.map(({ to, end, label, Icon, strong }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-[46px] items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${isActive ? (strong ? "bg-brand text-white" : "bg-brand/10 text-brand") : "text-muted hover:bg-brand/5 hover:text-ink"}`
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto">
        {profile && (
          <button
            style={{
              marginBottom: "8px",
              boxShadow: "1px 1px 0 1px #000",
            }}
            className="flex items-center bg-#111318 gap-3 justify-center w-full mb-2 rounded-[8px] py-4 px-3 text-[15px] hover:shadow-ink font-semibold transition hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
            onClick={signOut}
          >
            <LogOut size={20} />
            Log Out
          </button>
        )}
        <p className=" text-xs text-muted">Scan. Create. Connect.</p>
      </div>
    </aside>
  );
}
