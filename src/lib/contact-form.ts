import { z } from 'zod';

export const TURNSTILE_SITE_KEY = '0x4AAAAAAGyDxi6A03C8pZpD';
export const TURNSTILE_ACTION = 'contact';

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100, 'Name must be 100 characters or fewer.'),
  email: z.string().trim().email('Please enter a valid email address.').max(255, 'Email must be 255 characters or fewer.'),
  organization: z.string().trim().max(120, 'Organization must be 120 characters or fewer.'),
  interest: z.enum(['property', 'partnership', 'capital', 'general']),
  message: z.string().trim().min(20, 'Please share at least 20 characters so we can understand your inquiry.').max(2000, 'Message must be 2,000 characters or fewer.'),
});

export const contactSubmissionSchema = contactFormSchema.extend({
  turnstileToken: z.string().min(1).max(2048),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const initialContactFormValues: ContactFormValues = {
  name: '',
  email: '',
  organization: '',
  interest: 'property',
  message: '',
};
