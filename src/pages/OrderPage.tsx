import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, FileDown, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useQuote } from '../context/QuoteContext';
import { CATALOGUE, getSuiteById } from '../utils/catalogue';
import { calculatePrice, formatCurrency, getOptionLabel } from '../utils/pricing';
import { downloadQuotationPdf } from '../utils/pdf';
import {
  buildMailtoUrl,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  hasValidationErrors,
  validateOrderForm,
  type CustomerValidationErrors,
} from '../utils/whatsapp';
import { CardFaceContent } from '../components/StationeryCardArtwork';

export function OrderPage() {
  const {
    quoteId,
    selectedSuite,
    customization,
    customer,
    selectSuite,
    updateCustomization,
    updateCustomer,
    resetDraft,
  } = useQuote();

  const [errors, setErrors] = useState<CustomerValidationErrors>({});
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const price = useMemo(
    () => calculatePrice(selectedSuite, customization),
    [selectedSuite, customization]
  );

  const whatsappMessage = useMemo(
    () =>
      buildWhatsAppMessage({
        quoteId,
        suite: selectedSuite,
        customization,
        customer,
        price,
      }),
    [quoteId, selectedSuite, customization, customer, price]
  );

  const whatsappUrl = useMemo(() => buildWhatsAppUrl(whatsappMessage), [whatsappMessage]);
  const mailtoUrl = useMemo(
    () => buildMailtoUrl(`Quotation ${quoteId} — ${selectedSuite.name}`, whatsappMessage),
    [quoteId, selectedSuite.name, whatsappMessage]
  );

  const validateBeforeAction = (): boolean => {
    const nextErrors = validateOrderForm(customer, customization);
    setErrors(nextErrors);
    return !hasValidationErrors(nextErrors);
  };

  const handleDownloadPdf = () => {
    if (!validateBeforeAction()) {
      setStatusNote('Please complete the highlighted required fields before exporting your quotation.');
      return;
    }
    const filename = downloadQuotationPdf({
      quoteId,
      suite: selectedSuite,
      customization,
      customer,
      price,
    });
    setStatusNote(`Quotation PDF exported as ${filename}. Attach or share it in WhatsApp if desired.`);
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validateBeforeAction()) {
      e.preventDefault();
      setStatusNote('Please complete the highlighted required fields so your WhatsApp message includes full order details.');
    } else {
      setStatusNote('WhatsApp message ready — review and press Send in WhatsApp to reach our concierge.');
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatusNote('Unable to copy automatically. Select the message preview text to copy.');
    }
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
      {/* Page Title */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E0D8] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6F38]">
            Instant Quotation &amp; Concierge Inquiry
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.1rem,3.4vw,3.1rem)] leading-tight font-medium text-[#2B1E17]">
            Finalize your quote
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-[#57524C]">
            Generate a downloadable PDF quotation directly in your browser and send your complete inquiry via WhatsApp or email. Your unfinished draft stays saved temporarily in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDraft();
            setErrors({});
            setStatusNote('Draft cleared and reset to default suite.');
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-[4px] border border-[#D8D2C7] bg-white px-3.5 py-2 text-xs font-medium text-[#57524C] whitespace-nowrap transition-colors hover:border-[#2B1E17] hover:text-[#2B1E17] sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear Draft</span>
        </button>
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Form Inputs */}
        <div className="space-y-8 lg:col-span-7">
          {/* Suite Quick Selector */}
          <section className="rounded-[6px] border border-[#E4E0D8] bg-white p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="deckle-edge h-28 w-20 shrink-0 overflow-hidden rounded-[3px]">
                <CardFaceContent
                  suite={selectedSuite}
                  foilFinish={customization.foilFinish}
                  waxSeal={customization.waxSeal}
                  showRibbon={customization.silkRibbon}
                  showVellum={customization.paperStock === 'vellum-layered'}
                  mini
                />
              </div>
              <div className="flex-1 space-y-2">
                <label htmlFor="suite-select" className="block text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                  Selected Invitation Suite
                </label>
                <select
                  id="suite-select"
                  value={selectedSuite.id}
                  onChange={(e) => {
                    const next = getSuiteById(e.target.value);
                    if (next) selectSuite(next, true);
                  }}
                  className="h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                >
                  {CATALOGUE.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.collectionCode}) — {formatCurrency(s.baseUnitPrice)}/set base
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#756E66]">
                  <span>{price.quantity} suites</span>
                  <span aria-hidden="true">·</span>
                  <span>{getOptionLabel('paper', customization.paperStock)}</span>
                  <span aria-hidden="true">·</span>
                  <Link
                    to={`/design/${selectedSuite.slug}`}
                    className="font-medium text-[#2B1E17] underline decoration-[#8F6F38] underline-offset-4 hover:text-[#8F6F38]"
                  >
                    Customize in 3D
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Wedding Details */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#2B1E17]">1. Wedding Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#57524C]">Couple Names *</span>
                <input
                  type="text"
                  value={customization.coupleNames}
                  onChange={(e) => {
                    updateCustomization({ coupleNames: e.target.value });
                    if (errors.coupleNames) setErrors((prev) => ({ ...prev, coupleNames: undefined }));
                  }}
                  placeholder="e.g. Celine & Alexander"
                  aria-invalid={Boolean(errors.coupleNames)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.coupleNames ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.coupleNames && (
                  <p className="mt-1 text-xs text-[#9F2D2D]">{errors.coupleNames}</p>
                )}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Wedding Date *</span>
                <input
                  type="text"
                  value={customization.weddingDate}
                  onChange={(e) => {
                    updateCustomization({ weddingDate: e.target.value });
                    if (errors.weddingDate) setErrors((prev) => ({ ...prev, weddingDate: undefined }));
                  }}
                  placeholder="e.g. Saturday, 14 September 2027"
                  aria-invalid={Boolean(errors.weddingDate)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.weddingDate ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.weddingDate && (
                  <p className="mt-1 text-xs text-[#9F2D2D]">{errors.weddingDate}</p>
                )}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Quantity (Suites)</span>
                <input
                  type="number"
                  min={selectedSuite.minQuantity}
                  max={BUSINESS_CONFIG.maxQuantity}
                  value={customization.quantity}
                  onChange={(e) =>
                    updateCustomization({
                      quantity: Math.max(selectedSuite.minQuantity, Number(e.target.value) || selectedSuite.minQuantity),
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 font-mono text-sm text-[#2B1E17] tabular-nums focus:border-[#8F6F38] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Venue Name</span>
                <input
                  type="text"
                  value={customization.venueName}
                  onChange={(e) => updateCustomization({ venueName: e.target.value })}
                  placeholder="e.g. The Estate at Willow Creek"
                  className="mt-1.5 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Venue City / Region</span>
                <input
                  type="text"
                  value={customization.venueLocation}
                  onChange={(e) => updateCustomization({ venueLocation: e.target.value })}
                  placeholder="e.g. Santa Barbara, California"
                  className="mt-1.5 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* Customer Contact & Shipping */}
          <section className="space-y-4 border-t border-[#E4E0D8] pt-7">
            <h2 className="font-serif text-2xl font-medium text-[#2B1E17]">2. Your Contact Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Full Name *</span>
                <input
                  type="text"
                  value={customer.fullName}
                  onChange={(e) => {
                    updateCustomer({ fullName: e.target.value });
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder="Clara Bennett"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.fullName ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.fullName}</p>}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Phone / WhatsApp *</span>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => {
                    updateCustomer({ phone: e.target.value });
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+1 555 234 5678"
                  aria-invalid={Boolean(errors.phone)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.phone ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.phone && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.phone}</p>}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Email Address *</span>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) => {
                    updateCustomer({ email: e.target.value });
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="clara@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.email ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.email && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.email}</p>}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57524C]">Delivery City *</span>
                <input
                  type="text"
                  value={customer.city}
                  onChange={(e) => {
                    updateCustomer({ city: e.target.value });
                    if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                  }}
                  placeholder="Boston, MA"
                  aria-invalid={Boolean(errors.city)}
                  className={`mt-1.5 h-10 w-full rounded-[4px] border bg-white px-3 text-sm text-[#2B1E17] focus:outline-none ${
                    errors.city ? 'border-[#9F2D2D]' : 'border-[#D8D2C7] focus:border-[#8F6F38]'
                  }`}
                />
                {errors.city && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.city}</p>}
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#57524C]">Shipping Address (Optional)</span>
                <input
                  type="text"
                  value={customer.deliveryAddress}
                  onChange={(e) => updateCustomer({ deliveryAddress: e.target.value })}
                  placeholder="Street address & postal code"
                  className="mt-1.5 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#57524C]">Customization Notes (Optional)</span>
                <textarea
                  rows={3}
                  value={customer.notes}
                  onChange={(e) => updateCustomer({ notes: e.target.value })}
                  placeholder="Extra insert cards, bilingual wording, preferred ribbon shade, or timeline notes..."
                  className="mt-1.5 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 py-2.5 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* WhatsApp Message Preview */}
          <section className="space-y-3 border-t border-[#E4E0D8] pt-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-medium text-[#2B1E17]">
                3. Review WhatsApp Message
              </h2>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57524C] hover:text-[#2B1E17]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#8F6F38]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy text'}</span>
              </button>
            </div>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-[6px] border border-[#E4E0D8] bg-[#F1EFEA]/70 p-4 font-mono text-[11.5px] leading-relaxed text-[#3F3A35]">
              {whatsappMessage}
            </pre>
          </section>
        </div>

        {/* Right: Sticky Quotation Summary & Actions */}
        <aside className="lg:sticky lg:top-20 lg:col-span-5">
          <div className="rounded-[6px] border border-[#E4E0D8] bg-white p-5">
            <div className="flex items-baseline justify-between border-b border-[#E4E0D8] pb-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#8F6F38]">
                  Quotation Summary
                </p>
                <p className="mt-0.5 font-mono text-sm text-[#2B1E17]">{quoteId}</p>
              </div>
              <span className="text-xs text-[#756E66]">Valid {BUSINESS_CONFIG.quoteValidityDays} days</span>
            </div>

            <div className="mt-2.5 max-h-[250px] divide-y divide-[#F0ECE4] overflow-y-auto pr-1 text-[12.5px]">
              {price.lineItems.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 py-1.5">
                  <div className="min-w-0">
                    <p className={item.isDiscount ? 'font-medium text-[#715628]' : 'text-[#2B1E17]'}>
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#756E66]">{item.detail}</p>
                  </div>
                  <span
                    className={`font-mono text-[12px] tabular-nums whitespace-nowrap ${
                      item.isDiscount ? 'text-[#715628]' : 'text-[#2B1E17]'
                    }`}
                  >
                    {item.amount === 0 ? 'Free' : formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#E4E0D8] pt-4 text-[13px]">
              <div className="flex justify-between text-[#57524C]">
                <span>Subtotal (before tax)</span>
                <span className="font-mono text-[#2B1E17] tabular-nums">
                  {formatCurrency(price.subtotalBeforeTax)}
                </span>
              </div>
              <div className="flex justify-between text-[#57524C]">
                <span>Estimated Tax ({Math.round(price.taxRate * 100)}%)</span>
                <span className="font-mono text-[#2B1E17] tabular-nums">
                  {formatCurrency(price.taxAmount)}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-3 text-base font-semibold text-[#2B1E17]">
                <span>Estimated Total</span>
                <span className="font-mono text-xl tabular-nums" data-testid="quote-total-price">
                  {formatCurrency(price.total)}
                </span>
              </div>
              <p className="text-right text-[11.5px] text-[#756E66] tabular-nums">
                {formatCurrency(price.effectiveUnitPrice)} per suite · ~{price.estimatedDispatchDays} business days
              </p>
            </div>

            {/* Primary Actions */}
            <div className="mt-6 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-3 text-sm font-medium text-[#F8F7F4] transition-colors hover:bg-[#332E2A]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Order via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#2B1E17] bg-white px-5 py-2.5 text-sm font-medium text-[#2B1E17] transition-colors hover:bg-[#F8F7F4]"
              >
                <FileDown className="h-4 w-4" />
                <span>Download PDF Quotation</span>
              </button>

              <a
                href={mailtoUrl}
                className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#E4E0D8] bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#57524C] transition-colors hover:border-[#C9C1B3] hover:text-[#1C1917]"
              >
                <Mail className="h-4 w-4" />
                <span>Email Quotation Inquiry</span>
              </a>
            </div>

            {statusNote && (
              <p
                role="status"
                className="mt-4 rounded-[4px] border border-[#E4E0D8] bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed text-[#57524C]"
              >
                {statusNote}
              </p>
            )}

            <p className="mt-4 text-[11.5px] leading-relaxed text-[#756E66]">
              No online payment or account is required. Because VOWELLE runs entirely in your browser, you review and send the quotation directly to our atelier via WhatsApp or email.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
