import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, FileDown, Minus, Plus } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useQuote } from '../context/QuoteContext';
import { getRelatedSuites, getSuiteBySlug } from '../utils/catalogue';
import { calculatePrice, clampQuantity, formatCurrency } from '../utils/pricing';
import { downloadQuotationPdf } from '../utils/pdf';
import { CardPreview3D } from '../components/CardPreview3D';
import { SuiteCard } from '../components/SuiteCard';

export function DesignDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { quoteId, selectedSuite, customization, customer, selectSuite, updateCustomization } = useQuote();
  const [pdfMessage, setPdfMessage] = useState<string | null>(null);

  const suite = getSuiteBySlug(slug);

  useEffect(() => {
    if (suite && suite.id !== selectedSuite.id) {
      selectSuite(suite, true);
    }
  }, [suite, selectedSuite.id, selectSuite]);

  const activeSuite = suite ?? selectedSuite;
  const price = useMemo(() => calculatePrice(activeSuite, customization), [activeSuite, customization]);
  const related = useMemo(() => getRelatedSuites(activeSuite, 3), [activeSuite]);

  if (!suite) {
    return (
      <div className="mx-auto max-w-[1240px] px-5 py-20 text-center sm:px-8">
        <h1 className="font-serif text-3xl text-[#2B1E17]">Design not found</h1>
        <p className="mt-2 text-sm text-[#57524C]">
          The invitation suite you requested is not in our current catalogue.
        </p>
        <Link
          to="/collection"
          className="mt-6 inline-flex items-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-2.5 text-sm font-medium text-[#F8F7F4]"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  const handleQuickPdf = () => {
    const filename = downloadQuotationPdf({
      quoteId,
      suite: activeSuite,
      customization,
      customer,
      price,
    });
    setPdfMessage(`Downloaded ${filename}`);
    window.setTimeout(() => setPdfMessage(null), 4000);
  };

  const adjustQuantity = (delta: number) => {
    updateCustomization({
      quantity: clampQuantity(customization.quantity + delta, activeSuite.minQuantity),
    });
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-8 pb-16 sm:px-8 sm:pt-10">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          to="/collection"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57524C] transition-colors hover:text-[#2B1E17]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Collection</span>
        </Link>
        <span className="font-mono text-xs text-[#756E66]">{activeSuite.collectionCode}</span>
      </div>

      {/* Main Contiguous PDP Split */}
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Sticky 3D Preview Stage */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <CardPreview3D
            suite={activeSuite}
            foilFinish={customization.foilFinish}
            paperStock={customization.paperStock}
            envelopeLiner={customization.envelopeLiner}
            waxSeal={customization.waxSeal}
            silkRibbon={customization.silkRibbon}
            coupleNames={customization.coupleNames}
            weddingDate={customization.weddingDate}
            weddingTime={customization.weddingTime}
            venueName={customization.venueName}
            venueLocation={customization.venueLocation}
            rsvpDeadline={customization.rsvpDeadline}
          />

          {/* Included Suite Pieces & Details */}
          <div className="mt-7 border-t border-[#E4E0D8] pt-6">
            <h2 className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#2B1E17]">
              Included in each suite
            </h2>
            <ul className="mt-3 grid gap-2 text-[13.5px] text-[#57524C] sm:grid-cols-2">
              {activeSuite.includedPieces.map((piece) => (
                <li key={piece} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#8F6F38]" />
                  <span>{piece}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[14px] leading-relaxed text-[#57524C]">
              {activeSuite.description}
            </p>
          </div>
        </div>

        {/* Right Customizer & Live Price Calculator */}
        <div className="lg:col-span-6">
          <div className="border-b border-[#E4E0D8] pb-5">
            <div className="flex items-center gap-2 text-xs text-[#756E66]">
              <span>{activeSuite.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSuite.foldFormat}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSuite.dimensionsMm}</span>
            </div>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.08] font-medium text-[#2B1E17]">
              {activeSuite.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-mono text-2xl font-medium text-[#2B1E17] tabular-nums" data-testid="live-total-price">
                {formatCurrency(price.total)}
              </p>
              <p className="text-xs text-[#57524C] tabular-nums">
                {formatCurrency(price.effectiveUnitPrice)}/suite · est. {price.quantity} suites incl. tax &amp; courier
              </p>
            </div>
          </div>

          {/* 1. Quantity & Volume Discount */}
          <div className="mt-6 space-y-6">
            <section>
              <div className="flex items-center justify-between">
                <label htmlFor="quantity-input" className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                  Quantity (Suites)
                </label>
                {price.discountPercent > 0 ? (
                  <span className="text-xs font-medium text-[#715628]">
                    {price.discountPercent}% volume privilege applied
                  </span>
                ) : (
                  <span className="text-xs text-[#756E66]">4% off at 75+ suites</span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-[4px] border border-[#D8D2C7] bg-white">
                  <button
                    type="button"
                    onClick={() => adjustQuantity(-10)}
                    aria-label="Decrease quantity by 10"
                    className="flex h-10 w-10 items-center justify-center text-[#2B1E17] hover:bg-[#F1EFEA]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    id="quantity-input"
                    type="number"
                    min={activeSuite.minQuantity}
                    max={BUSINESS_CONFIG.maxQuantity}
                    value={customization.quantity}
                    onChange={(e) =>
                      updateCustomization({
                        quantity: clampQuantity(Number(e.target.value), activeSuite.minQuantity),
                      })
                    }
                    className="h-10 w-20 border-x border-[#E4E0D8] bg-white text-center font-mono text-sm text-[#2B1E17] tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => adjustQuantity(10)}
                    aria-label="Increase quantity by 10"
                    className="flex h-10 w-10 items-center justify-center text-[#2B1E17] hover:bg-[#F1EFEA]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[50, 75, 100, 150, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateCustomization({ quantity: preset })}
                      className={`rounded-[4px] border px-2.5 py-2 font-mono text-xs tabular-nums transition-colors ${
                        customization.quantity === preset
                          ? 'border-[#2B1E17] bg-[#2B1E17] text-white'
                          : 'border-[#D8D2C7] bg-white text-[#57524C] hover:border-[#2B1E17]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Paper Stock */}
            <section>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Paper Stock
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {BUSINESS_CONFIG.paperStocks.map((stock) => {
                  const active = customization.paperStock === stock.id;
                  return (
                    <button
                      key={stock.id}
                      type="button"
                      onClick={() =>
                        updateCustomization({
                          paperStock: stock.id,
                          deckleEdges: stock.id === 'handmade-deckle' ? true : customization.deckleEdges,
                        })
                      }
                      className={`flex items-start gap-3 rounded-[4px] border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#2B1E17] bg-white ring-1 ring-[#2B1E17]'
                          : 'border-[#E4E0D8] bg-white hover:border-[#C9C1B3]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: stock.swatch }}
                        className="mt-0.5 h-6 w-6 shrink-0 rounded-[2px] border border-[#CFC8BC]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-medium text-[#2B1E17]">{stock.label}</span>
                          <span className="font-mono text-[11px] text-[#756E66] tabular-nums whitespace-nowrap">
                            {stock.unitFee ? `+${formatCurrency(stock.unitFee)}` : 'Incl.'}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-[#756E66]">{stock.subtitle}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Printing Method */}
            <section>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Printing Method
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {BUSINESS_CONFIG.printMethods.map((method) => {
                  const active = customization.printMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => updateCustomization({ printMethod: method.id })}
                      className={`rounded-[4px] border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#2B1E17] bg-white ring-1 ring-[#2B1E17]'
                          : 'border-[#E4E0D8] bg-white hover:border-[#C9C1B3]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[13px] font-medium text-[#2B1E17]">{method.label}</span>
                        <span className="font-mono text-[11px] text-[#756E66] tabular-nums whitespace-nowrap">
                          {method.unitFee ? `+${formatCurrency(method.unitFee)}` : 'Incl.'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-[#756E66]">
                        {method.subtitle}
                        {method.flatFee ? ` · ${formatCurrency(method.flatFee)} plate fee` : ''}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Foil / Ink Finish Swatches */}
            <section>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Foil &amp; Ink Finish
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {BUSINESS_CONFIG.foilFinishes.map((foil) => {
                  const active = customization.foilFinish === foil.id;
                  return (
                    <button
                      key={foil.id}
                      type="button"
                      onClick={() => updateCustomization({ foilFinish: foil.id })}
                      className={`inline-flex items-center gap-2 rounded-[4px] border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#2B1E17] bg-[#2B1E17] text-white'
                          : 'border-[#D8D2C7] bg-white text-[#2B1E17] hover:border-[#2B1E17]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: foil.swatch }}
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        aria-hidden="true"
                      />
                      <span>{foil.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. Envelope Liner & Wax Seal */}
            <div className="grid gap-5 sm:grid-cols-2">
              <section>
                <label htmlFor="liner-select" className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                  Envelope Liner
                </label>
                <select
                  id="liner-select"
                  value={customization.envelopeLiner}
                  onChange={(e) => updateCustomization({ envelopeLiner: e.target.value as typeof customization.envelopeLiner })}
                  className="mt-2 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                >
                  {BUSINESS_CONFIG.envelopeLiners.map((liner) => (
                    <option key={liner.id} value={liner.id}>
                      {liner.label} {liner.unitFee ? `(+${formatCurrency(liner.unitFee)}/ea)` : '(Included)'}
                    </option>
                  ))}
                </select>
              </section>

              <section>
                <label htmlFor="seal-select" className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                  Wax Seal Stamp
                </label>
                <select
                  id="seal-select"
                  value={customization.waxSeal}
                  onChange={(e) => updateCustomization({ waxSeal: e.target.value as typeof customization.waxSeal })}
                  className="mt-2 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                >
                  {BUSINESS_CONFIG.waxSeals.map((seal) => (
                    <option key={seal.id} value={seal.id}>
                      {seal.label} {seal.unitFee ? `(+${formatCurrency(seal.unitFee)}/ea)` : '(Included)'}
                    </option>
                  ))}
                </select>
              </section>
            </div>

            {/* 6. Finishing Touches & Add-ons */}
            <section>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Finishing Add-ons
              </h3>
              <div className="mt-2.5 divide-y divide-[#EAE6DE] rounded-[4px] border border-[#E4E0D8] bg-white">
                {[
                  {
                    key: 'silkRibbon' as const,
                    label: 'Hand-Torn Silk Ribbon',
                    priceText: `+${formatCurrency(BUSINESS_CONFIG.silkRibbonUnitFee)}/suite`,
                    checked: customization.silkRibbon,
                  },
                  {
                    key: 'deckleEdges' as const,
                    label: 'Hand-Feathered Deckle Edges',
                    priceText:
                      customization.paperStock === 'handmade-deckle'
                        ? 'Included with stock'
                        : `+${formatCurrency(BUSINESS_CONFIG.deckleEdgesUnitFee)}/suite`,
                    checked: customization.deckleEdges || customization.paperStock === 'handmade-deckle',
                    disabled: customization.paperStock === 'handmade-deckle',
                  },
                  {
                    key: 'guestAddressing' as const,
                    label: 'Matched Guest Envelope Addressing',
                    priceText: `+${formatCurrency(BUSINESS_CONFIG.guestAddressingUnitFee)}/env`,
                    checked: customization.guestAddressing,
                  },
                  {
                    key: 'digitalSaveTheDate' as const,
                    label: 'Matching Digital Save-the-Date',
                    priceText: `+${formatCurrency(BUSINESS_CONFIG.digitalSaveTheDateFlatFee)} flat`,
                    checked: customization.digitalSaveTheDate,
                  },
                  {
                    key: 'rushProduction' as const,
                    label: `Priority Production (${BUSINESS_CONFIG.rushLeadDays} business days)`,
                    priceText: `+${formatCurrency(BUSINESS_CONFIG.rushProductionFee)} flat`,
                    checked: customization.rushProduction,
                  },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className={`flex cursor-pointer items-center justify-between gap-4 px-3.5 py-2.5 text-[13px] ${
                      opt.disabled ? 'opacity-65 cursor-default' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[#2B1E17]">
                      <input
                        type="checkbox"
                        checked={opt.checked}
                        disabled={opt.disabled}
                        onChange={(e) => updateCustomization({ [opt.key]: e.target.checked })}
                        className="h-4 w-4 accent-[#2B1E17]"
                      />
                      <span>{opt.label}</span>
                    </span>
                    <span className="font-mono text-[11.5px] text-[#756E66] tabular-nums whitespace-nowrap">
                      {opt.priceText}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* 7. Live Card Wording Preview */}
            <section>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Preview Your Wording on 3D Card
              </h3>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11.5px] text-[#57524C]">Couple Names</span>
                  <input
                    type="text"
                    value={customization.coupleNames}
                    onChange={(e) => updateCustomization({ coupleNames: e.target.value })}
                    placeholder="e.g. Celine & Alexander"
                    className="mt-1 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11.5px] text-[#57524C]">Wedding Date</span>
                  <input
                    type="text"
                    value={customization.weddingDate}
                    onChange={(e) => updateCustomization({ weddingDate: e.target.value })}
                    placeholder="e.g. Saturday, 14 September 2027"
                    className="mt-1 h-10 w-full rounded-[4px] border border-[#D8D2C7] bg-white px-3 text-sm text-[#2B1E17] focus:border-[#8F6F38] focus:outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Instant Breakdown Summary */}
            <section className="rounded-[6px] border border-[#E4E0D8] bg-[#F1EFEA]/60 p-5">
              <div className="space-y-2 text-[13px]">
                <div className="flex justify-between gap-4 text-[#57524C]">
                  <span>Printing &amp; Paper Subtotal ({price.quantity} sets)</span>
                  <span className="font-mono text-[#2B1E17] tabular-nums">{formatCurrency(price.suiteSubtotal)}</span>
                </div>
                {price.discountAmount > 0 && (
                  <div className="flex justify-between gap-4 text-[#715628]">
                    <span>Volume Privilege ({price.discountPercent}%)</span>
                    <span className="font-mono tabular-nums">-{formatCurrency(price.discountAmount)}</span>
                  </div>
                )}
                {price.addonsTotal > 0 && (
                  <div className="flex justify-between gap-4 text-[#57524C]">
                    <span>Liners, Seals &amp; Finishing</span>
                    <span className="font-mono text-[#2B1E17] tabular-nums">{formatCurrency(price.addonsTotal)}</span>
                  </div>
                )}
                {price.setupFee > 0 && (
                  <div className="flex justify-between gap-4 text-[#57524C]">
                    <span>Custom Brass Plate Setup</span>
                    <span className="font-mono text-[#2B1E17] tabular-nums">{formatCurrency(price.setupFee)}</span>
                  </div>
                )}
                {price.rushFee > 0 && (
                  <div className="flex justify-between gap-4 text-[#57524C]">
                    <span>Priority Production</span>
                    <span className="font-mono text-[#2B1E17] tabular-nums">{formatCurrency(price.rushFee)}</span>
                  </div>
                )}
                <div className="flex justify-between gap-4 text-[#57524C]">
                  <span>Insured Courier</span>
                  <span className="font-mono text-[#2B1E17] tabular-nums">
                    {price.shippingFee === 0 ? 'Complimentary' : formatCurrency(price.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-[#57524C]">
                  <span>Estimated Tax ({Math.round(price.taxRate * 100)}%)</span>
                  <span className="font-mono text-[#2B1E17] tabular-nums">{formatCurrency(price.taxAmount)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-[#D8D2C7] pt-3 text-base font-medium text-[#2B1E17]">
                  <span>Estimated Total</span>
                  <span className="font-mono text-lg tabular-nums">{formatCurrency(price.total)}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate('/order')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#2B1E17] px-5 py-3 text-sm font-medium text-[#F8F7F4] transition-colors hover:bg-[#332E2A]"
                >
                  <span>Proceed to Quote &amp; Order</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleQuickPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-[#2B1E17] bg-white px-4 py-3 text-sm font-medium text-[#2B1E17] whitespace-nowrap transition-colors hover:bg-[#F8F7F4]"
                >
                  <FileDown className="h-4 w-4" />
                  <span>Save PDF</span>
                </button>
              </div>
              {pdfMessage && (
                <p role="status" className="mt-3 text-xs font-medium text-[#715628]">
                  {pdfMessage}
                </p>
              )}
              <p className="mt-3 text-[11.5px] text-[#756E66]">
                Estimated dispatch in {price.estimatedDispatchDays} business days after proof approval.
              </p>
            </section>
          </div>
        </div>
      </div>

      {/* Related Suites */}
      <section className="mt-20 border-t border-[#E4E0D8] pt-12">
        <h2 className="font-serif text-3xl font-medium text-[#2B1E17]">You may also appreciate</h2>
        <div className="mt-8 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item, idx) => (
            <SuiteCard key={item.id} suite={item} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
}
