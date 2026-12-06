import { useState } from 'react';
import { QrCode, Barcode } from 'lucide-react';
import type { History } from '../lib/storage';
import Seg from '../components/Seg';
import CreateQR from './CreateQR';
import CreateBarcode from './CreateBarcode';

export default function Create({ history }: { history: History }) {
  const [m, setM] = useState<'qr' | 'barcode'>('qr');
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Create</h1>
        <div className="w-60"><Seg label="Code kind" value={m} onChange={setM} options={[{ k: 'qr', l: 'QR code', icon: <QrCode size={16} /> }, { k: 'barcode', l: 'Barcode', icon: <Barcode size={16} /> }]} /></div>
      </div>
      {m === 'qr' ? <CreateQR history={history} /> : <CreateBarcode history={history} />}
    </div>
  );
}
