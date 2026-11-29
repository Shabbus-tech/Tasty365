import { describe, expect, it } from 'vitest';
import { friendlyAuthError, friendlyDataError, retryAfterSeconds } from './errors';

describe('friendlyAuthError', () => {
  const cases: [string, Parameters<typeof friendlyAuthError>[0], RegExp][] = [
    ['per-address cooldown', { message: 'For security purposes, you can only request this after 59 seconds.', code: 'over_email_send_rate_limit', status: 429 }, /just sent a sign-in email.*59 seconds/],
    ['hourly email limit', { message: 'Email rate limit exceeded', code: 'over_email_send_rate_limit', status: 429 }, /Too many sign-in emails .* last hour/],
    ['request rate limit', { message: 'Request rate limit reached', code: 'over_request_rate_limit', status: 429 }, /Too many attempts from this device/],
    ['address not allowed (test SMTP)', { message: 'Email address not authorized', code: 'email_address_not_authorized', status: 400 }, /only approved addresses/],
    ['invalid email', { message: 'Unable to validate email address: invalid format', code: 'validation_failed', status: 400 }, /doesn’t look right/],
    ['rejected email', { message: 'Email address "x@test" is invalid', code: 'email_address_invalid', status: 400 }, /doesn’t look right/],
    ['sign-ups off', { message: 'Signups not allowed for otp', code: 'signup_disabled', status: 422 }, /New accounts can’t be created/],
    ['email sign-in off', { message: 'Email logins are disabled', code: 'email_provider_disabled', status: 422 }, /switched off/],
    ['wrong or expired code', { message: 'Token has expired or is invalid', code: 'otp_expired', status: 403 }, /incorrect or has expired/],
    ['network', { message: 'Failed to fetch', name: 'AuthRetryableFetchError', status: 0 }, /internet connection/],
    ['server error', { message: 'Error sending magic link email', status: 500 }, /having a problem/],
    ['unknown', { message: 'Database error: relation xyz' }, /^Something went wrong/],
  ];
  it.each(cases)('%s', (_name, err, expected) => {
    expect(friendlyAuthError(err)).toMatch(expected);
  });
  it('never mentions whether an account exists', () => {
    for (const [, err] of cases) expect(friendlyAuthError(err)).not.toMatch(/already (exists|registered)|no account/i);
  });
  it('reads the wait time', () => {
    expect(retryAfterSeconds({ message: 'you can only request this after 7 seconds.' })).toBe(7);
    expect(retryAfterSeconds({ message: 'Email rate limit exceeded' })).toBeUndefined();
  });
});

describe('friendlyDataError', () => {
  it('explains expired sessions and connection problems, otherwise uses the fallback', () => {
    expect(friendlyDataError({ code: 'PGRST301', message: 'JWT expired' }, 'x')).toMatch(/session has expired/);
    expect(friendlyDataError({ message: 'TypeError: Failed to fetch' }, 'x')).toMatch(/internet connection/);
    expect(friendlyDataError({ code: '42501', message: 'permission denied for table profiles' }, 'x')).toMatch(/sign in again/);
    expect(friendlyDataError({ code: '23505', message: 'duplicate key' }, 'Could not save.')).toBe('Could not save.');
  });
});
