import type { Metadata } from 'next';
import { SITE } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';

export const metadata: Metadata = { title: 'Terms & Conditions', description: 'Terms governing use of the VELMAX store.' };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms & Conditions" description="Last updated: 28 November 2026" />
      <article className="container-velmax prose-velmax max-w-4xl py-16">
        <p>Welcome to VELMAX. These terms govern your use of this store and the purchase of products from it. Please read them carefully before placing an order.</p>
        <h2>1. Accounts</h2>
        <p>You must provide accurate information when creating an account and keep your credentials secure. You are responsible for activity under your account. We may restrict accounts used for fraudulent or abusive activity.</p>
        <h2>2. Products and pricing</h2>
        <p>We aim to display products and prices accurately, but descriptions and images are illustrative. Prices are in Indian Rupees and include applicable taxes unless stated otherwise. We may correct pricing errors before dispatching an order.</p>
        <h2>3. Orders</h2>
        <p>An order is confirmed only after successful payment authorisation (or, for cash on delivery, after our confirmation). We may decline or cancel orders due to stock issues, suspected fraud or incomplete information. Stock quantities are validated server-side at the time of order creation.</p>
        <h2>4. Payments</h2>
        <p>All payments are processed through verified third-party gateways. By paying, you confirm that you are authorised to use the chosen payment method. Payment status shown in your account reflects gateway verification, not a simulated result.</p>
        <h2>5. Promotions</h2>
        <p>Coupon codes such as VELMAX10 and WELCOME500 are subject to eligibility, minimum order values, expiry dates and usage limits. One coupon may be applied per order, and discounts are calculated server-side.</p>
        <h2>6. Delivery and title</h2>
        <p>Risk and ownership of products pass to you on delivery. Delivery estimates are guidance, not guarantees, and may change due to factors outside our control.</p>
        <h2>7. Returns</h2>
        <p>Returns and replacements are governed by our Returns page. Products must be unused and in original packaging where applicable.</p>
        <h2>8. Limitation of liability</h2>
        <p>To the fullest extent permitted by law, VELMAX is not liable for indirect or consequential losses arising from use of the store or products purchased through it.</p>
        <h2>9. Changes to terms</h2>
        <p>We may update these terms from time to time. Continued use of the store after changes constitutes acceptance.</p>
        <h2>10. Contact</h2>
        <p>Questions can be sent to {SITE.email}.</p>
      </article>
    </>
  );
}
