import { z } from 'zod';

const password = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(128)
  .regex(/[a-z]/, 'Include a lowercase letter.')
  .regex(/[A-Z]/, 'Include an uppercase letter.')
  .regex(/[0-9]/, 'Include a number.');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(180),
  password,
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(128),
});

export const forgotSchema = z.object({
  email: z.string().trim().email().max(180),
});

export const resetSchema = z.object({
  token: z.string().min(20).max(200),
  password,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(40).optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
  location: z.string().trim().max(100).optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: password,
});

const imagePath = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value.startsWith('/uploads/') || value.startsWith('/images/') || /^https:\/\//.test(value),
    'Images must be uploaded files or secure https URLs.',
  );

export const propertySchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(40).max(10000),
  address: z.string().trim().min(3).max(240),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  category: z.string().trim().min(2).max(80),
  listingType: z.enum(['buy', 'rent']),
  price: z.coerce.number().int().positive().max(2_000_000_000),
  bedrooms: z.coerce.number().int().min(0).max(50),
  bathrooms: z.coerce.number().min(0).max(50),
  areaSqm: z.coerce.number().int().min(1).max(100000),
  yearBuilt: z.coerce.number().int().min(1700).max(2100).optional().nullable(),
  features: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  amenities: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  images: z.array(imagePath).min(1, 'Add at least one photograph.').max(12),
  agentId: z.coerce.number().int().positive().optional().nullable(),
  contactName: z.string().trim().max(120).optional().nullable(),
  contactEmail: z.string().trim().email().max(180).optional().nullable(),
  contactPhone: z.string().trim().max(40).optional().nullable(),
});

export const adminPropertySchema = propertySchema.extend({
  status: z.enum(['pending', 'approved', 'rejected', 'archived']).default('approved'),
  featured: z.coerce.boolean().optional().default(false),
  signature: z.coerce.boolean().optional().default(false),
  rejectionReason: z.string().trim().max(500).optional().nullable(),
});

export const enquirySchema = z.object({
  propertyId: z.coerce.number().int().positive().optional().nullable(),
  agentId: z.coerce.number().int().positive().optional().nullable(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().nullable(),
  message: z.string().trim().min(10).max(3000),
  type: z.enum(['property', 'agent', 'development', 'general']).default('property'),
});

export const viewingSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().nullable(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date.'),
  preferredTime: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a valid time.'),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(1000).optional().default(0),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(180),
});
