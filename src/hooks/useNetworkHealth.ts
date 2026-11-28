import { useEffect, useState } from 'react';

export type NetworkHealth = 'good' | 'warning' | 'bad';

type NavigatorConnection = {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
};

function getNavigatorConnection(): NavigatorConnection | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & {
    connection?: NavigatorConnection;
    mozConnection?: NavigatorConnection;
    webkitConnection?: NavigatorConnection;
  };
  return nav.connection || nav.mozConnection || nav.webkitConnection || null;
}

export function getNetworkHealth(): NetworkHealth {
  if (typeof navigator === 'undefined') return 'good';
  if (!navigator.onLine) return 'bad';

  const connection = getNavigatorConnection();
  if (!connection) return 'good';

  const effectiveType = String(connection.effectiveType || '').toLowerCase();
  if (effectiveType === 'slow-2g' || effectiveType === '2g') return 'bad';
  if (effectiveType === '3g') return 'warning';

  const rtt = Number(connection.rtt);
  const downlink = Number(connection.downlink);
  if (Number.isFinite(rtt) && rtt > 1500) return 'warning';
  if (Number.isFinite(downlink) && downlink > 0 && downlink < 1) return 'warning';

  return 'good';
}

export function useNetworkHealth(): NetworkHealth {
  const [health, setHealth] = useState<NetworkHealth>(() => getNetworkHealth());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => setHealth(getNetworkHealth());
    update();

    window.addEventListener('online', update);
    window.addEventListener('offline', update);

    const connection = getNavigatorConnection();
    connection?.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      connection?.removeEventListener?.('change', update);
    };
  }, []);

  return health;
}
