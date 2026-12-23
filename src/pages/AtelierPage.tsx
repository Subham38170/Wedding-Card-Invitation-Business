import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { buildMailtoUrl, buildSupportWhatsAppUrl } from '../utils/whatsapp';

const FAQS = [
  {
    q: 'How does ordering work without a checkout or account?',
    a: 'Choose any suite, customize options in the 3D studio, and generate a PDF quotation right in your browser. When ready, tap “Send Order via WhatsApp” or email us—our concierge confirms paper availability, sends digital proofs for approval, and arranges invoicing directly with you.',
  },
  {
    q: 'Are physical paper and foil sample kits available?',
    a: 'Yes. Message our studio on WhatsApp or email us with your delivery city and favorite suite names to request a curated sample packet.',
  },
  {
    q: 'What is the minimum order quantity and turnaround time?',
    a: `Standard bespoke orders begin at ${BUSINESS_CONFIG.minQuantity} suites with automatic volume savings starting at 75 suites (up to 18% off at 250+). Standard production takes approximately ${BUSINESS_CONFIG.standardMinLeadDays}–24 business days after digital proof approval, with a ${BUSINESS_CONFIG.rushLeadDays}-day priority option.`,
  },
  {
    q: 'Can I request custom colors, languages, or venue sketches?',
    a: 'Certainly. Include any custom wording, bilingual layout requests, or color references in the notes box on the quotation page before sending via WhatsApp or email.',
  },
];

export function AtelierPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
      <div className="max-w-2xl border-b border-[#E4E0D8] pb-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6F38]">
          Craft &amp; Client Support
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.2rem,3.6vw,3.2rem)] leading-tight font-medium text-[#2B1E17]">
          The VOWELLE Atelier
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[#57524C]">
          We press wedding stationery slowly on mould-made cotton stocks using engraved brass dies and hand-poured sealing wax—combining old-world tactility with modern digital previewing.
        </p>
      </div>

      {/* Craft Pillars */}
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {[
          {
            num: '01.',
            title: 'Archival Cotton Stocks',
            body: 'From smooth 350gsm matte sheets to double-thick 600gsm cushion boards and deckled handmade cotton, every paper holds a rich tactile grain.',
          },
          {
            num: '02.',
            title: 'Brass Foil & Letterpress',
            body: 'Custom metal plates press your names deeply into the fibers or stamp lustrous antique gold, rose gold, and brushed silver metallic leaf.',
          },
          {
            num: '03.',
            title: 'Finished by Hand',
            body: 'Silk ribbons are hand-torn, translucent vellum jackets are scored cleanly, and every wax seal is pressed individually from your monogram stamp.',
          },
        ].map((item) => (
          <div key={item.num} className="border-t border-[#D8D2C7] pt-5">
            <p className="font-mono text-xs text-[#8F6F38] tabular-nums">{item.num}</p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#2B1E17]">{item.title}</h2>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#57524C]">{item.body}</p>
          </div>
        ))}
      </div>

      {/* Foil Specimen Strip */}
      <section className="mt-16 rounded-[6px] border border-[#E4E0D8] bg-white p-8">
        <h2 className="font-serif text-3xl font-medium text-[#2B1E17]">Signature Foil &amp; Ink Finishes</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {BUSINESS_CONFIG.foilFinishes.map((foil) => (
            <div key={foil.id} className="space-y-2">
              <div
                style={{ backgroundColor: foil.swatch }}
                className="h-14 w-full rounded-[4px] border border-black/10"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#2B1E17]">{foil.label}</p>
              <p className="text-xs text-[#756E66]">{foil.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ & Support Split */}
      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-serif text-3xl font-medium text-[#2B1E17]">Frequently Asked Questions</h2>
          <div className="mt-6 divide-y divide-[#E4E0D8] border-y border-[#E4E0D8]">
            {FAQS.map((faq, idx) => {
              const open = openIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[#2B1E17] hover:text-[#8F6F38]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#756E66] transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="pb-5 text-[14px] leading-relaxed text-[#57524C]">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Direct Support Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[6px] border border-[#E4E0D8] bg-[#F1EFEA]/70 p-7">
            <h2 className="font-serif text-3xl font-medium text-[#2B1E17]">Direct Atelier Support</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57524C]">
              Reach our studio directly for swatch requests, bespoke quotes, or proofing questions.
            </p>

            <div className="mt-6 space-y-4 text-[13.5px] text-[#57524C]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6F38]" />
                <span>{BUSINESS_CONFIG.studioAddress}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6F38]" />
                <span>{BUSINESS_CONFIG.businessHours}</span>
              </div>
            </div>

            <div className="mt-7 space-y-2.5">
              <a
                href={buildSupportWhatsAppUrl('client support & swatch inquiry')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-3 text-sm font-medium text-[#F8F7F4] transition-colors hover:bg-[#332E2A]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp ({BUSINESS_CONFIG.displayPhone})</span>
              </a>
              <a
                href={buildMailtoUrl(`${BUSINESS_CONFIG.brandName} — Client Support`)}
                className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#2B1E17] bg-white px-5 py-2.5 text-sm font-medium text-[#2B1E17] transition-colors hover:bg-[#F8F7F4]"
              >
                <Mail className="h-4 w-4" />
                <span>{BUSINESS_CONFIG.supportEmail}</span>
              </a>
            </div>

            <p className="mt-5 text-xs text-[#756E66]">
              Ready to build an instant estimate?{' '}
              <Link to="/order" className="font-medium text-[#2B1E17] underline decoration-[#8F6F38] underline-offset-4">
                Open Quote Calculator
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
