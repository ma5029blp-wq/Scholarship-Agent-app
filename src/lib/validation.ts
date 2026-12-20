import { z } from 'zod';

export const testDriveSchema = z.object({
  carId: z.string().trim().min(1, 'Please select a vehicle.'),
  carLabel: z.string().trim().min(1).max(160).optional(),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a valid date.'),
  preferredTime: z.string().trim().min(1, 'Please pick a preferred time slot.'),
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number.')
    .max(25)
    .regex(/^[+()\d\s-]+$/, 'Phone number contains invalid characters.'),
  email: z.string().trim().email('Enter a valid email address.').max(120),
  notes: z.string().trim().max(600).optional(),
});

export type TestDriveInput = z.infer<typeof testDriveSchema>;

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(120),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .refine((val) => !val || /^[+()\d\s-]{7,25}$/.test(val), 'Enter a valid phone number.'),
  subject: z.string().trim().min(2, 'Enter a subject.').max(120),
  message: z.string().trim().min(10, 'Please share at least 10 characters.').max(1500),
  source: z.enum(['contact', 'finance', 'car_inquiry', 'assistant']).default('contact'),
  carId: z.string().trim().max(60).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      }),
    )
    .max(12)
    .optional(),
});
