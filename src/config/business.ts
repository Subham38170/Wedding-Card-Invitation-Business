import type {
  EnvelopeLinerId,
  FoilFinishId,
  PaperStockId,
  PrintMethodId,
  WaxSealId,
} from '../types';

export interface OptionSpec<T extends string> {
  id: T;
  label: string;
  subtitle: string;
  unitFee?: number;
  flatFee?: number;
  swatch?: string;
}

/**
 * SINGLE SOURCE OF TRUTH FOR BUSINESS SETTINGS & PRICING.
 * Edit this file to update the owner's WhatsApp number, email, currency,
 * atelier address, lead times, and every pricing multiplier or add-on.
 */
export const BUSINESS_CONFIG = {
  brandName: 'VOWELLE',
  tagline: 'Bespoke Wedding Stationery Atelier',
  ownerWhatsApp: '15550192834', // Country code + digits only (no +, spaces, or dashes)
  displayPhone: '+1 (555) 019-2834',
  supportEmail: 'concierge@vowelle-atelier.example',
  instagramHandle: '@vowelle.atelier',
  studioAddress: '142 Mercer Passage, Suite 4B, New York, NY 10012',
  businessHours: 'Monday to Saturday, 10:00 AM – 6:30 PM EST',
  currencyCode: 'USD',
  currencySymbol: '$',
  quoteValidityDays: 14,

  // Global pricing rules
  taxRate: 0.08, // 8% estimated tax
  setupPlateFee: 140, // Applied once for letterpress / hot-foil custom brass plates
  freeShippingThreshold: 1200,
  flatShippingFee: 45,
  rushProductionFee: 185,
  standardMinLeadDays: 18,
  rushLeadDays: 9,

  // Flat add-ons
  digitalSaveTheDateFlatFee: 120,
  silkRibbonUnitFee: 1.65,
  deckleEdgesUnitFee: 1.4,
  guestAddressingUnitFee: 1.25,

  // Quantity options for quick selection
  quantityPresets: [50, 75, 100, 125, 150, 200, 250, 300],
  minQuantity: 30,
  maxQuantity: 1000,

  // Volume discount tiers (applied to suite subtotal)
  volumeDiscounts: [
    { minQty: 250, percent: 18 },
    { minQty: 150, percent: 12 },
    { minQty: 100, percent: 8 },
    { minQty: 75, percent: 4 },
  ],

  paperStocks: [
    {
      id: 'cotton-350',
      label: '350gsm Smooth Cotton',
      subtitle: 'Crisp matte archival stock',
      unitFee: 0,
      swatch: '#FAF9F5',
    },
    {
      id: 'cotton-600',
      label: '600gsm Double-Thick Cotton',
      subtitle: 'Deep cushion for tactile impressions',
      unitFee: 2.1,
      swatch: '#F3EFE6',
    },
    {
      id: 'handmade-deckle',
      label: 'Handmade Deckle Cotton',
      subtitle: 'Mould-made with feathered borders',
      unitFee: 3.4,
      swatch: '#EFE9DC',
    },
    {
      id: 'vellum-layered',
      label: 'Cotton + Frosted Vellum',
      subtitle: 'Translucent overlay sleeve included',
      unitFee: 2.9,
      swatch: '#ECECE9',
    },
  ] satisfies OptionSpec<PaperStockId>[],

  printMethods: [
    {
      id: 'digital-press',
      label: 'Fine Pigment Press',
      subtitle: 'Razor-sharp flat archival ink',
      unitFee: 0,
      flatFee: 0,
    },
    {
      id: 'letterpress',
      label: 'Deep Letterpress',
      subtitle: 'Tactile debossed brass plate impression',
      unitFee: 2.4,
      flatFee: 140,
    },
    {
      id: 'hot-foil',
      label: 'Hot Foil Stamping',
      subtitle: 'Lustrous metallic leaf pressed under heat',
      unitFee: 2.8,
      flatFee: 140,
    },
    {
      id: 'letterpress-foil',
      label: 'Letterpress + Foil',
      subtitle: 'Dual-pass impression & metallic accents',
      unitFee: 4.3,
      flatFee: 210,
    },
  ] satisfies OptionSpec<PrintMethodId>[],

  foilFinishes: [
    {
      id: 'antique-gold',
      label: 'Antique Gold',
      subtitle: 'Warm brushed heirloom sheen',
      swatch: '#B5924C',
    },
    {
      id: 'rose-gold',
      label: 'Rose Gold',
      subtitle: 'Soft coppery blush luster',
      swatch: '#C28A7C',
    },
    {
      id: 'brushed-silver',
      label: 'Brushed Silver',
      subtitle: 'Cool architectural pewter',
      swatch: '#A4A9AF',
    },
    {
      id: 'blind-deboss',
      label: 'Blind Deboss',
      subtitle: 'No ink — pure sculpted shadow',
      swatch: '#DED8CE',
    },
    {
      id: 'obsidian-ink',
      label: 'Obsidian Ink',
      subtitle: 'Rich matte carbon black',
      swatch: '#1F1B18',
    },
  ] satisfies OptionSpec<FoilFinishId>[],

  envelopeLiners: [
    {
      id: 'none',
      label: 'Unlined Envelope',
      subtitle: 'Clean tonal cotton finish',
      unitFee: 0,
      swatch: '#F3F0E8',
    },
    {
      id: 'champagne-silk',
      label: 'Champagne Silk',
      subtitle: 'Pearl-tinted shimmer paper liner',
      unitFee: 1.35,
      swatch: '#E6D9C2',
    },
    {
      id: 'charcoal-matte',
      label: 'Charcoal Matte',
      subtitle: 'Deep architectural slate contrast',
      unitFee: 1.35,
      swatch: '#2C2A28',
    },
    {
      id: 'botanical-engraved',
      label: 'Botanical Engraved',
      subtitle: 'Fine olive sprig line illustration',
      unitFee: 1.85,
      swatch: '#6E7968',
    },
    {
      id: 'burgundy-linen',
      label: 'Burgundy Linen',
      subtitle: 'Textured heirloom oxblood weave',
      unitFee: 1.6,
      swatch: '#57202B',
    },
  ] satisfies OptionSpec<EnvelopeLinerId>[],

  waxSeals: [
    {
      id: 'none',
      label: 'No Wax Seal',
      subtitle: 'Classic pointed flap closure',
      unitFee: 0,
      swatch: 'transparent',
    },
    {
      id: 'champagne-gold',
      label: 'Champagne Gold',
      subtitle: 'Custom monogram brass stamp',
      unitFee: 1.5,
      swatch: '#C5AD7D',
    },
    {
      id: 'antique-bronze',
      label: 'Antique Bronze',
      subtitle: 'Burnished heirloom finish',
      unitFee: 1.5,
      swatch: '#7F6139',
    },
    {
      id: 'oxblood-burgundy',
      label: 'Oxblood Burgundy',
      subtitle: 'Deep wine sealing wax',
      unitFee: 1.5,
      swatch: '#5C1F2B',
    },
    {
      id: 'obsidian-black',
      label: 'Obsidian Black',
      subtitle: 'Satin midnight wax',
      unitFee: 1.5,
      swatch: '#22201E',
    },
    {
      id: 'ivory-pearl',
      label: 'Ivory Pearl',
      subtitle: 'Soft alabaster translucent sheen',
      unitFee: 1.6,
      swatch: '#E9E2D4',
    },
  ] satisfies OptionSpec<WaxSealId>[],
} as const;
