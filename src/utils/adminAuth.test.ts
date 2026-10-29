import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAuthorizedAdmin,
  validateCouponData,
  validateProductData,
  AUTHORIZED_ADMIN_EMAIL
} from './adminAuth';

test('isAuthorizedAdmin only allows notyet2721@gmail.com', () => {
  assert.equal(isAuthorizedAdmin('notyet2721@gmail.com'), true);
  assert.equal(isAuthorizedAdmin('NOTYET2721@GMAIL.COM'), true);
  assert.equal(isAuthorizedAdmin('  notyet2721@gmail.com  '), true);

  // Other users must be strictly rejected
  assert.equal(isAuthorizedAdmin('hacker@gmail.com'), false);
  assert.equal(isAuthorizedAdmin('admin@xyrone.pk'), false);
  assert.equal(isAuthorizedAdmin(null), false);
  assert.equal(isAuthorizedAdmin(undefined), false);
  assert.equal(isAuthorizedAdmin(''), false);
});

test('validateCouponData validates code format and percentage', () => {
  const valid = validateCouponData('EID30', 30);
  assert.equal(valid.isValid, true);

  const shortCode = validateCouponData('E', 20);
  assert.equal(shortCode.isValid, false);

  const invalidChars = validateCouponData('EID 30!', 20);
  assert.equal(invalidChars.isValid, false);

  const highDiscount = validateCouponData('FREE100', 100);
  assert.equal(highDiscount.isValid, false);

  const zeroDiscount = validateCouponData('ZERO', 0);
  assert.equal(zeroDiscount.isValid, false);
});

test('validateProductData validates required fields', () => {
  const valid = validateProductData({
    name: 'Sultan Amber Extrait',
    price: 7500,
    category: 'unisex',
    image: '/test.jpg'
  });
  assert.equal(valid.isValid, true);

  const missingName = validateProductData({
    price: 7500,
    category: 'unisex',
    image: '/test.jpg'
  });
  assert.equal(missingName.isValid, false);

  const invalidPrice = validateProductData({
    name: 'Test',
    price: 0,
    category: 'unisex',
    image: '/test.jpg'
  });
  assert.equal(invalidPrice.isValid, false);

  const invalidCat = validateProductData({
    name: 'Test',
    price: 5000,
    category: 'invalid' as any,
    image: '/test.jpg'
  });
  assert.equal(invalidCat.isValid, false);
});
