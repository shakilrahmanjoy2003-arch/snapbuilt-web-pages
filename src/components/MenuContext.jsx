import { createContext, useContext, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMenu } from '../lib/menu.functions';
import { supabase } from '../integrations/supabase/client';
import { drinkPhotos } from '../data/drink-photos';
const MenuContext = createContext({ menu: [], loading: true, error: null });
const assets = import.meta.glob('../assets/*.jpg', { eager: true, query: '?url', import: 'default' });
export const menuQueryOptions = { queryKey: ['menu'], queryFn: () => getMenu(), staleTime: 30000 };
export function MenuProvider({ children }) {
  const queryClient = useQueryClient();
  const { data = [], isPending, error } = useQuery({ ...menuQueryOptions, refetchInterval: 300000 });
  useEffect(() => {
    // Deleted products cannot emit readable rows to customers; the safe revision
    // counter signals every change without revealing hidden product data.
    const channel = supabase.channel(`menu-${crypto.randomUUID()}`).on('postgres_changes', { event: '*', schema: 'public', table: 'menu_revision' }, () => queryClient.invalidateQueries({ queryKey: ['menu'] })).subscribe(status => { if (status === 'SUBSCRIBED') queryClient.invalidateQueries({ queryKey: ['menu'] }); });
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);
  const menu = data.map(row => {
    const photo = row.category === 'Drinks' ? drinkPhotos[row.id] : null;
    const savedImage = row.image_url || assets[`../assets/${row.image_asset}`];
    return { ...row, image: savedImage || photo?.url || '', uploadedImage: savedImage || '', photoCredit: !savedImage ? photo : null, sizes: row.sizes || undefined };
  });
  return <MenuContext.Provider value={{ menu, loading: isPending, error }}>{children}</MenuContext.Provider>;
}
export function useMenu() { return useContext(MenuContext); }