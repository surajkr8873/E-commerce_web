import type { Metadata } from 'next';
import { Link2, PackageCheck, RotateCcw, ShieldCheck } from 'lucide-react';
import { SITE } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';

export const metadata: Metadata = { title: 'Returns & Refunds', description: 'VELMAX returns, replacement and refund policy.' };

const steps = [
  { icon: Link2, title: '1. Raise a request', body: 'Open the order in My Orders and submit a return request with a reason within 7 days of delivery.' },
  { icon: ShieldCheck, title: '2. We review', body: 'Our concierge team checks eligibility and contacts you with the next steps within one business day.' },
  { icon: PackageCheck, title: '3. Send it back', body: 'Pack the item securely with original accessories and paperwork. We arrange collection where available.' },
  { icon: RotateCcw, title: '4. Refund or replace', body: 'Once received and inspected, approved refunds are returned to the original payment method.' },
];

export default function ReturnsPage() {
  return (
    <>
      <PageHero eyebrow="Peace of mind" title="Returns & Refunds" description="We want you to be certain. If something is not right, here is exactly how we make it right." />
      <div className="container-velmax py-16">
        <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="prose-velmax">
            <h2 className="!mt-0">Eligibility</h2>
            <ul>
              <li>Return requests must be raised within 7 days of delivery.</li>
              <li>Products must be unused, undamaged and in original packaging with all accessories.</li>
              <li>Sealed software, personalised items and consumables are not eligible once opened.</li>
              <li>Products showing signs of misuse, unauthorized repair or physical damage may be declined.</li>
            </ul>
            <h2>Refunds</h2>
            <p>Approved refunds are processed to the original payment method within 7–10 business days after inspection. Cash on delivery orders are refunded by bank transfer after verification of details. Shipping charges are non-refundable unless the return is due to our error.</p>
            <h2>Replacements</h2>
            <p>For defective or damaged products, we may offer a replacement instead of a refund, subject to stock availability. You can state your preference in the return request.</p>
            <h2>Need help?</h2>
            <p>Email {SITE.email} with your order number and a brief description if you need assistance with a return.</p>
          </div>
          <aside className="h-fit border border-gold/20 bg-ink-card p-7">
            <p className="eyebrow">The process</p>
            <div className="mt-6 space-y-6">
              {steps.map((step) => (
                <div key={step.title} className="flex gap-4">
                  <step.icon className="mt-1 h-4 w-4 shrink-0 text-gold" />
                  <div><p className="text-sm text-white">{step.title}</p><p className="mt-1 text-xs leading-6 text-muted">{step.body}</p></div>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </>
  );
}
