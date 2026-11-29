import type { Metadata } from 'next';
import { SITE } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';

export const metadata: Metadata = { title: 'Privacy Policy', description: 'How VELMAX handles your personal information.' };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" description="Last updated: 28 November 2026" />
      <article className="container-velmax prose-velmax max-w-4xl py-16">
        <p>VELMAX respects your privacy. This policy explains what information we collect, why we collect it, and the controls available to you. By using our store, you agree to the practices described here.</p>
        <h2>1. Information we collect</h2>
        <p>We collect information you provide directly — such as your name, email address, phone number, delivery addresses and order history. We also collect technical information automatically, including IP address, browser type and pages visited, to keep the store secure and improve your experience.</p>
        <h2>2. How we use information</h2>
        <ul>
          <li>To create and manage your account, authenticate sessions and prevent fraud.</li>
          <li>To process orders, arrange delivery, handle returns and provide support.</li>
          <li>To send transactional emails such as order confirmations and password reset links.</li>
          <li>To understand catalogue performance and improve the store, using aggregated data wherever possible.</li>
        </ul>
        <h2>3. Payments</h2>
        <p>Payment card details are handled exclusively by our payment providers (Razorpay and Stripe). VELMAX does not store complete card numbers or security codes. We retain only the provider identifiers, payment status and amounts needed for reconciliation.</p>
        <h2>4. Cookies</h2>
        <p>We use a session cookie to keep you signed in and a cart cookie to remember your bag. These are essential to the store's functionality. We do not use third-party advertising trackers.</p>
        <h2>5. Sharing</h2>
        <p>We share only what is necessary with delivery partners, payment processors and email providers to fulfil your order. We do not sell personal information.</p>
        <h2>6. Retention and security</h2>
        <p>We keep account and order records for as long as needed to provide service and meet legal obligations. Passwords are hashed with bcrypt; sessions are stored as hashed tokens; administrative actions are logged.</p>
        <h2>7. Your choices</h2>
        <p>You can update your profile and addresses from your account, request a password reset, or ask us to remove your data by contacting {SITE.email}. Some records must be retained for legal and accounting reasons.</p>
        <h2>8. Changes</h2>
        <p>We may update this policy as the store evolves. Material changes will be reflected on this page with a new date.</p>
        <h2>9. Contact</h2>
        <p>Questions about privacy can be sent to {SITE.email}.</p>
      </article>
    </>
  );
}
