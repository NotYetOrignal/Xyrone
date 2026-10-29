import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmail,
  validatePasswordStrength,
  generateOrderConfirmationEmail
} from './authUtils';
import { CompletedOrder } from '../context/ShopContext';

test('validateEmail correctly validates standard email formats', () => {
  assert.equal(validateEmail('notyet2721@gmail.com'), true);
  assert.equal(validateEmail('customer@xyrone.pk'), true);
  assert.equal(validateEmail('name.surname+tag@domain.co.uk'), true);

  // Invalid formats
  assert.equal(validateEmail('invalid'), false);
  assert.equal(validateEmail('invalid@'), false);
  assert.equal(validateEmail('@domain.com'), false);
  assert.equal(validateEmail('user@domain'), false);
  assert.equal(validateEmail(''), false);
});

test('validatePasswordStrength checks length and score', () => {
  const short = validatePasswordStrength('12345');
  assert.equal(short.isValid, false);

  const validGood = validatePasswordStrength('secret12');
  assert.equal(validGood.isValid, true);
  assert.ok(validGood.score >= 2);

  const strong = validatePasswordStrength('XyroneLuxury2026!');
  assert.equal(strong.isValid, true);
  assert.equal(strong.score, 4);
});

test('generateOrderConfirmationEmail outputs well-formed subject, html, and text', () => {
  const mockOrder: CompletedOrder = {
    orderId: 'XY-89412',
    fullName: 'Hamza Tariq',
    email: 'hamza@example.com',
    phone: '0300 1234567',
    city: 'Lahore',
    address: 'Gulberg III',
    paymentMethod: 'cod',
    items: [
      {
        id: 'xy-01',
        name: 'Aurelian Royal Amber Extrait',
        price: 6850,
        image: '/test.jpg',
        volume: '100ml',
        category: 'unisex',
        quantity: 1
      }
    ],
    totals: {
      subtotal: 6850,
      discountPercent: 20,
      discountAmount: 1370,
      shippingFee: 0,
      isFreeShipping: true,
      amountNeededForFreeShipping: 0,
      finalTotal: 5480
    },
    timestamp: new Date().toISOString()
  };

  const email = generateOrderConfirmationEmail(mockOrder);
  assert.match(email.subject, /XY-89412/);
  assert.match(email.html, /XYRONE/);
  assert.match(email.html, /Hamza Tariq/);
  assert.match(email.html, /PKR 5,480/);
  assert.match(email.text, /XY-89412/);
});
