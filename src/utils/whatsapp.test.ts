import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUE, getSuiteBySlug } from './catalogue';
import { calculatePrice, createDefaultCustomization } from './pricing';
import {
  buildMailtoUrl,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  hasValidationErrors,
  validateOrderForm,
} from './whatsapp';

test('validateOrderForm catches empty required fields and passes valid details', () => {
  const suite = getSuiteBySlug('celine-arch', CATALOGUE)!;
  const custom = createDefaultCustomization(suite, 100);

  const emptyErrors = validateOrderForm(
    { fullName: '', phone: '12', email: 'bad', city: '', deliveryAddress: '', notes: '' },
    custom
  );
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.city);

  const validErrors = validateOrderForm(
    {
      fullName: 'Clara Bennett',
      phone: '+1 555 234 5678',
      email: 'clara@example.com',
      city: 'Boston',
      deliveryAddress: '18 Beacon St',
      notes: 'Include gold calligraphed return address',
    },
    custom
  );
  assert.equal(hasValidationErrors(validErrors), false);
});

test('buildWhatsAppUrl encodes design, quantity, customer details, and total', () => {
  const suite = getSuiteBySlug('eliza-botanical', CATALOGUE)!;
  const custom = createDefaultCustomization(suite, 120);
  const price = calculatePrice(suite, custom);

  const message = buildWhatsAppMessage({
    quoteId: 'VW-261223-0042',
    suite,
    customization: custom,
    customer: {
      fullName: 'Clara Bennett',
      phone: '+1 555 234 5678',
      email: 'clara@example.com',
      city: 'Boston',
      deliveryAddress: '',
      notes: 'Outdoor ceremony',
    },
    price,
  });

  assert.ok(message.includes('VW-261223-0042'));
  assert.ok(message.includes('Eliza Botanical Wrap'));
  assert.ok(message.includes('120 suites'));
  assert.ok(message.includes('Clara Bennett'));

  const url = buildWhatsAppUrl(message, '+1 (555) 019-2834');
  assert.ok(url.startsWith('https://wa.me/15550192834?text='));
  assert.ok(url.includes(encodeURIComponent('VW-261223-0042')));
});

test('buildMailtoUrl formats recipient and encoded subject', () => {
  const mailto = buildMailtoUrl('Sample Box Request');
  assert.ok(mailto.startsWith('mailto:'));
  assert.ok(mailto.includes('Sample%20Box%20Request'));
});
