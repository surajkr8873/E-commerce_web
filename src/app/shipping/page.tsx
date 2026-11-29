import type { Metadata } from 'next';
import { Box, Clock, Globe2, Truck } from 'lucide-react';
import { SITE } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';

export const metadata: Metadata = { title: 'Shipping Policy', description: 'VELMAX delivery and shipping policy.' };

export default function ShippingPage() {
  return (
    <>
      <PageHero eyebrow="Delivery" title="Shipping Policy" description="Insured, tracked delivery designed to arrive exactly as expected." />
      <div className="container-velmax grid gap-10 py-16 lg:grid-cols-[1fr_320px]">
        <article className="prose-velmax">
          <h2 className="!mt-0">Delivery timelines</h2>
          <p>Orders are typically dispatched within 1–2 business days after confirmation. Most deliveries arrive within 3–7 business days, depending on location. Remote or difficult-to-access regions may take longer.</p>
          <h2>Shipping charges</h2>
          <p>Shipping is complimentary on orders above ₹49,999. For smaller orders, a flat fee of ₹490 applies. The final amount is always shown in your bag and at checkout before payment.</p>
          <h2>Tracking</h2>
          <p>Every order is tracked. Status updates — pending, confirmed, processing, shipped, out for delivery and delivered — appear in your order tracking page, along with an estimated delivery date.</p>
          <h2>Packaging</h2>
          <p>Products are packed in protective, discreet packaging. High-value electronics are shipped with insurance and require a signature on delivery.</p>
          <h2>Delivery issues</h2>
          <p>If your order is delayed, damaged or marked delivered but not received, contact {SITE.email} with your order number. We will investigate with the carrier and arrange a resolution.</p>
          <h2>Cash on delivery</h2>
          <p>Cash on delivery is offered where available and may carry additional verification. Orders paid by cash remain pending until our team confirms collection.</p>
        </article>
        <aside className="h-fit border border-ink-line bg-ink-card p-7">
          <div className="space-y-6">
            {[
              { icon: Truck, title: 'Free over ₹49,999', copy: 'Complimentary insured shipping on higher-value orders.' },
              { icon: Clock, title: '3–7 business days', copy: 'Typical delivery window after confirmation.' },
              { icon: Box, title: 'Signature required', copy: 'High-value shipments are signed for on arrival.' },
              { icon: Globe2, title: 'India-wide', copy: 'Delivery across serviceable PIN codes.' },
            ].map((item) => (
              <div key={item.title} className="flex gap-4"><item.icon className="mt-1 h-4 w-4 shrink-0 text-gold" /><div><p className="text-sm text-white">{item.title}</p><p className="mt-1 text-xs leading-6 text-muted">{item.copy}</p></div></div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
