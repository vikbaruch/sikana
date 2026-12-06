import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth, type Role } from '../lib/auth';
import { backendOn } from '../lib/env';

/** Shows a friendly prompt instead of the page when the visitor is signed out or lacks the role. */
export default function Gate({ children, role, what }: { children: ReactNode; role?: Role; what: string }) {
  const { ready, profile } = useAuth();
  if (!backendOn) return <Card title="Accounts aren’t enabled" body="This deployment has no backend configured yet. Scanning and creating codes still work." />;
  if (!ready) return <p className="py-20 text-center text-muted" role="status">Loading…</p>;
  if (!profile) return <Card title={`Sign in to ${what}`} body="A free account keeps your codes in the cloud and unlocks editable codes with scan analytics." action />;
  if (profile.status === 'suspended') return <Card title="Account suspended" body="Your account is suspended. Contact the site administrator." />;
  if (role && profile.role !== role) return <Card title="Not allowed" body="You don’t have access to this page." />;
  return <>{children}</>;
}
function Card({ title, body, action }: { title: string; body: string; action?: boolean }) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
      <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand"><Lock size={26} /></span>
      <h1 className="text-xl font-bold">{title}</h1><p className="mt-2 text-[15px] text-muted">{body}</p>
      {action && <div className="mt-5 grid grid-cols-2 gap-2"><Link to="/login" className="btn-soft">Sign in</Link><Link to="/signup" className="btn-primary">Create account</Link></div>}
    </div>
  );
}
