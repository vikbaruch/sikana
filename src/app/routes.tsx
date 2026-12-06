import Scan from '../pages/Scan';
import Create from '../pages/Create';
import { useApp } from './AppLayout';

// The scanner is unmounted while a result is showing so the camera restarts fresh when the sheet closes.
export const ScanRoute = () => { const { scanned, sheetOpen } = useApp(); return sheetOpen ? null : <Scan onResult={scanned} />; };
export const CreateRoute = () => { const { history } = useApp(); return <Create history={history} />; };
