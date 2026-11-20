import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { getStaffOrders, updateOrderStatus } from '../lib/orders.functions';
import { getStatusSteps } from '../lib/order-rules';
import { supabase } from '../integrations/supabase/client';
import { Button } from './ui/button';
import { money } from '../CartContext';
import Receipt from './Receipt';
import EmployeeMenu from './EmployeeMenu';
import { getEmployeeAccess } from '../lib/menu.functions';

export default function StaffDashboard() {
  const accessFn = useServerFn(getEmployeeAccess);
  const { data: access, isPending: accessPending, error: accessError, refetch: recheckAccess } = useQuery({ queryKey: ['employee-access'], queryFn: () => accessFn() });
  const [tab, setTab] = useState('Orders');
  const fetchOrders = useServerFn(getStaffOrders); const updateStatus = useServerFn(updateOrderStatus);
  const { data: orders = [], error, refetch } = useQuery({ queryKey: ['staff-orders'], queryFn: () => fetchOrders(), enabled: access?.allowed === true });
  const [selected, setSelected] = useState(null); const [busy, setBusy] = useState(''); const [message, setMessage] = useState('');
  const [profile, setProfile] = useState(null); const [profileMessage, setProfileMessage] = useState('');
  useEffect(() => {
    if (!access?.allowed) return;
    let active = true;
    supabase.auth.getUser().then(async ({ data }) => { if (!data.user) return; const result = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle(); if (active) setProfile(result.data); });
    const channel = supabase.channel(`staff-orders-${crypto.randomUUID()}`).on('postgres_changes', { event: '*', schema: 'public', table: 'order_progress' }, () => refetch()).subscribe(status => { if (status === 'SUBSCRIBED') refetch(); });
    return () => { active = false; supabase.removeChannel(channel); };
  }, [refetch, access?.allowed]);
  async function changeStatus(order) {
    const stages = getStatusSteps(order.orderType); const status = order.progress?.status; const next = stages[stages.indexOf(status) + 1]; if (!next) return;
    setBusy(order.id); setMessage('');
    try { await updateStatus({ data: { id: order.id, status: next, expectedStatus: status } }); await refetch(); } catch (err) { setMessage(err.message); } finally { setBusy(''); }
  }
  async function saveProfile(e) { e.preventDefault(); if (!profile) return; const { error } = await supabase.from('profiles').update({ display_name: profile.display_name }).eq('id', profile.id); setProfileMessage(error ? 'Could not save profile.' : 'Profile saved.'); }
  if (accessPending) return <div className="page">Checking employee access…</div>;
  if (accessError) return <div className="page"><h2>Employee Dashboard</h2><p role="alert" className="error">{accessError.message}</p><Button variant="outline" onClick={() => recheckAccess()}>Try Again</Button></div>;
  if (!access?.allowed) return <div className="page"><h2>Employee Dashboard</h2><p className="notice">{access?.verified ? 'Your email is verified, but restaurant approval is still required for employee access.' : 'Verify your email before accessing the employee dashboard.'}</p><Button variant="outline" onClick={() => recheckAccess()}>Check Access Again</Button></div>;
  return <div className="page"><h2>Employee Dashboard</h2><div className="tabs">{['Orders', 'Menu'].map(value => <Button className={tab === value ? 'tab active' : 'tab'} key={value} onClick={() => { setTab(value); setSelected(null); }}>{value}</Button>)}</div>{tab === 'Menu' ? <EmployeeMenu /> : <>{profile && <form className="profile-form" onSubmit={saveProfile}><label>Staff display name<input className="input" value={profile.display_name} onChange={e => setProfile({ ...profile, display_name: e.target.value })} /></label><Button className="btn btn-small" type="submit">Save Profile</Button>{profileMessage && <p role="status">{profileMessage}</p>}</form>}{error && <p className="error" role="alert">{error.message}</p>}{message && <p className="error">{message}</p>}<Button variant="outline" onClick={() => refetch()}>Refresh Orders</Button>{!error && orders.length === 0 && <p className="muted">No orders yet.</p>}{orders.map(order => <article className="card staff-order" key={order.id}><div className="cart-top"><h3>{order.orderNumber}</h3><span className="price">{money(order.total)}</span></div><p>{order.name} · {order.orderType}</p><p className="muted small">{new Date(order.date).toLocaleString()}</p>{order.items.map((item, i) => <div key={i}>{item.quantity} × {item.name}{item.size && ` · ${item.size}`}</div>)}<p className="status">{order.progress?.status || 'Order Received'}</p><div className="receipt-actions"><Button className="btn btn-small" disabled={busy === order.id || getStatusSteps(order.orderType).at(-1) === order.progress?.status} onClick={() => changeStatus(order)}>{busy === order.id ? 'Updating…' : 'Change Status'}</Button><Button className="btn btn-outline btn-small" onClick={() => setSelected(order)}>Print Receipt</Button></div></article>)}{selected && <div className="receipt-view"><Button variant="link" onClick={() => setSelected(null)}>Close Receipt</Button><Receipt order={selected} /></div>}</>}</div>;
}