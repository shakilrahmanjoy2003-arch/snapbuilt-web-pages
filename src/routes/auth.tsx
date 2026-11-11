import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/auth')({ head: () => ({ meta: [{ title: 'Staff Sign In – Pizza Mont Royal' }, { name: 'description', content: 'Secure restaurant staff access.' }, { property: 'og:title', content: 'Staff Sign In – Pizza Mont Royal' }, { property: 'og:description', content: 'Secure restaurant staff access.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: StaffAuth });
function StaffAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' });
        if (error) throw error; setMessage('If this account exists, a reset link has been sent.');
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name } } });
        if (error) throw error; setMessage('Check your email to confirm your account. Staff access requires restaurant approval.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: '/staff' });
      }
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Please try again.'); } finally { setBusy(false); }
  }
  return <div className="page"><h2>Pizza Mont Royal Staff</h2><form onSubmit={submit} className="staff-auth">{mode === 'signup' && <label>Display name<input required className="input" value={name} onChange={e => setName(e.target.value)} /></label>}<label>Email<input required type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>{mode !== 'reset' && <label>Password<input required type="password" minLength={8} className="input" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>}<Button className="btn btn-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Staff Account' : 'Send Reset Link'}</Button></form>{message && <p role="status" className="notice">{message}</p>}<div className="receipt-actions"><Button variant="link" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage(''); }}>{mode === 'signup' ? 'Back to Sign In' : 'Request Staff Account'}</Button><Button variant="link" onClick={() => { setMode(mode === 'reset' ? 'login' : 'reset'); setMessage(''); }}>{mode === 'reset' ? 'Back to Sign In' : 'Forgot Password?'}</Button></div></div>;
}