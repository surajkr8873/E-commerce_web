'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const faqs = [
  { q: 'Are all products genuine?', a: 'Yes. Every item is sourced through authorised channels and verified before dispatch. We do not sell replicas or grey-market products.' },
  { q: 'How long does delivery take?', a: 'Most orders arrive within 3–7 business days. You can follow live progress from My Orders once your order has been confirmed.' },
  { q: 'What is your return policy?', a: 'Eligible products can be returned within 7 days of delivery, provided they are unused and in original packaging. See our Returns page for full details.' },
  { q: 'Do you offer cash on delivery?', a: 'Cash on delivery is available where enabled for your region. If it is not shown at checkout, it is not currently available for this deployment.' },
  { q: 'How are payments secured?', a: 'Payments are processed by verified gateways (Razorpay/Stripe) with server-side signature verification. VELMAX never stores your card details.' },
  { q: 'Can I cancel an order?', a: 'Yes, while the order is pending, confirmed or processing. Open the order from My Orders and submit a cancellation request with a reason.' },
  { q: 'How do coupons work?', a: 'Enter a valid code in your bag. Discounts are computed server-side against current prices and eligibility. Only one coupon applies per order.' },
  { q: 'How do I track my order?', a: 'Sign in, open My Orders and select the order. The tracking page shows every status update and your estimated delivery date.' },
];

export function FaqList() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-ink-line">
      {faqs.map((faq, index) => (
        <div key={faq.q} className="border-b border-ink-line">
          <button onClick={() => setOpen(open === index ? null : index)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
            <span className="text-base text-white sm:text-lg">{faq.q}</span>
            <Plus className={cn('h-4 w-4 shrink-0 text-gold transition-transform', open === index && 'rotate-45')} />
          </button>
          {open === index && <p className="max-w-3xl pb-7 text-sm leading-8 text-muted">{faq.a}</p>}
        </div>
      ))}
    </div>
  );
}
