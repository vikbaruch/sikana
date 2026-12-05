import { Copy, Share2, Trash2 } from 'lucide-react';
import { summary, TYPE_LABEL, type Entry } from '../lib/payload';
import { canShare, copyText, fmtDate, shareText } from '../lib/util';
import { useToast } from '../lib/toast';
import { TYPE_ICON } from './ResultSheet';

export default function EntryRow({ e, onOpen, onDelete }: { e: Entry; onOpen: (e: Entry) => void; onDelete?: (id: string) => void }) {
  const toast = useToast();
  const Icon = TYPE_ICON[e.type];
  const full = !!onDelete;
  return (
    <li className="flex items-center gap-1 rounded-2xl p-1.5 hover:bg-brand/5">
      <button onClick={() => onOpen(e)} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={20} /></span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{summary(e.content, e.type)}</span>
          <span className="block truncate text-xs text-muted">{TYPE_LABEL[e.type]}, {e.kind === 'scanned' ? 'scanned' : 'created'} {fmtDate(e.ts)}</span>
        </span>
      </button>
      {full && (
        <span className="flex shrink-0">
          <button className="iconbtn" aria-label="Copy" onClick={async () => toast((await copyText(e.content)) ? 'Copied' : 'Copy failed')}><Copy size={18} /></button>
          {canShare() && <button className="iconbtn" aria-label="Share" onClick={() => shareText(e.content)}><Share2 size={18} /></button>}
          <button className="iconbtn" aria-label="Delete" onClick={() => { onDelete!(e.id); toast('Deleted'); }}><Trash2 size={18} /></button>
        </span>
      )}
    </li>
  );
}
