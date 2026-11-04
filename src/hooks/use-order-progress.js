import { useEffect, useState } from 'react';
import { supabase } from '../integrations/supabase/client';

// Subscribe before fetching, then read again after reconnection to avoid missed changes.
export function useOrderProgress(id) {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return;
    let active = true;
    async function getOrderStatus() {
      const { data, error: readError } = await supabase.from('order_progress').select('*').eq('id', id).maybeSingle();
      if (!active) return;
      if (readError) setError('Tracking is temporarily unavailable.');
      else { setProgress(data); setError(''); }
    }
    const channel = supabase.channel(`tracking-${id}-${crypto.randomUUID()}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'order_progress', filter: `id=eq.${id}` }, payload => { if (active) setProgress(payload.new); }).subscribe(status => {
      if (!active) return;
      setConnected(status === 'SUBSCRIBED');
      if (status === 'SUBSCRIBED') getOrderStatus();
    });
    getOrderStatus();
    return () => { active = false; supabase.removeChannel(channel); };
  }, [id]);
  return { progress, error, connected };
}