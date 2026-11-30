import { describe, expect, it } from 'vitest';
import { contactSchema } from './contact';

describe('contact form validation', () => {
  it('accepts a normal message and tidies the email', () => {
    const r = contactSchema.parse({ name: ' Asha ', email: ' Asha@Example.com ', topic: 'feedback', message: 'Lovely recipes, thank you!' });
    expect(r).toEqual({ name: 'Asha', email: 'asha@example.com', topic: 'feedback', message: 'Lovely recipes, thank you!' });
  });
  it('rejects missing or invalid fields with friendly messages', () => {
    const r = contactSchema.safeParse({ name: '', email: 'nope', topic: 'general', message: 'hi' });
    expect(r.success).toBe(false);
    const messages = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(messages).toEqual(expect.arrayContaining(['Please tell us your name.', 'Please enter a valid email address.', 'Please write a little more (at least 10 characters).']));
    expect(contactSchema.safeParse({ name: 'A', email: 'a@b.co', topic: 'spam', message: 'x'.repeat(20) }).success).toBe(false);
    expect(contactSchema.safeParse({ name: 'A', email: 'a@b.co', topic: 'general', message: 'x'.repeat(2001) }).success).toBe(false);
  });
});
