// Error descriptions in expired email links must never become raw HTML.
export function emailLinkError(hash, search) {
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  const query = new URLSearchParams(search.replace(/^\?/, ''));
  if (!fragment.has('error') && !query.has('error')) return '';
  return 'This email link has expired or is invalid. Request a new verification or password reset email.';
}

export function verifiedEmployee(user, hasRole) {
  return Boolean(user?.email_confirmed_at) && hasRole === true;
}