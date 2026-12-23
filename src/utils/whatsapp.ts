import { BUSINESS_CONFIG } from '../config/business';
import type {
  CustomerDetails,
  InvitationSuite,
  OrderCustomization,
  PriceBreakdown,
} from '../types';
import { formatCurrency, getOptionLabel } from './pricing';

export interface CustomerValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  city?: string;
  coupleNames?: string;
  weddingDate?: string;
}

export function validateOrderForm(
  customer: CustomerDetails,
  customization: OrderCustomization
): CustomerValidationErrors {
  const errors: CustomerValidationErrors = {};

  if (customer.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const phoneDigits = customer.phone.replace(/\D/g, '');
  if (phoneDigits.length < 7) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(customer.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (customer.city.trim().length < 2) {
    errors.city = 'Please enter your delivery city.';
  }

  if (customization.coupleNames.trim().length < 2) {
    errors.coupleNames = 'Please enter the couple names for the card.';
  }

  if (customization.weddingDate.trim().length < 3) {
    errors.weddingDate = 'Please provide the wedding date or month.';
  }

  return errors;
}

export function hasValidationErrors(errors: CustomerValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function buildWhatsAppMessage(params: {
  quoteId: string;
  suite: InvitationSuite;
  customization: OrderCustomization;
  customer: CustomerDetails;
  price: PriceBreakdown;
}): string {
  const { quoteId, suite, customization, customer, price } = params;

  const extras: string[] = [];
  if (customization.silkRibbon) extras.push('Hand-Torn Silk Ribbon');
  if (customization.deckleEdges && customization.paperStock !== 'handmade-deckle') {
    extras.push('Deckle Edges');
  }
  if (customization.guestAddressing) extras.push('Guest Envelope Addressing');
  if (customization.digitalSaveTheDate) extras.push('Digital Save-the-Date');
  if (customization.rushProduction) extras.push('Priority Production');

  const lines = [
    `Hello ${BUSINESS_CONFIG.brandName} Atelier,`,
    `I would like to confirm a quotation inquiry for the following wedding invitation suite:`,
    '',
    `Quotation Ref: ${quoteId}`,
    `Design: ${suite.name} (${suite.collectionCode})`,
    `Format: ${suite.foldFormat} · ${suite.dimensionsMm}`,
    `Quantity: ${price.quantity} suites`,
    `Paper Stock: ${getOptionLabel('paper', customization.paperStock)}`,
    `Printing Method: ${getOptionLabel('print', customization.printMethod)}`,
    `Foil / Ink Finish: ${getOptionLabel('foil', customization.foilFinish)}`,
    `Envelope Liner: ${getOptionLabel('liner', customization.envelopeLiner)}`,
    `Wax Seal: ${getOptionLabel('seal', customization.waxSeal)}`,
    extras.length > 0 ? `Add-ons: ${extras.join(', ')}` : 'Add-ons: None',
    '',
    `Estimated Total: ${formatCurrency(price.total)} (${formatCurrency(price.effectiveUnitPrice)}/suite incl. est. tax & courier)`,
    `Estimated Dispatch: ${price.estimatedDispatchDays} business days`,
    '',
    `Couple Names: ${customization.coupleNames || 'To be confirmed'}`,
    `Wedding Date: ${customization.weddingDate || 'To be confirmed'}`,
    `Venue: ${[customization.venueName, customization.venueLocation].filter(Boolean).join(', ') || 'To be confirmed'}`,
    '',
    `Client Name: ${customer.fullName || '—'}`,
    `Phone: ${customer.phone || '—'}`,
    `Email: ${customer.email || '—'}`,
    `Delivery City: ${customer.city || '—'}`,
  ];

  if (customer.deliveryAddress.trim()) {
    lines.push(`Address: ${customer.deliveryAddress.trim()}`);
  }
  if (customer.notes.trim()) {
    lines.push(`Notes: ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, phoneNumber: string = BUSINESS_CONFIG.ownerWhatsApp): string {
  const digits = phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSupportWhatsAppUrl(topic = 'wedding invitation inquiry'): string {
  const msg = `Hello ${BUSINESS_CONFIG.brandName} Atelier, I have a question regarding a ${topic}.`;
  return buildWhatsAppUrl(msg);
}

export function buildMailtoUrl(subject: string, body = ''): string {
  const params = new URLSearchParams();
  params.set('subject', subject);
  if (body) {
    params.set('body', body);
  }
  return `mailto:${BUSINESS_CONFIG.supportEmail}?${params.toString().replace(/\+/g, '%20')}`;
}
