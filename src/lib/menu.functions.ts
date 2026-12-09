import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { verifiedEmployee } from './auth-rules';

// Public reads use only the publishable key and the menu's read-only policies.
export const getMenu = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Menu connection unavailable');
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const headers = new Headers(init?.headers); if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization'); headers.set('apikey', key); return fetch(input, { ...init, headers }); } } });
  const { data, error } = await client.from('menu_items').select('*').eq('deleted', false).order('sort_order');
  if (error) throw new Error('Could not load menu');
  const paths = (data || []).map(row => row.image_path).filter(Boolean);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  // Photos stay private; only non-deleted menu rows get short-lived links.
  const signed = paths.length ? await supabaseAdmin.storage.from('menu-images').createSignedUrls(paths, 3600) : { data: [] };
  return (data || []).map(row => ({ ...row, price: Number(row.price), image_url: signed.data?.find(image => image.path === row.image_path)?.signedUrl?.replace(url, import.meta.env['VITE_SUPABASE_URL']) || '' }));
});

export const getEmployeeAccess = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: identity, error: identityError } = await context.supabase.auth.getUser();
  if (identityError) throw new Error('Could not check your account. Please sign in again.');
  const { data, error } = await context.supabase.rpc('is_staff');
  if (error) throw new Error('Could not check employee permissions. Please try again.');
  return { allowed: verifiedEmployee(identity.user, data), verified: Boolean(identity.user?.email_confirmed_at) };
});

const menuSchema = z.object({ id: z.string().min(1).max(100), name: z.string().trim().min(1).max(100), description: z.string().max(500), category: z.enum(['Pizzas','Sides','Drinks','Desserts','Combos']), price: z.number().finite().min(0).max(9999), available: z.boolean(), brand: z.string().nullable(), image_path: z.string().nullable(), image_asset: z.string().nullable(), ingredients: z.array(z.string()).max(30), sizes: z.array(z.object({ name: z.string().min(1), price: z.number().min(0).max(9999) })).nullable() });
export const saveMenuItem = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => menuSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: allowed } = await context.supabase.rpc('is_staff');
  if (!allowed) throw new Error('Employee access required');
  const { error } = await context.supabase.from('menu_items').upsert({ ...data, deleted: false, updated_at: new Date().toISOString() }).select('id').single();
  if (error) throw new Error('Could not save menu item');
  return { ok: true };
});
export const deleteMenuItem = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string() }).parse(input)).handler(async ({ data, context }) => {
  const { data: allowed } = await context.supabase.rpc('is_staff');
  if (!allowed) throw new Error('Employee access required');
  // Soft deletion triggers a live update and preserves old order references.
  const { error } = await context.supabase.from('menu_items').update({ deleted: true, available: false, updated_at: new Date().toISOString() }).eq('id', data.id).select('id').single();
  if (error) throw new Error('Could not delete item');
  return { ok: true };
});