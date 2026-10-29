import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPKR,
  calculateCartTotals,
  validatePakistaniPhone,
  generateOrderId,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  CartItem
} from './cartCalculations';

test('formatPKR formats amounts correctly with PKR prefix', () => {
  assert.equal(formatPKR(0), 'PKR 0');
  assert.equal(formatPKR(4999), 'PKR 4,999');
  assert.equal(formatPKR(12500), 'PKR 12,500');
  assert.equal(formatPKR(6850.4), 'PKR 6,850');
});

test('calculateCartTotals handles empty cart', () => {
  const totals = calculateCartTotals([], 0);
  assert.equal(totals.subtotal, 0);
  assert.equal(totals.discountAmount, 0);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.finalTotal, 0);
  assert.equal(totals.isFreeShipping, true);
});

test('calculateCartTotals computes shipping fee when below free threshold', () => {
  const items: CartItem[] = [
    {
      id: 'item-1',
      name: 'Sample Perfume',
      price: 3500,
      image: '/test.jpg',
      volume: '50ml',
      category: 'men',
      quantity: 1
    }
  ];
  const totals = calculateCartTotals(items, 0);
  assert.equal(totals.subtotal, 3500);
  assert.equal(totals.shippingFee, STANDARD_SHIPPING_FEE);
  assert.equal(totals.finalTotal, 3500 + STANDARD_SHIPPING_FEE);
  assert.equal(totals.isFreeShipping, false);
  assert.equal(totals.amountNeededForFreeShipping, 500);
});

test('calculateCartTotals grants free shipping when above 4000 PKR threshold', () => {
  const items: CartItem[] = [
    {
      id: 'item-1',
      name: 'Velvet Oud',
      price: 6850,
      image: '/test.jpg',
      volume: '100ml',
      category: 'unisex',
      quantity: 1
    }
  ];
  const totals = calculateCartTotals(items, 0);
  assert.equal(totals.subtotal, 6850);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.isFreeShipping, true);
  assert.equal(totals.finalTotal, 6850);
});

test('calculateCartTotals applies promo code discount percentage', () => {
  const items: CartItem[] = [
    {
      id: 'item-1',
      name: 'Velvet Oud',
      price: 5000,
      image: '/test.jpg',
      volume: '100ml',
      category: 'unisex',
      quantity: 2
    }
  ];
  // Subtotal = 10,000, 20% discount = 2000 => 8000 remaining, shipping free
  const totals = calculateCartTotals(items, 20);
  assert.equal(totals.subtotal, 10000);
  assert.equal(totals.discountPercent, 20);
  assert.equal(totals.discountAmount, 2000);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.finalTotal, 8000);
});

test('validatePakistaniPhone correctly accepts standard Pakistan mobile formats', () => {
  assert.equal(validatePakistaniPhone('03001234567'), true);
  assert.equal(validatePakistaniPhone('+923001234567'), true);
  assert.equal(validatePakistaniPhone('+92 300 1234567'), true);
  assert.equal(validatePakistaniPhone('0321-9876543'), true);
  assert.equal(validatePakistaniPhone('3012345678'), true);

  // Invalid formats
  assert.equal(validatePakistaniPhone('12345'), false);
  assert.equal(validatePakistaniPhone('04231234567'), false); // Landline not mobile
  assert.equal(validatePakistaniPhone('02001234567'), false);
  assert.equal(validatePakistaniPhone(''), false);
});

test('generateOrderId creates valid XY prefix code', () => {
  const id = generateOrderId();
  assert.match(id, /^XYR-\d{5}$/);
});
