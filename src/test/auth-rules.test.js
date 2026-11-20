import { describe, it, expect } from 'vitest';
import { emailLinkError, verifiedEmployee } from '../lib/auth-rules';
describe('employee security', () => {
  it('denies an unverified employee even when a role exists', () => {
    expect(verifiedEmployee({ email_confirmed_at: null }, true)).toBe(false);
  });
  it('denies a verified user without authorization', () => {
    expect(verifiedEmployee({ email_confirmed_at: '2026-11-20T00:00:00Z' }, false)).toBe(false);
  });
  it('allows only verified authorized employees', () => {
    expect(verifiedEmployee({ email_confirmed_at: '2026-11-20T00:00:00Z' }, true)).toBe(true);
  });
  it('recognizes expired verification links in both URL formats', () => {
    expect(emailLinkError('#error=access_denied&error_code=otp_expired', '')).toContain('expired');
    expect(emailLinkError('', '?error=access_denied')).toContain('expired');
    expect(emailLinkError('#type=signup', '')).toBe('');
  });
});