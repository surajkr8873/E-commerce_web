import { z } from 'zod';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[0-9]/, 'Include a number');

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(80),
    email: z.string().trim().toLowerCase().email('Enter a valid email'),
    phone: z.string().trim().regex(/^[0-9+\-\s]{8,16}$/, 'Enter a valid phone number'),
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean().optional().default(false),
  redirect: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,16}$/).optional().or(z.literal('')),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9]{10,15}$/, 'Enter a valid phone number'),
  line1: z.string().trim().min(4).max(160),
  line2: z.string().trim().max(160).optional().or(z.literal('')),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().regex(/^[0-9]{4,10}$/, 'Enter a valid PIN code'),
  country: z.string().trim().min(2).max(80).default('India'),
});

export const checkoutSchema = addressSchema.extend({
  paymentMethod: z.enum(['RAZORPAY', 'STRIPE', 'COD']),
  couponCode: z.string().trim().max(40).optional().or(z.literal('')),
});

export const cartUpdateSchema = z.object({
  quantity: z.number().int().min(1).max(20),
  variantId: z.string().optional().nullable(),
});

export const couponApplySchema = z.object({ code: z.string().trim().min(2).max(40) });

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional().or(z.literal('')),
  body: z.string().trim().min(10, 'Tell us a little more').max(2000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(4000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(180),
  description: z.string().trim().min(20).max(10000),
  shortDesc: z.string().trim().max(300).optional().or(z.literal('')),
  sku: z.string().trim().min(2).max(60),
  price: z.number().positive(),
  discountPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  tags: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z.array(z.object({ url: z.string().url(), alt: z.string().optional(), sortOrder: z.number().int().default(0) })).min(1, 'Add at least one image'),
  variants: z.array(z.object({ name: z.string(), value: z.string(), priceDelta: z.number().default(0), stock: z.number().int().default(0), sku: z.string().optional() })).default([]),
  specs: z.record(z.string()).default({}),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  image: z.string().url().optional().or(z.literal('')),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  logo: z.string().url().optional().or(z.literal('')),
  isActive: z.boolean().default(true),
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(40).regex(/^[A-Z0-9_-]+$/),
  description: z.string().trim().max(300).optional().or(z.literal('')),
  type: z.enum(['PERCENT', 'FIXED']),
  value: z.number().positive(),
  minOrderAmount: z.number().min(0).default(0),
  maxDiscount: z.number().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(300).optional().or(z.literal('')),
  image: z.string().url(),
  href: z.string().trim().startsWith('/'),
  position: z.string().trim().default('home-hero'),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const orderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED']),
  note: z.string().trim().max(500).optional(),
});

export const cancellationSchema = z.object({
  reason: z.string().trim().min(5, 'Please tell us why').max(500),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
