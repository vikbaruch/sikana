import { useState } from 'react';
import type { ToolKind } from '../lib/content';
import { detectType, type Entry } from '../lib/payload';
import { useHistory } from '../lib/storage';
import Scan from '../pages/Scan';
import CreateQR from '../pages/CreateQR';
import CreateBarcode from '../pages/CreateBarcode';
import ResultSheet from './ResultSheet';

/** The real tools, embedded on the public pages. Guest mode: results stay on the device. */
export default function ToolHost({ tool }: { tool: ToolKind }) {
  const history = useHistory();
  const [open, setOpen] = useState<Entry | null>(null);
  if (tool === 'scan' || tool === 'barcode-scan') return (
    <div className="mx-auto max-w-md">
      {!open && <Scan manual onResult={(t, f) => setOpen(history.add('scanned', detectType(t, f), t, f))} />}
      {open && <><Scan manual onResult={() => {}} /><ResultSheet entry={open} onClose={() => setOpen(null)} /></>}
    </div>
  );
  if (tool === 'barcode-create') return <CreateBarcode history={history} />;
  return <CreateQR history={history} initialType={tool === 'wifi' ? 'wifi' : 'url'} />;
}
