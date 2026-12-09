import { useEffect, useState } from 'react';
import { getOrderProgress } from '../lib/orders.functions';

// Checks the order status every 10 seconds using the private receipt token.
export function useOrderProgress(id, token) {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(id) || !token) return;
    let active = true;
    async function getOrderStatus() {
      try {
        const data = await getOrderProgress({ data: { id, token } });
        if (active) { setProgress(data); setError(''); setConnected(true); }
      } catch { if (active) { setError('Tracking is temporarily unavailable.'); setConnected(false); } }
    }
    getOrderStatus();
    const timer = setInterval(getOrderStatus, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [id, token]);
  return { progress, error, connected };
}
