import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid registered email address'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || /^[+\d\s\-()]{7,18}$/.test(v), {
        message: 'Enter a valid phone number',
      }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const evidenceSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(120),
  category: z.enum([
    'Payment Fraud',
    'Phishing',
    'Impersonation',
    'Investment Scam',
    'E-Commerce Fraud',
    'Identity Theft',
    'Job & Loan Scam',
    'Other',
  ]),
  evidenceType: z.string().trim().min(2, 'Please select an evidence type').max(60),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  incidentDate: z.string().trim().min(10, 'Enter incident date (YYYY-MM-DD)'),
  incidentTime: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter time in 24-hour HH:MM format (e.g., 14:30)'),
  amountLost: z.number().min(0, 'Amount cannot be negative').max(999999999),
  currency: z.string().trim().min(3).max(5),
  platform: z.string().trim().max(80),
  suspectName: z.string().trim().max(100),
  suspectPhone: z.string().trim().max(30),
  suspectEmail: z
    .string()
    .trim()
    .refine((v) => v === '' || z.string().email().safeParse(v).success, {
      message: 'Enter a valid suspect email or leave blank',
    }),
  suspectUpiOrAccount: z.string().trim().max(100),
  suspectUrl: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\/.+|^www\..+|^[a-z0-9.-]+\.[a-z]{2,}/i.test(v), {
      message: 'Enter a valid URL/domain or leave blank',
    }),
  transactionRef: z.string().trim().max(80),
  description: z
    .string()
    .trim()
    .min(15, 'Describe what happened in at least 15 characters')
    .max(3000),
  tags: z.array(z.string()),
  notes: z.string().trim().max(1500),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[+\d\s\-()]{7,18}$/.test(v), {
      message: 'Enter a valid phone number',
    }),
  city: z.string().trim().max(60),
  country: z.string().trim().min(2).max(60),
});
