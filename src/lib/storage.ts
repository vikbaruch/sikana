import { useCallback, useState } from 'react';
import type { Entry, QRType } from './payload';

const KEY = 'qrstudio.history.v1';
const MAX = 200;

function read(): Entry[] {
  try { const r = localStorage.getItem(KEY); const p = r ? JSON.parse(r) : []; return Array.isArray(p) ? p : []; } catch { return []; }
}
function write(e: Entry[]) { try { localStorage.setItem(KEY, JSON.stringify(e)); } catch { /* storage full or blocked */ } }

export function useHistory() {
  const [items, setItems] = useState<Entry[]>(read);
  const commit = useCallback((next: Entry[]) => { write(next); setItems(next); }, []);
  const add = useCallback((kind: Entry['kind'], type: QRType, content: string, format?: string) => {
    const cur = read();
    if (cur[0] && cur[0].kind === kind && cur[0].content === content) return cur[0];
    const e: Entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, type, content, format, ts: Date.now() };
    commit([e, ...cur].slice(0, MAX));
    return e;
  }, [commit]);
  const remove = useCallback((id: string) => commit(read().filter((e) => e.id !== id)), [commit]);
  const clear = useCallback(() => commit([]), [commit]);
  return { items, add, remove, clear };
}
export type History = ReturnType<typeof useHistory>;
