import type { SupabaseClient } from '@supabase/supabase-js';
import { contactSchema, type ContactInput } from '@tasty365/core';
import type { Result } from './auth';
import { friendlyDataError } from './errors';

/** Sends a contact-form message (insert-only table; the team reads it in the dashboard). */
export async function sendContactMessage(client: SupabaseClient, input: ContactInput): Promise<Result> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  const { error } = await client.from('contact_messages').insert(parsed.data);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not send your message. Please try again in a moment.') } : { ok: true };
}
