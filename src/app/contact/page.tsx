import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SITE } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';
import { ContactForm } from '@/components/contact/ContactForm';

export const metadata: Metadata = { title: 'Contact Us', description: 'Talk to the VELMAX concierge team.' };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="We are here" title="Contact VELMAX" description="Questions about a product, an order or anything else? Our concierge team is ready to help." />
      <div className="container-velmax grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-8">
          {[
            { icon: Mail, title: 'Email', value: SITE.email, note: 'We reply within one business day.' },
            { icon: Phone, title: 'Phone', value: SITE.phone, note: 'Monday to Saturday, 10am–7pm IST.' },
            { icon: MapPin, title: 'Studio', value: SITE.address, note: 'Visits by appointment.' },
            { icon: Clock, title: 'Support hours', value: 'Monday – Saturday', note: '10:00–19:00 IST · Closed Sunday.' },
          ].map((item) => (
            <div key={item.title} className="border-b border-ink-line pb-6">
              <item.icon className="h-5 w-5 text-gold" strokeWidth={1.4} />
              <p className="eyebrow mt-4">{item.title}</p>
              <p className="mt-2 text-sm text-white">{item.value}</p>
              <p className="mt-1 text-xs leading-6 text-muted">{item.note}</p>
            </div>
          ))}
        </div>
        <ContactForm />
      </div>
    </>
  );
}
