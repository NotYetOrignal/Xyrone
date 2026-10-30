import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTier,
  getNextTierProgress,
  calculatePointsEarned,
  calculatePointsDiscount,
  getMaxRedeemablePoints,
  calculatePendingPoints,
  calculateSpendableBalance
} from './loyaltyUtils';

test('calculateTier assigns correct tier based on lifetime points', () => {
  assert.equal(calculateTier(0), 'Ambre Noir');
  assert.equal(calculateTier(150), 'Ambre Noir');
  assert.equal(calculateTier(299), 'Ambre Noir');
  assert.equal(calculateTier(300), 'Santal Royal');
  assert.equal(calculateTier(750), 'Santal Royal');
  assert.equal(calculateTier(999), 'Santal Royal');
  assert.equal(calculateTier(1000), 'Oud Majestueux');
  assert.equal(calculateTier(2500), 'Oud Majestueux');
});

test('getNextTierProgress calculates accurate remaining points and percentage', () => {
  const bronzeProgress = getNextTierProgress(150);
  assert.equal(bronzeProgress.nextTier, 'Santal Royal');
  assert.equal(bronzeProgress.pointsNeeded, 150);
  assert.equal(bronzeProgress.progressPercent, 50);

  const silverProgress = getNextTierProgress(650);
  assert.equal(silverProgress.nextTier, 'Oud Majestueux');
  assert.equal(silverProgress.pointsNeeded, 350);
  assert.equal(silverProgress.progressPercent, 50);

  const maxProgress = getNextTierProgress(1200);
  assert.equal(maxProgress.nextTier, null);
  assert.equal(maxProgress.pointsNeeded, 0);
  assert.equal(maxProgress.progressPercent, 100);
});

test('calculatePointsEarned applies tier multipliers', () => {
  // PKR 5,000 subtotal -> 100 base points
  assert.equal(calculatePointsEarned(5000, 'Ambre Noir'), 100);
  // 1.25x for Santal Royal -> 125 points
  assert.equal(calculatePointsEarned(5000, 'Santal Royal'), 125);
  // 1.5x for Oud Majestueux -> 150 points
  assert.equal(calculatePointsEarned(5000, 'Oud Majestueux'), 150);
});

test('calculatePointsDiscount converts points at 2.5 PKR per point', () => {
  assert.equal(calculatePointsDiscount(100), 250);
  assert.equal(calculatePointsDiscount(200), 500);
  assert.equal(calculatePointsDiscount(400), 1000);
  assert.equal(calculatePointsDiscount(0), 0);
});

test('getMaxRedeemablePoints caps redemption to 50% order value and rounds in steps of 50', () => {
  // User has 500 points, subtotal is PKR 2,000.
  // 50% of 2000 is 1000 PKR -> max 400 points
  assert.equal(getMaxRedeemablePoints(500, 2000), 400);

  // User has 100 points, subtotal is 5000 PKR.
  // 100 points = 250 PKR < 2500 PKR -> full 100 points allowed
  assert.equal(getMaxRedeemablePoints(100, 5000), 100);

  // User has only 30 points -> below 50 minimum
  assert.equal(getMaxRedeemablePoints(30, 5000), 0);
});

test('calculatePendingPoints correctly sums only pending earn transactions', () => {
  const transactions = [
    { type: 'welcome_bonus', status: 'confirmed', points: 100 },
    { type: 'earn', status: 'pending', points: 150 },
    { type: 'earn', status: 'pending', points: 75 },
    { type: 'earn', status: 'confirmed', points: 200 },
    { type: 'earn', status: 'cancelled', points: 120 },
    { type: 'redeem', status: 'confirmed', points: -100 }
  ];

  // Pending earn: 150 + 75 = 225
  assert.equal(calculatePendingPoints(transactions), 225);
});

test('calculateSpendableBalance excludes cancelled orders and deducts reversals', () => {
  const transactions = [
    { type: 'welcome_bonus', status: 'confirmed', points: 100 },
    { type: 'earn', status: 'confirmed', points: 150 },
    { type: 'earn', status: 'cancelled', points: 200 }, // Ignored!
    { type: 'reversal', status: 'confirmed', points: -50 } // Revoked
  ];

  // 100 + 150 - 50 = 200
  assert.equal(calculateSpendableBalance(0, transactions), 200);
});

