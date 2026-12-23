import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUE, getSuiteBySlug } from './catalogue';
import {
  calculatePrice,
  clampQuantity,
  createDefaultCustomization,
  getVolumeDiscountPercent,
} from './pricing';
import { BUSINESS_CONFIG } from '../config/business';

test('volume discount tiers apply accurately', () => {
  assert.equal(getVolumeDiscountPercent(50), 0);
  assert.equal(getVolumeDiscountPercent(75), 4);
  assert.equal(getVolumeDiscountPercent(100), 8);
  assert.equal(getVolumeDiscountPercent(150), 12);
  assert.equal(getVolumeDiscountPercent(250), 18);
});

test('clampQuantity enforces minimum and maximum bounds', () => {
  assert.equal(clampQuantity(10, 30), 30);
  assert.equal(clampQuantity(5000, 30), BUSINESS_CONFIG.maxQuantity);
  assert.equal(clampQuantity(124.6, 30), 125);
});

test('calculatePrice includes setup fee, volume discount, and free shipping threshold', () => {
  const suite = getSuiteBySlug('celine-arch', CATALOGUE);
  assert.ok(suite);

  const custom = createDefaultCustomization(suite, 150);
  custom.printMethod = 'letterpress-foil';
  custom.rushProduction = true;
  custom.digitalSaveTheDate = true;

  const breakdown = calculatePrice(suite, custom);
  assert.equal(breakdown.quantity, 150);
  assert.equal(breakdown.discountPercent, 12);
  assert.equal(breakdown.setupFee, 210);
  assert.equal(breakdown.rushFee, BUSINESS_CONFIG.rushProductionFee);
  assert.equal(breakdown.shippingFee, 0);
  assert.ok(breakdown.total > breakdown.subtotalBeforeTax);
  assert.equal(breakdown.estimatedDispatchDays, BUSINESS_CONFIG.rushLeadDays);
});

test('calculatePrice does not double-charge deckle edges when handmade-deckle paper is chosen', () => {
  const suite = getSuiteBySlug('margaux-deckle', CATALOGUE);
  assert.ok(suite);

  const custom = createDefaultCustomization(suite, 50);
  custom.paperStock = 'handmade-deckle';
  custom.deckleEdges = true;
  const breakdown = calculatePrice(suite, custom);
  const deckleLine = breakdown.lineItems.find((item) => item.id === 'deckle');
  assert.equal(deckleLine, undefined);
});
