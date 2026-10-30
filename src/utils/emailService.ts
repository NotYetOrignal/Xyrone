import { CompletedOrder } from '../context/ShopContext';

export interface EmailDispatchResult {
  success: boolean;
  messageId?: string;
  recipient?: string;
  previewUrl?: string | null;
  provider?: string;
  warning?: string;
  error?: string;
}

/**
 * Dispatches an authentic transactional email with full luxury invoice
 * to the customer's real email address via the backend proxy.
 */
export async function sendOrderConfirmationEmail(order: CompletedOrder): Promise<EmailDispatchResult> {
  try {
    const response = await fetch('/api/send-order-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId: order.orderId,
        fullName: order.fullName,
        email: order.email,
        phone: order.phone,
        city: order.city,
        address: order.address,
        paymentMethod: order.paymentMethod,
        items: order.items,
        totals: order.totals,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errData.error || `Server responded with status ${response.status}`,
      };
    }

    const data = await response.json();
    return {
      success: true,
      messageId: data.messageId,
      recipient: data.recipient,
      previewUrl: data.previewUrl,
      provider: data.provider,
      warning: data.warning,
    };
  } catch (error: any) {
    console.warn('Network error while requesting order email dispatch:', error);
    return {
      success: false,
      error: error?.message || 'Network error while dispatching order email',
    };
  }
}
