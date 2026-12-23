export type CardCategory = 'Heirloom' | 'Architectural' | 'Botanical' | 'Editorial' | 'Archival';
export type FoldFormat = 'Flat' | 'Arch' | 'Gatefold' | 'Trifold';
export type FoilFinishId = 'antique-gold' | 'rose-gold' | 'brushed-silver' | 'blind-deboss' | 'obsidian-ink';
export type PaperStockId = 'cotton-350' | 'cotton-600' | 'handmade-deckle' | 'vellum-layered';
export type PrintMethodId = 'digital-press' | 'letterpress' | 'hot-foil' | 'letterpress-foil';
export type WaxSealId = 'none' | 'champagne-gold' | 'antique-bronze' | 'oxblood-burgundy' | 'obsidian-black' | 'ivory-pearl';
export type EnvelopeLinerId = 'none' | 'champagne-silk' | 'charcoal-matte' | 'botanical-engraved' | 'burgundy-linen';

export interface SuiteArtworkConfig {
  cardBackground: string;
  cardSecondaryBg: string;
  inkColor: string;
  mutedInkColor: string;
  accentColor: string;
  envelopeColor: string;
  envelopeFlapColor: string;
  defaultLiner: EnvelopeLinerId;
  defaultFoil: FoilFinishId;
  defaultSeal: WaxSealId;
  ribbonColor: string | null;
  borderStyle: 'double' | 'single' | 'ornate' | 'none' | 'arch-frame';
  motif: 'crest' | 'olive' | 'monogram' | 'arch' | 'botanical-frame' | 'lattice' | 'minimal-rule' | 'floral-corner';
  hasDeckle: boolean;
  hasVellumWrap: boolean;
}

export type PresentationStyle =
  | 'travertine'
  | 'velvet-cream'
  | 'blush-linen'
  | 'walnut-shadow'
  | 'pearl-arch';

export type PreviewMode = '3d' | 'flip' | 'envelope' | 'fold';

export interface InvitationSuite {
  id: string;
  slug: string;
  name: string;
  collectionCode: string;
  category: CardCategory;
  foldFormat: FoldFormat;
  featured: boolean;
  popular?: boolean;
  presentationStyle?: PresentationStyle;
  /** Optional local image paths under /public (e.g. "/cards/celine-front.jpg"). */
  frontImage?: string;
  backImage?: string;
  /** When false, reverse face displays an authentic unprinted cotton paper back. */
  hasBackArtwork?: boolean;
  previewModes?: PreviewMode[];
  shortDescription: string;
  description: string;
  dimensionsMm: string;
  baseUnitPrice: number;
  minQuantity: number;
  leadTimeDays: number;
  sampleCouple: string;
  sampleMonogram: string;
  sampleDate: string;
  sampleTime: string;
  sampleVenue: string;
  sampleLocation: string;
  sampleRsvpDate: string;
  defaultPaper: PaperStockId;
  defaultPrintMethod: PrintMethodId;
  includedPieces: string[];
  tags: string[];
  artwork: SuiteArtworkConfig;
}

export interface OrderCustomization {
  suiteId: string;
  quantity: number;
  paperStock: PaperStockId;
  printMethod: PrintMethodId;
  foilFinish: FoilFinishId;
  envelopeLiner: EnvelopeLinerId;
  waxSeal: WaxSealId;
  silkRibbon: boolean;
  deckleEdges: boolean;
  guestAddressing: boolean;
  digitalSaveTheDate: boolean;
  rushProduction: boolean;
  coupleNames: string;
  weddingDate: string;
  weddingTime: string;
  venueName: string;
  venueLocation: string;
  rsvpDeadline: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  deliveryAddress: string;
  notes: string;
}

export interface PriceLineItem {
  id: string;
  label: string;
  detail: string;
  amount: number;
  isDiscount?: boolean;
}

export interface PriceBreakdown {
  quantity: number;
  baseUnitPrice: number;
  paperUnitPrice: number;
  printUnitPrice: number;
  suiteSubtotal: number;
  discountPercent: number;
  discountAmount: number;
  addonsTotal: number;
  setupFee: number;
  rushFee: number;
  shippingFee: number;
  taxRate: number;
  taxAmount: number;
  subtotalBeforeTax: number;
  total: number;
  effectiveUnitPrice: number;
  estimatedDispatchDays: number;
  lineItems: PriceLineItem[];
}

export interface QuoteDraft {
  quoteId: string;
  createdAt: string;
  customization: OrderCustomization;
  customer: CustomerDetails;
}
