import { Product } from '../data/products';

export const AUTHORIZED_ADMIN_EMAIL = 'notyet2721@gmail.com';

/**
 * Checks if the given email has master administrative privileges
 */
export function isAuthorizedAdmin(email: string | null | undefined): boolean {
  if (!email || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
}

/**
 * Validates new coupon before creating
 */
export function validateCouponData(
  code: string,
  discountPercent: number
): { isValid: boolean; message?: string } {
  const cleanedCode = code.trim().toUpperCase();
  if (!cleanedCode || cleanedCode.length < 3) {
    return { isValid: false, message: 'Coupon code must be at least 3 characters' };
  }
  if (!/^[A-Z0-9_\-]+$/.test(cleanedCode)) {
    return { isValid: false, message: 'Coupon code can only contain letters, numbers, and dashes' };
  }
  if (isNaN(discountPercent) || discountPercent <= 0 || discountPercent > 90) {
    return { isValid: false, message: 'Discount must be between 1% and 90%' };
  }
  return { isValid: true };
}

/**
 * Validates new product data
 */
export function validateProductData(product: Partial<Product>): { isValid: boolean; message?: string } {
  if (!product.name || product.name.trim().length < 3) {
    return { isValid: false, message: 'Perfume name must be at least 3 characters' };
  }
  if (!product.price || product.price <= 0) {
    return { isValid: false, message: 'Price must be greater than PKR 0' };
  }
  if (!product.category || !['men', 'women', 'unisex', 'gifts'].includes(product.category)) {
    return { isValid: false, message: 'Valid category (men, women, unisex, gifts) is required' };
  }
  if (!product.image || product.image.trim().length < 3) {
    return { isValid: false, message: 'A product flacon image is required' };
  }
  return { isValid: true };
}
