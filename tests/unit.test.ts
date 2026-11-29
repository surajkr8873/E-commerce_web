import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { hashPassword, hasRole, verifyPassword, tokensEqual } from '@/lib/auth-utils';
import {
  checkoutSchema,
  loginSchema,
  productSchema,
  signupSchema,
} from '@/lib/validation';
import { discountPercent, effectivePrice, formatPrice, safeNextPath, slugify } from '@/lib/utils';

describe('core utilities', () => {
  it('formats Indian prices without fractional noise', () => {
    expect(formatPrice(49999)).toContain('49,999');
    expect(formatPrice(1234.5)).toContain('1,234.5');
  });

  it('creates slugs and rejects unsafe redirects', () => {
    expect(slugify('Sony WH-1000XM5!')).toBe('sony-wh-1000xm5');
    expect(safeNextPath('/account/orders')).toBe('/account/orders');
    expect(safeNextPath('//evil.example')).toBe('/account');
    expect(safeNextPath('https://evil.example')).toBe('/account');
  });

  it('calculates discount pricing correctly', () => {
    expect(discountPercent(1000, 800)).toBe(20);
    expect(effectivePrice(1000, 1200)).toBe(1000);
  });

  it('compares tokens in constant time', () => {
    expect(tokensEqual('abc123', 'abc123')).toBe(true);
    expect(tokensEqual('abc123', 'abc124')).toBe(false);
  });

  it('grants admin access only to the ADMIN role', () => {
    expect(hasRole({ role: 'ADMIN' }, 'ADMIN')).toBe(true);
    expect(hasRole({ role: 'CUSTOMER' }, 'ADMIN')).toBe(false);
    expect(hasRole(null, 'ADMIN')).toBe(false);
  });
});

describe('server validation', () => {
  it('accepts a valid signup and rejects mismatched passwords / missing terms', () => {
    const input = {
      name: 'Test Customer',
      email: 'TEST@EXAMPLE.COM',
      phone: '9876543210',
      password: 'StrongPass1',
      confirmPassword: 'StrongPass1',
      acceptTerms: true,
    };
    const parsed = signupSchema.parse(input);
    expect(parsed.email).toBe('test@example.com');
    expect(signupSchema.safeParse({ ...input, confirmPassword: 'Different1' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...input, acceptTerms: false }).success).toBe(false);
  });

  it('requires a supported payment method at checkout', () => {
    const address = {
      fullName: 'Test Customer', phone: '9876543210', line1: '12 Test Street', city: 'New Delhi',
      state: 'Delhi', postalCode: '110001', country: 'India',
    };
    expect(checkoutSchema.safeParse({ ...address, paymentMethod: 'RAZORPAY' }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...address, paymentMethod: 'BITCOIN' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });

  it('requires at least one image when creating a product', () => {
    const base = {
      name: 'Test Product', description: 'A sufficiently detailed test description.', sku: 'TEST-1',
      price: 100, stock: 5, categoryId: 'c', brandId: 'b',
    };
    expect(productSchema.safeParse({ ...base, images: [] }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, images: [{ url: 'https://example.com/a.jpg' }] }).success).toBe(true);
  });
});

describe('password hashing', () => {
  it('hashes and verifies passwords without storing plaintext', async () => {
    const hash = await hashPassword('StrongPass1');
    expect(hash).not.toContain('StrongPass1');
    expect(await verifyPassword('StrongPass1', hash)).toBe(true);
    expect(await verifyPassword('wrong-password', hash)).toBe(false);
  });
});

describe('payment signature verification', () => {
  it('accepts genuine Razorpay-style HMAC signatures and rejects tampering', async () => {
    process.env.RAZORPAY_KEY_SECRET = 'test-secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test-webhook-secret';
    const { verifyRazorpaySignature, verifyRazorpayWebhook } = await import('@/lib/services/payments');
    const expected = createHmac('sha256', 'test-secret').update('order_1|pay_1').digest('hex');
    expect(verifyRazorpaySignature('order_1', 'pay_1', expected)).toBe(true);
    expect(verifyRazorpaySignature('order_1', 'pay_2', expected)).toBe(false);
    const body = '{"event":"payment.captured"}';
    const webhook = createHmac('sha256', 'test-webhook-secret').update(body).digest('hex');
    expect(verifyRazorpayWebhook(body, webhook)).toBe(true);
    expect(verifyRazorpayWebhook(body, webhook.slice(0, -1))).toBe(false);
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
  });
});
