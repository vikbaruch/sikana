import type { ReactNode } from 'react';

export default function Seg<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { k: T; l: string; icon?: ReactNode }[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="grid rounded-2xl border border-line bg-surface p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map((o) => (
        <button key={o.k} role="tab" aria-selected={value === o.k} onClick={() => onChange(o.k)}
          className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${value === o.k ? 'bg-brand text-white' : 'text-muted'}`}>{o.icon}{o.l}</button>
      ))}
    </div>
  );
}
