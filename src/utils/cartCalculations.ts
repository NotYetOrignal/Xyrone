export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  volume: string;
  category: string;
  quantity: number;
}

export interface CartTotals {
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  shippingFee: number;
  isFreeShipping: boolean;
  amountNeededForFreeShipping: number;
  finalTotal: number;
}

export const FREE_SHIPPING_THRESHOLD = 4000;
export const STANDARD_SHIPPING_FEE = 250;

/**
 * Format currency in Pakistani Rupees (PKR)
 */
export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

/**
 * Calculates cart subtotal, discount, shipping fee, and grand total
 */
export function calculateCartTotals(
  cart: CartItem[],
  discountPercent = 0,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
  standardShippingFee = STANDARD_SHIPPING_FEE
): CartTotals {
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  // Calculate voucher discount
  const validDiscountPercent = Math.max(0, Math.min(90, discountPercent));
  const discountAmount = Math.round((subtotal * validDiscountPercent) / 100);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  // Free shipping check over configured threshold
  const isFreeShipping = discountedSubtotal >= freeShippingThreshold || cart.length === 0;
  const shippingFee = cart.length === 0 ? 0 : (isFreeShipping ? 0 : standardShippingFee);
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - discountedSubtotal);

  const finalTotal = discountedSubtotal + shippingFee;

  return {
    subtotal,
    discountPercent: validDiscountPercent,
    discountAmount,
    shippingFee,
    isFreeShipping,
    amountNeededForFreeShipping,
    finalTotal
  };
}

/**
 * Validates Pakistani phone number (e.g. 03001234567 or +923001234567)
 */
export function validatePakistaniPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  return /^((\+92)|(0092)|(92)|(0))?3[0-9]{9}$/.test(cleaned);
}

/**
 * Generates official looking Pakistani order reference number (e.g. XYR-84920)
 */
export function generateOrderId(): string {
  const randomPart = Math.floor(10000 + Math.random() * 90000);
  return `XYR-${randomPart}`;
}
