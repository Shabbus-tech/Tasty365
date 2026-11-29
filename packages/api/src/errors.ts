/** Turning Supabase errors into short, specific, non-technical messages. */

export interface SupabaseLikeError {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
}

const lower = (e: SupabaseLikeError | string | undefined) => (typeof e === 'string' ? e : (e?.message ?? '')).toLowerCase();
const codeOf = (e: SupabaseLikeError | string | undefined) => (typeof e === 'string' ? undefined : e?.code);
const statusOf = (e: SupabaseLikeError | string | undefined) => (typeof e === 'string' ? undefined : e?.status);

/** Seconds to wait when Supabase says "you can only request this after N seconds". */
export function retryAfterSeconds(e: SupabaseLikeError | string | undefined): number | undefined {
  const m = lower(e).match(/after (\d+) seconds?/);
  return m ? Number(m[1]) : undefined;
}

export function isNetworkError(e: SupabaseLikeError | string | undefined): boolean {
  const m = lower(e);
  return (
    (typeof e !== 'string' && (e?.name === 'AuthRetryableFetchError' || statusOf(e) === 0)) ||
    m.includes('failed to fetch') ||
    m.includes('fetch failed') ||
    m.includes('network') ||
    m.includes('load failed')
  );
}

/**
 * Messages for sign-in errors. Never reveals whether an email address has an
 * account (new addresses simply create one).
 */
export function friendlyAuthError(e: SupabaseLikeError | string | undefined): string {
  const m = lower(e);
  const code = codeOf(e);
  const status = statusOf(e);
  const wait = retryAfterSeconds(e);

  if (isNetworkError(e)) return 'Could not reach the server. Check your internet connection and try again.';
  if (wait !== undefined)
    return `We just sent a sign-in email to this address. Check your inbox (and spam), or request another in ${wait} seconds.`;
  if (code === 'over_email_send_rate_limit' || m.includes('email rate limit'))
    return 'Too many sign-in emails have been sent in the last hour. Please try again a little later.';
  if (code === 'over_request_rate_limit' || status === 429 || m.includes('rate limit'))
    return 'Too many attempts from this device. Please wait a few minutes and try again.';
  if (code === 'email_address_not_authorized' || m.includes('not authorized'))
    return 'We can’t send sign-in emails to this address yet. While Tasty365 is in testing, only approved addresses can sign in.';
  if (code === 'email_address_invalid' || m.includes('invalid format') || m.includes('unable to validate email') || (m.includes('email address') && m.includes('invalid')))
    return 'That email address doesn’t look right. Please check it and try again.';
  if (code === 'signup_disabled' || m.includes('signups not allowed'))
    return 'New accounts can’t be created right now. If you already have an account, check the email address.';
  if (m.includes('provider is not enabled') || m.includes('unsupported provider'))
    return 'That sign-in option isn’t switched on yet. Please continue with email.';
  if (code === 'otp_disabled' || code === 'email_provider_disabled' || m.includes('provider is disabled'))
    return 'Email sign-in is switched off at the moment. Please try again later.';
  if (code === 'otp_expired' || m.includes('token has expired') || m.includes('otp has expired') || m.includes('invalid otp') || m.includes('token is invalid'))
    return 'That code is incorrect or has expired. Check the latest email, or request a new one.';
  if (code === 'session_expired' || code === 'refresh_token_not_found' || m.includes('refresh token'))
    return 'Your session has expired. Please sign in again.';
  if (status !== undefined && status >= 500)
    return 'The sign-in service is having a problem right now. Please try again in a few minutes.';
  return 'Something went wrong. Please try again.';
}

/** Messages for database requests: session expiry and connection problems get their own text. */
export function friendlyDataError(e: SupabaseLikeError | undefined, fallback: string): string {
  const m = lower(e);
  if (isNetworkError(e)) return 'Could not reach the server. Check your internet connection and try again.';
  if (codeOf(e) === 'PGRST301' || codeOf(e) === 'PGRST303' || statusOf(e) === 401 || m.includes('jwt'))
    return 'Your session has expired. Please sign in again.';
  if (codeOf(e) === '42501' || m.includes('permission denied') || m.includes('row-level security'))
    return 'Please sign in again to continue.';
  return fallback;
}
