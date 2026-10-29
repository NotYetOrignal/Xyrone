import { CompletedOrder } from '../context/ShopContext';
import { formatPKR } from './cartCalculations';

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePasswordStrength(password: string): { isValid: boolean; score: number } {
  if (!password || password.length < 6) {
    return { isValid: false, score: 0 };
  }

  let score = 1;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password) && /[a-zA-Z]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password) || (password.length >= 12 && /[A-Z]/.test(password))) score++;

  return {
    isValid: true,
    score: Math.min(score, 4)
  };
}

export function generateOrderConfirmationEmail(order: CompletedOrder): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Order Confirmation #${order.orderId} - Xyrone Haute Parfumerie`;
  const formattedTotal = formatPKR(order.totals.finalTotal);
  const itemsList = order.items
    .map((item) => `${item.quantity}x ${item.name} (${item.volume}) - ${formatPKR(item.price * item.quantity)}`)
    .join('\n');

  const text = `
XYRONE HAUTE PARFUMERIE
Order Confirmation #${order.orderId}

Dear ${order.fullName},

Thank you for your order with Xyrone. Your bespoke flacons are being hand-prepared.

Order Details:
Order Number: ${order.orderId}
Payment Method: ${order.paymentMethod.toUpperCase()}
Shipping Address: ${order.address}, ${order.city}
Phone: ${order.phone}

Items Ordered:
${itemsList}

Total Amount Due: ${formattedTotal}

For instant courier dispatch tracking, contact our Pakistan concierge atelier.
`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #121212; color: #f5f5f5; padding: 24px; border: 1px solid #333;">
      <h1 style="color: #d4af37; font-family: serif; letter-spacing: 2px;">XYRONE</h1>
      <p style="font-size: 14px;">Order Confirmation <strong>#${order.orderId}</strong></p>
      <p>Dear <strong>${order.fullName}</strong>,</p>
      <p>Thank you for choosing Xyrone. Your order of <strong>${formattedTotal}</strong> has been received and confirmed.</p>
      <p>Destination: ${order.address}, ${order.city}</p>
    </div>
  `;

  return { subject, html, text };
}
