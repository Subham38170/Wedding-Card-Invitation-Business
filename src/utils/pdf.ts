import { jsPDF } from 'jspdf';
import { BUSINESS_CONFIG } from '../config/business';
import type {
  CustomerDetails,
  InvitationSuite,
  OrderCustomization,
  PriceBreakdown,
} from '../types';
import { formatCurrency, getOptionLabel } from './pricing';

/**
 * Generates a refined, downloadable client-side PDF quotation entirely in the browser.
 */
export function downloadQuotationPdf(params: {
  quoteId: string;
  suite: InvitationSuite;
  customization: OrderCustomization;
  customer: CustomerDetails;
  price: PriceBreakdown;
}): string {
  const { quoteId, suite, customization, customer, price } = params;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  const issuedDate = new Date();
  const validUntil = new Date(issuedDate.getTime() + BUSINESS_CONFIG.quoteValidityDays * 86400000);

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Paper cream header band
  doc.setFillColor(248, 247, 244);
  doc.rect(0, 0, pageWidth, 42, 'F');

  doc.setTextColor(28, 25, 23);
  doc.setFont('times', 'normal');
  doc.setFontSize(26);
  doc.text(BUSINESS_CONFIG.brandName, margin, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(117, 110, 102);
  doc.text(BUSINESS_CONFIG.tagline.toUpperCase(), margin, 29);

  // Right-aligned quote metadata
  doc.setTextColor(28, 25, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('BESPOKE QUOTATION', pageWidth - margin, 18, { align: 'right' });

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(143, 111, 56);
  doc.text(quoteId, pageWidth - margin, 24, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(117, 110, 102);
  doc.text(`Issued: ${formatDate(issuedDate)}`, pageWidth - margin, 30, { align: 'right' });
  doc.text(`Valid Until: ${formatDate(validUntil)}`, pageWidth - margin, 35, { align: 'right' });

  // Hairline divider
  doc.setDrawColor(228, 224, 216);
  doc.setLineWidth(0.4);
  doc.line(margin, 42, pageWidth - margin, 42);

  let y = 54;

  // Two-column Client & Wedding Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(143, 111, 56);
  doc.text('PREPARED FOR', margin, y);
  doc.text('EVENT & SUITE DETAILS', margin + contentWidth * 0.52, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(28, 25, 23);

  const clientLines = [
    customer.fullName || 'Prospective Client',
    customer.email || '—',
    customer.phone || '—',
    [customer.deliveryAddress, customer.city].filter(Boolean).join(', ') || 'City to be confirmed',
  ];
  clientLines.forEach((line, idx) => {
    doc.text(line, margin, y + idx * 5.2, { maxWidth: contentWidth * 0.46 });
  });

  const eventLines = [
    `Couple: ${customization.coupleNames || suite.sampleCouple}`,
    `Wedding Date: ${customization.weddingDate || 'To be confirmed'}`,
    `Venue: ${[customization.venueName, customization.venueLocation].filter(Boolean).join(', ') || 'To be confirmed'}`,
    `Lead Time: ~${price.estimatedDispatchDays} business days`,
  ];
  eventLines.forEach((line, idx) => {
    doc.text(line, margin + contentWidth * 0.52, y + idx * 5.2, { maxWidth: contentWidth * 0.48 });
  });

  y += 28;
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Selected Suite Specification Summary
  doc.setFont('times', 'normal');
  doc.setFontSize(15);
  doc.setTextColor(28, 25, 23);
  doc.text(`${suite.name}  (${suite.collectionCode})`, margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(117, 110, 102);
  doc.text(`${suite.category} · ${suite.foldFormat} · ${suite.dimensionsMm}`, pageWidth - margin, y, {
    align: 'right',
  });

  y += 7;
  doc.setFontSize(8.8);
  doc.setTextColor(87, 82, 76);
  const specs = [
    `Paper Stock: ${getOptionLabel('paper', customization.paperStock)}`,
    `Print Method: ${getOptionLabel('print', customization.printMethod)}`,
    `Foil / Ink: ${getOptionLabel('foil', customization.foilFinish)}`,
    `Envelope Liner: ${getOptionLabel('liner', customization.envelopeLiner)}`,
    `Wax Seal: ${getOptionLabel('seal', customization.waxSeal)}`,
    `Quantity: ${price.quantity} complete suites`,
  ];
  doc.text(specs.slice(0, 3).join('   |   '), margin, y);
  y += 5;
  doc.text(specs.slice(3).join('   |   '), margin, y);

  y += 12;

  // Table header
  doc.setFillColor(241, 239, 234);
  doc.rect(margin, y - 5, contentWidth, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(28, 25, 23);
  doc.text('DESCRIPTION', margin + 3, y + 1);
  doc.text('AMOUNT', pageWidth - margin - 3, y + 1, { align: 'right' });

  y += 10;

  // Line items
  doc.setFont('helvetica', 'normal');
  price.lineItems.forEach((item) => {
    if (y > 240) {
      doc.addPage();
      y = 25;
    }

    doc.setFontSize(9.5);
    doc.setTextColor(item.isDiscount ? 113 : 28, item.isDiscount ? 86 : 25, item.isDiscount ? 40 : 23);
    doc.text(item.label, margin + 3, y);

    doc.setFont('courier', 'normal');
    doc.setFontSize(9.2);
    const amountText = item.amount === 0 ? 'Complimentary' : formatCurrency(item.amount);
    doc.text(amountText, pageWidth - margin - 3, y, { align: 'right' });

    y += 4.3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(117, 110, 102);
    doc.text(item.detail, margin + 3, y);

    y += 3;
    doc.setDrawColor(235, 231, 224);
    doc.setLineWidth(0.2);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  });

  // Totals block
  y += 4;
  const totalsX = pageWidth - margin - 72;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(87, 82, 76);
  doc.text('Subtotal (before tax)', totalsX, y);
  doc.setFont('courier', 'normal');
  doc.text(formatCurrency(price.subtotalBeforeTax), pageWidth - margin - 3, y, { align: 'right' });

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(`Estimated Tax (${Math.round(price.taxRate * 100)}%)`, totalsX, y);
  doc.setFont('courier', 'normal');
  doc.text(formatCurrency(price.taxAmount), pageWidth - margin - 3, y, { align: 'right' });

  y += 8;
  doc.setDrawColor(28, 25, 23);
  doc.setLineWidth(0.6);
  doc.line(totalsX, y - 4, pageWidth - margin, y - 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(28, 25, 23);
  doc.text('Estimated Total', totalsX, y + 2);
  doc.setFont('courier', 'bold');
  doc.text(formatCurrency(price.total), pageWidth - margin - 3, y + 2, { align: 'right' });

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(117, 110, 102);
  doc.text(
    `Effective rate: ${formatCurrency(price.effectiveUnitPrice)} per complete suite`,
    pageWidth - margin - 3,
    y,
    { align: 'right' }
  );

  // Notes section
  if (customer.notes.trim()) {
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(143, 111, 56);
    doc.text('PERSONALIZATION & NOTES', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(87, 82, 76);
    doc.text(customer.notes.trim(), margin, y, { maxWidth: contentWidth });
    y += 12;
  }

  // Terms footer
  const footerY = 264;
  doc.setDrawColor(228, 224, 216);
  doc.setLineWidth(0.35);
  doc.line(margin, footerY - 6, pageWidth - margin, footerY - 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(117, 110, 102);
  doc.text(
    'This is an instant browser-generated estimate. Final artwork proofs, paper dye lots, and exact shipping are confirmed by the VOWELLE concierge before production begins.',
    margin,
    footerY,
    { maxWidth: contentWidth }
  );
  doc.text(
    `${BUSINESS_CONFIG.studioAddress}  ·  ${BUSINESS_CONFIG.supportEmail}  ·  ${BUSINESS_CONFIG.displayPhone}`,
    margin,
    footerY + 10
  );
  doc.text(`WhatsApp Concierge: +${BUSINESS_CONFIG.ownerWhatsApp}`, pageWidth - margin, footerY + 10, {
    align: 'right',
  });

  const filename = `VOWELLE-Quotation-${quoteId}.pdf`;
  doc.save(filename);
  return filename;
}
