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
  const { data: isAdmin = false } = useQuery({
    queryKey: ['staff-admin-role'],
    enabled: access?.allowed === true,
    queryFn: async () => {
      const { data: identity, error: authError } = await supabase.auth.getUser();
      if (authError || !identity.user?.email_confirmed_at) return false;
      const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', identity.user.id).eq('role', 'admin').maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
    staleTime: 0,
  });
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
  return <div className="page"><h2>Employee Dashboard</h2><div className="tabs">{(isAdmin ? ['Orders', 'Menu', 'Staff Access'] : ['Orders', 'Menu']).map(value => <Button className={tab === value ? 'tab active' : 'tab'} key={value} onClick={() => { setTab(value); setSelected(null); }}>{value}</Button>)}</div>{tab === 'Staff Access' && isAdmin ? <StaffAccessPanel /> : tab === 'Menu' ? <EmployeeMenu /> : <>{profile && <form className="profile-form" onSubmit={saveProfile}><label>Staff display name<input className="input" value={profile.display_name} onChange={e => setProfile({ ...profile, display_name: e.target.value })} /></label><Button className="btn btn-small" type="submit">Save Profile</Button>{profileMessage && <p role="status">{profileMessage}</p>}</form>}{error && <p className="error" role="alert">{error.message}</p>}{message && <p className="error">{message}</p>}<Button variant="outline" onClick={() => refetch()}>Refresh Orders</Button>{!error && orders.length === 0 && <p className="muted">No orders yet.</p>}{orders.map(order => <article className="card staff-order" key={order.id}><div className="cart-top"><h3>{order.orderNumber}</h3><span className="price">{money(order.total)}</span></div><p>{order.name} · {order.orderType}</p><p className="muted small">{new Date(order.date).toLocaleString()}</p>{order.items.map((item, i) => <div key={i}>{item.quantity} × {item.name}{item.size && ` · ${item.size}`}</div>)}<p className="status">{order.progress?.status || 'Order Received'}</p><div className="receipt-actions"><Button className="btn btn-small" disabled={busy === order.id || getStatusSteps(order.orderType).at(-1) === order.progress?.status} onClick={() => changeStatus(order)}>{busy === order.id ? 'Updating…' : 'Change Status'}</Button><Button className="btn btn-outline btn-small" onClick={() => setSelected(order)}>Print Receipt</Button></div></article>)}{selected && <div className="receipt-view"><Button variant="link" onClick={() => setSelected(null)}>Close Receipt</Button><Receipt order={selected} /></div>}</>}</div>;
}

// The database independently verifies administrator permission on every RPC.
function StaffAccessPanel() {
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const { data: users = [], isPending, error, refetch } = useQuery({
    queryKey: ['pizza-admin-staff-list'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('pizza_admin_staff_list');
      if (error) throw error;
      return data || [];
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });
  async function decide(user, action) {
    const verb = { approved: 'Approve', rejected: 'Reject', revoked: 'Revoke access for' }[action];
    if (!window.confirm(`${verb} ${user.email}?`)) return;
    setBusy(user.user_id); setMessage('');
    try {
      const { error } = await supabase.rpc('pizza_admin_staff_decide', { target_id: user.user_id, requested_action: action });
      if (error) throw error;
      setMessage('Staff access updated.');
      await refetch();
    } catch (err) {
      setMessage(err?.message || 'Unable to update access.');
    } finally { setBusy(''); }
  }
  if (isPending) return <p>Loading staff accounts…</p>;
  if (error) return <><p role="alert" className="error">{error.message}</p><Button onClick={() => refetch()}>Try Again</Button></>;
  return <section>
    <h3>Staff Access Administration</h3>
    <p className="muted">Only verified employees can be approved. Rejecting or revoking access does not delete their account.</p>
    <Button variant="outline" disabled={Boolean(busy)} onClick={() => refetch()}>Refresh Staff</Button>
    {message && <p role="status" className="notice">{message}</p>}
    {users.length === 0 && <p>No staff accounts found.</p>}
    {users.map(user => <article className="card staff-order" key={user.user_id}>
      <h3>{user.display_name || 'Staff account'}</h3>
      <p style={{ overflowWrap: 'anywhere' }}>{user.email}</p>
      <p className="muted">{user.verified ? 'Email verified' : 'Email not verified'}</p>
      <p className="status">{user.access_status}</p>
      {user.access_status !== 'administrator' && <div className="receipt-actions">
        {user.access_status !== 'approved' && <Button className="btn btn-small" disabled={Boolean(busy) || !user.verified} onClick={() => decide(user, 'approved')}>Approve</Button>}
        {user.access_status === 'approved' ? <Button variant="outline" disabled={Boolean(busy)} onClick={() => decide(user, 'revoked')}>Revoke Access</Button> : user.access_status !== 'rejected' && <Button variant="outline" disabled={Boolean(busy)} onClick={() => decide(user, 'rejected')}>Reject</Button>}
      </div>}
    </article>)}
  </section>;
}
