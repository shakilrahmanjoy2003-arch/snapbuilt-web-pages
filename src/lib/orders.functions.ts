import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { calculateOrderTotal, priceOrderItems } from './order-rules';

const itemSchema = z.object({ productId: z.string(), key: z.string().max(500), quantity: z.number().int().min(1).max(99), size: z.string().optional(), crust: z.string().optional(), toppings: z.array(z.string()).max(10).optional(), removed: z.array(z.string()).max(10).optional() });
const orderSchema = z.object({ name: z.string().trim().min(1).max(100), phone: z.string().trim().min(5).max(30), street: z.string().max(200), city: z.string().max(100), postal: z.string().max(20), orderType: z.enum(['Pickup', 'Delivery']), payment: z.enum(['Pay Online (Demo Only)', 'Pay at Pickup / Delivery']), items: z.array(itemSchema).min(1).max(100), requestId: z.string().uuid(), receiptToken: z.string().uuid() });

async function hashToken(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

// Guest checkout is public, but prices and choices are validated on the server.
export const createOrder = createServerFn({ method: 'POST' }).inputValidator(input => orderSchema.parse(input)).handler(async ({ data }) => {
  if (data.orderType === 'Delivery' && (!data.street.trim() || !data.city.trim() || !data.postal.trim())) throw new Error('Full delivery address required');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: menu, error: menuError } = await supabaseAdmin.from('menu_items').select('*').in('id', data.items.map(item => item.productId));
  if (menuError) throw new Error('Menu temporarily unavailable');
  const items = priceOrderItems(data.items, (menu || []).map(row => ({ ...row, price: Number(row.price), sizes: row.sizes || undefined })));
  const totals = calculateOrderTotal(items, data.orderType);
  const receiptHash = await hashToken(data.receiptToken);
  const details = { name: data.name, phone: data.phone, street: data.street, city: data.city, postal: data.postal, orderType: data.orderType, payment: data.payment, paymentStatus: data.payment === 'Pay Online (Demo Only)' ? 'Simulated — not paid' : 'Payment due', items, ...totals };
  const { data: order, error } = await supabaseAdmin.rpc('create_pizza_order', { request_id: data.requestId, token_hash: receiptHash, order_details: details });
  if (error || !order) throw new Error('Could not save your order. Please try again.');
  return { ...details, ...(order as object), receiptToken: data.receiptToken };
});

// A random private receipt token, never just an order number, unlocks contact details.
export const getPrivateReceipt = createServerFn({ method: 'POST' }).inputValidator(input => z.object({ id: z.string().uuid(), token: z.string().uuid() }).parse(input)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: row, error } = await supabaseAdmin.from('pizza_orders').select('id, order_number, details, created_at').eq('id', data.id).eq('receipt_token_hash', await hashToken(data.token)).maybeSingle();
  if (error || !row) throw new Error('Receipt unavailable. Open it on the device used to order.');
  return { ...(row.details as object), id: row.id, orderNumber: row.order_number, date: row.created_at };
});

// Tracking status is only returned to the device holding the private receipt token.
export const getOrderProgress = createServerFn({ method: 'POST' }).inputValidator(input => z.object({ id: z.string().uuid(), token: z.string().uuid() }).parse(input)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: order } = await supabaseAdmin.from('pizza_orders').select('id').eq('id', data.id).eq('receipt_token_hash', await hashToken(data.token)).maybeSingle();
  if (!order) throw new Error('Tracking unavailable');
  const { data: row, error } = await supabaseAdmin.from('order_progress').select('*').eq('id', data.id).maybeSingle();
  if (error) throw new Error('Tracking unavailable');
  return row;
});

export const getStaffOrders = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: allowed } = await context.supabase.rpc('is_staff');
  if (!allowed) throw new Error('Staff access has not been granted to this account.');
  const { data: orders, error } = await context.supabase.from('pizza_orders').select('id, order_number, details, created_at, order_progress(*)').order('created_at', { ascending: false }).limit(100);
  if (error) throw new Error('Could not load orders');
  return (orders || []).map(row => ({ ...(row.details as object), id: row.id, orderNumber: row.order_number, date: row.created_at, progress: row.order_progress }));
});

export const updateOrderStatus = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid(), status: z.string(), expectedStatus: z.string() }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc('update_order_status', { order_id: data.id, new_status: data.status, expected_status: data.expectedStatus });
  if (error) throw new Error('Could not update status. Refresh orders and try again.');
  return { ok: true };
});