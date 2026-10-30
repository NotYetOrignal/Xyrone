export type LoyaltyTier = 'Ambre Noir' | 'Santal Royal' | 'Oud Majestueux';

export interface TierInfo {
  name: LoyaltyTier;
  minPoints: number;
  multiplier: number;
  perks: string[];
  badgeColor: string;
}

export const TIER_CONFIG: Record<LoyaltyTier, TierInfo> = {
  'Ambre Noir': {
    name: 'Ambre Noir',
    minPoints: 0,
    multiplier: 1.0,
    perks: ['1x Point Multiplier (1 pt per 50 PKR)', 'Welcome 100 Points Gift', 'Online Order Tracking'],
    badgeColor: 'border-zinc-700 bg-zinc-900 text-zinc-300'
  },
  'Santal Royal': {
    name: 'Santal Royal',
    minPoints: 300,
    multiplier: 1.25,
    perks: ['1.25x Points Multiplier', 'Complimentary 2ml Deluxe Extrait Sample', 'Exclusive Eid Early Access'],
    badgeColor: 'border-amber-500/50 bg-amber-950/40 text-amber-300'
  },
  'Oud Majestueux': {
    name: 'Oud Majestueux',
    minPoints: 1000,
    multiplier: 1.5,
    perks: ['1.5x Points Multiplier', 'Free Priority Express Shipping', 'Private Flacon Pre-Release Invitations', 'Dedicated Atelier Concierge'],
    badgeColor: 'border-yellow-400 bg-yellow-950/60 text-yellow-200'
  }
};

/**
 * Calculates current tier based on lifetime points
 */
export function calculateTier(lifetimePoints: number): LoyaltyTier {
  if (lifetimePoints >= 1000) return 'Oud Majestueux';
  if (lifetimePoints >= 300) return 'Santal Royal';
  return 'Ambre Noir';
}

/**
 * Calculates points needed to reach the next tier
 */
export function getNextTierProgress(lifetimePoints: number): {
  nextTier: LoyaltyTier | null;
  pointsNeeded: number;
  progressPercent: number;
} {
  if (lifetimePoints >= 1000) {
    return { nextTier: null, pointsNeeded: 0, progressPercent: 100 };
  }
  if (lifetimePoints >= 300) {
    const pointsNeeded = Math.max(0, 1000 - lifetimePoints);
    const progressPercent = Math.min(100, Math.round(((lifetimePoints - 300) / 700) * 100));
    return { nextTier: 'Oud Majestueux', pointsNeeded, progressPercent };
  }
  const pointsNeeded = Math.max(0, 300 - lifetimePoints);
  const progressPercent = Math.min(100, Math.round((lifetimePoints / 300) * 100));
  return { nextTier: 'Santal Royal', pointsNeeded, progressPercent };
}

/**
 * Calculates points earned from order PKR subtotal based on tier multiplier
 * Base rate: 1 point per PKR 50 spent
 */
export function calculatePointsEarned(subtotalPKR: number, tier: LoyaltyTier = 'Ambre Noir'): number {
  if (subtotalPKR <= 0) return 0;
  const basePoints = Math.floor(subtotalPKR / 50);
  const multiplier = TIER_CONFIG[tier]?.multiplier || 1.0;
  return Math.max(1, Math.round(basePoints * multiplier));
}

/**
 * Converts points to PKR discount (100 points = PKR 250 discount, i.e. 2.5 PKR per point)
 */
export function calculatePointsDiscount(points: number): number {
  if (points <= 0) return 0;
  // Blocks of 50 or 100 points, each point = 2.5 PKR
  return Math.round(points * 2.5);
}

export const calculatePointsValuePKR = calculatePointsDiscount;

/**
 * Determines maximum allowable points to redeem on an order
 * User cannot redeem more than 50% of order subtotal in points
 */
export function getMaxRedeemablePoints(availablePoints: number, subtotalPKR: number): number {
  if (availablePoints < 50 || subtotalPKR <= 0) return 0;
  const maxDiscountAllowed = subtotalPKR * 0.5;
  const maxPointsAllowedByTotal = Math.floor(maxDiscountAllowed / 2.5);
  const cappedPoints = Math.min(availablePoints, maxPointsAllowedByTotal);
  // Round down to nearest 50 points
  return Math.floor(cappedPoints / 50) * 50;
}

export const calculateMaxRedeemablePoints = getMaxRedeemablePoints;

/**
 * Returns tier multiplier
 */
export function calculateTierMultiplier(tier: LoyaltyTier): number {
  return TIER_CONFIG[tier]?.multiplier || 1.0;
}

/**
 * Formatted next tier helper for profile UI
 */
export function calculateNextTierThreshold(lifetimePoints: number) {
  const progress = getNextTierProgress(lifetimePoints);
  if (!progress.nextTier) return null;
  return {
    nextTier: progress.nextTier,
    neededPoints: progress.pointsNeeded,
    progressPercent: progress.progressPercent
  };
}

/**
 * Calculates sum of pending points awaiting order dispatch/delivery
 */
export function calculatePendingPoints(transactions: { type: string; status?: string; points: number }[]): number {
  if (!Array.isArray(transactions)) return 0;
  return transactions
    .filter((tx) => tx.type === 'earn' && tx.status === 'pending')
    .reduce((sum, tx) => sum + Math.max(0, tx.points), 0);
}

/**
 * Calculates net valid points preventing exploitation
 */
export function calculateSpendableBalance(
  basePoints: number,
  transactions: { type: string; status?: string; points: number }[]
): number {
  if (!Array.isArray(transactions) || transactions.length === 0) return Math.max(0, basePoints);
  // Total confirmed points = welcome bonus + confirmed earn - redemptions - reversals
  let balance = 0;
  for (const tx of transactions) {
    if (tx.status === 'cancelled') continue;
    if (tx.type === 'welcome_bonus' || (tx.type === 'earn' && tx.status !== 'cancelled') || tx.type === 'redeem' || tx.type === 'reversal') {
      balance += tx.points;
    }
  }
  return Math.max(0, balance);
}
