import { BUSINESS_CONFIG } from '../config/business';
import type {
  InvitationSuite,
  OrderCustomization,
  PriceBreakdown,
  PriceLineItem,
} from '../types';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: BUSINESS_CONFIG.currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function clampQuantity(quantity: number, minQty: number = BUSINESS_CONFIG.minQuantity): number {
  if (!Number.isFinite(quantity)) return minQty;
  return Math.min(BUSINESS_CONFIG.maxQuantity, Math.max(minQty, Math.round(quantity)));
}

export function getVolumeDiscountPercent(quantity: number): number {
  for (const tier of BUSINESS_CONFIG.volumeDiscounts) {
    if (quantity >= tier.minQty) {
      return tier.percent;
    }
  }
  return 0;
}

export function createDefaultCustomization(suite: InvitationSuite, quantity = 100): OrderCustomization {
  return {
    suiteId: suite.id,
    quantity: clampQuantity(quantity, suite.minQuantity),
    paperStock: suite.defaultPaper,
    printMethod: suite.defaultPrintMethod,
    foilFinish: suite.artwork.defaultFoil,
    envelopeLiner: suite.artwork.defaultLiner,
    waxSeal: suite.artwork.defaultSeal,
    silkRibbon: suite.artwork.ribbonColor !== null,
    deckleEdges: suite.artwork.hasDeckle,
    guestAddressing: false,
    digitalSaveTheDate: false,
    rushProduction: false,
    coupleNames: suite.sampleCouple,
    weddingDate: suite.sampleDate,
    weddingTime: suite.sampleTime,
    venueName: suite.sampleVenue,
    venueLocation: suite.sampleLocation,
    rsvpDeadline: suite.sampleRsvpDate,
  };
}

export function generateQuoteId(date = new Date()): string {
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const suffix = String((date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) % 10000).padStart(4, '0');
  return `VW-${year}${month}${day}-${suffix}`;
}

export function calculatePrice(
  suite: InvitationSuite,
  customization: OrderCustomization
): PriceBreakdown {
  const quantity = clampQuantity(customization.quantity, suite.minQuantity);

  const paper =
    BUSINESS_CONFIG.paperStocks.find((p) => p.id === customization.paperStock) ??
    BUSINESS_CONFIG.paperStocks[0];
  const print =
    BUSINESS_CONFIG.printMethods.find((p) => p.id === customization.printMethod) ??
    BUSINESS_CONFIG.printMethods[0];
  const liner =
    BUSINESS_CONFIG.envelopeLiners.find((l) => l.id === customization.envelopeLiner) ??
    BUSINESS_CONFIG.envelopeLiners[0];
  const seal =
    BUSINESS_CONFIG.waxSeals.find((w) => w.id === customization.waxSeal) ??
    BUSINESS_CONFIG.waxSeals[0];

  const baseUnitPrice = suite.baseUnitPrice;
  const paperUnitPrice = paper.unitFee ?? 0;
  const printUnitPrice = print.unitFee ?? 0;

  const coreUnitRate = roundMoney(baseUnitPrice + paperUnitPrice + printUnitPrice);
  const suiteSubtotal = roundMoney(coreUnitRate * quantity);

  const discountPercent = getVolumeDiscountPercent(quantity);
  const discountAmount = roundMoney(suiteSubtotal * (discountPercent / 100));

  const lineItems: PriceLineItem[] = [
    {
      id: 'suite-base',
      label: suite.name,
      detail: `${quantity} sets × ${formatCurrency(baseUnitPrice)} (${suite.foldFormat})`,
      amount: roundMoney(baseUnitPrice * quantity),
    },
  ];

  if (paperUnitPrice > 0) {
    lineItems.push({
      id: 'paper',
      label: paper.label,
      detail: `${quantity} sets × ${formatCurrency(paperUnitPrice)}`,
      amount: roundMoney(paperUnitPrice * quantity),
    });
  }

  if (printUnitPrice > 0) {
    lineItems.push({
      id: 'print',
      label: print.label,
      detail: `${quantity} sets × ${formatCurrency(printUnitPrice)}`,
      amount: roundMoney(printUnitPrice * quantity),
    });
  }

  if (discountAmount > 0) {
    lineItems.push({
      id: 'volume-discount',
      label: `Volume Privilege (${discountPercent}% off suite printing)`,
      detail: `Applied at ${quantity}+ suites`,
      amount: -discountAmount,
      isDiscount: true,
    });
  }

  let addonsTotal = 0;

  if ((liner.unitFee ?? 0) > 0) {
    const amount = roundMoney((liner.unitFee ?? 0) * quantity);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'liner',
      label: `${liner.label} Envelope Liner`,
      detail: `${quantity} envelopes × ${formatCurrency(liner.unitFee ?? 0)}`,
      amount,
    });
  }

  if ((seal.unitFee ?? 0) > 0) {
    const amount = roundMoney((seal.unitFee ?? 0) * quantity);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'wax-seal',
      label: `${seal.label} Wax Seal`,
      detail: `${quantity} seals × ${formatCurrency(seal.unitFee ?? 0)}`,
      amount,
    });
  }

  if (customization.silkRibbon) {
    const amount = roundMoney(BUSINESS_CONFIG.silkRibbonUnitFee * quantity);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'ribbon',
      label: 'Hand-Torn Silk Ribbon',
      detail: `${quantity} suites × ${formatCurrency(BUSINESS_CONFIG.silkRibbonUnitFee)}`,
      amount,
    });
  }

  // Only charge deckle edge add-on separately if the paper stock isn't already Handmade Deckle
  if (customization.deckleEdges && customization.paperStock !== 'handmade-deckle') {
    const amount = roundMoney(BUSINESS_CONFIG.deckleEdgesUnitFee * quantity);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'deckle',
      label: 'Hand-Feathered Deckle Edges',
      detail: `${quantity} suites × ${formatCurrency(BUSINESS_CONFIG.deckleEdgesUnitFee)}`,
      amount,
    });
  }

  if (customization.guestAddressing) {
    const amount = roundMoney(BUSINESS_CONFIG.guestAddressingUnitFee * quantity);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'addressing',
      label: 'Matched Guest Envelope Addressing',
      detail: `${quantity} envelopes × ${formatCurrency(BUSINESS_CONFIG.guestAddressingUnitFee)}`,
      amount,
    });
  }

  if (customization.digitalSaveTheDate) {
    const amount = roundMoney(BUSINESS_CONFIG.digitalSaveTheDateFlatFee);
    addonsTotal = roundMoney(addonsTotal + amount);
    lineItems.push({
      id: 'digital-std',
      label: 'Matching Digital Save-the-Date Suite',
      detail: 'Flat design fee (print-ready & mobile formats)',
      amount,
    });
  }

  const setupFee = roundMoney(print.flatFee ?? 0);
  if (setupFee > 0) {
    lineItems.push({
      id: 'setup-plate',
      label: 'Custom Brass Plate & Press Setup',
      detail: `One-time die engraving for ${print.label}`,
      amount: setupFee,
    });
  }

  const rushFee = customization.rushProduction ? roundMoney(BUSINESS_CONFIG.rushProductionFee) : 0;
  if (rushFee > 0) {
    lineItems.push({
      id: 'rush',
      label: 'Priority Atelier Production',
      detail: `Expedited dispatch (${BUSINESS_CONFIG.rushLeadDays} business days)`,
      amount: rushFee,
    });
  }

  const merchandiseTotal = roundMoney(suiteSubtotal - discountAmount + addonsTotal + setupFee + rushFee);
  const shippingFee =
    merchandiseTotal >= BUSINESS_CONFIG.freeShippingThreshold ? 0 : BUSINESS_CONFIG.flatShippingFee;

  if (shippingFee > 0) {
    lineItems.push({
      id: 'shipping',
      label: 'Insured Atelier Courier',
      detail: `Complimentary on orders over ${formatCurrency(BUSINESS_CONFIG.freeShippingThreshold)}`,
      amount: shippingFee,
    });
  } else {
    lineItems.push({
      id: 'shipping',
      label: 'Insured Atelier Courier',
      detail: `Complimentary (order exceeds ${formatCurrency(BUSINESS_CONFIG.freeShippingThreshold)})`,
      amount: 0,
    });
  }

  const subtotalBeforeTax = roundMoney(merchandiseTotal + shippingFee);
  const taxAmount = roundMoney(merchandiseTotal * BUSINESS_CONFIG.taxRate);
  const total = roundMoney(subtotalBeforeTax + taxAmount);
  const effectiveUnitPrice = roundMoney(total / quantity);
  const estimatedDispatchDays = customization.rushProduction
    ? BUSINESS_CONFIG.rushLeadDays
    : Math.max(BUSINESS_CONFIG.standardMinLeadDays, suite.leadTimeDays);

  return {
    quantity,
    baseUnitPrice,
    paperUnitPrice,
    printUnitPrice,
    suiteSubtotal,
    discountPercent,
    discountAmount,
    addonsTotal,
    setupFee,
    rushFee,
    shippingFee,
    taxRate: BUSINESS_CONFIG.taxRate,
    taxAmount,
    subtotalBeforeTax,
    total,
    effectiveUnitPrice,
    estimatedDispatchDays,
    lineItems,
  };
}

export function getOptionLabel(
  kind: 'paper' | 'print' | 'foil' | 'liner' | 'seal',
  id: string
): string {
  switch (kind) {
    case 'paper':
      return BUSINESS_CONFIG.paperStocks.find((x) => x.id === id)?.label ?? id;
    case 'print':
      return BUSINESS_CONFIG.printMethods.find((x) => x.id === id)?.label ?? id;
    case 'foil':
      return BUSINESS_CONFIG.foilFinishes.find((x) => x.id === id)?.label ?? id;
    case 'liner':
      return BUSINESS_CONFIG.envelopeLiners.find((x) => x.id === id)?.label ?? id;
    case 'seal':
      return BUSINESS_CONFIG.waxSeals.find((x) => x.id === id)?.label ?? id;
  }
}
