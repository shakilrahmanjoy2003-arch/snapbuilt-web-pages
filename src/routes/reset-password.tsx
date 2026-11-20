import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { emailLinkError } from '@/lib/auth-rules';
export const Route = createFileRoute('/reset-password')({ head: () => ({ meta: [{ title: 'Reset Staff Password – Pizza Mont Royal' }, { name: 'description', content: 'Set a new staff password.' }, { property: 'og:title', content: 'Reset Staff Password – Pizza Mont Royal' }, { property: 'og:description', content: 'Set a new staff password.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: ResetPassword });
function ResetPassword() {
  const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    const error = emailLinkError(window.location.hash, window.location.search);
    if (error) { sessionStorage.removeItem('pizza-recovery'); setMessage(error); return; }
    setRecovery(window.location.hash.includes('type=recovery') || sessionStorage.getItem('pizza-recovery') === 'yes');
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!recovery || busy) return; setBusy(true); setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      sessionStorage.removeItem('pizza-recovery'); setRecovery(false);
      setMessage('Password updated. You can now sign in with your new password.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not reset password. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="page"><h2>Reset Password</h2>{recovery ? <form onSubmit={submit}><label>New password<input className="input" required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></label><Button className="btn btn-full" disabled={busy}>Save Password</Button></form> : <p className="notice">Open the password reset link from your email.</p>}<p role="status">{message}</p></div>;
}