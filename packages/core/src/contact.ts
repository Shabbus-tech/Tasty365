import { z } from 'zod';

/** Contact form topics. The database accepts exactly these (sync-tested). */
export const CONTACT_TOPICS = ['general', 'feedback', 'recipe_idea', 'problem', 'privacy', 'partnership'] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_TOPIC_LABELS: Record<ContactTopic, string> = {
  general: 'General question',
  feedback: 'Feedback or suggestion',
  recipe_idea: 'Recipe idea',
  problem: 'Something isn’t working',
  privacy: 'Privacy or my data',
  partnership: 'Partnership or press',
};

/** Shared by the contact form and the API; limits match the database CHECK constraints. */
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Please tell us your name.').max(80, 'Please keep your name under 80 characters.'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
  topic: z.enum(CONTACT_TOPICS),
  message: z
    .string()
    .trim()
    .min(10, 'Please write a little more (at least 10 characters).')
    .max(2000, 'Please keep your message under 2,000 characters.'),
});

export type ContactInput = z.input<typeof contactSchema>;
