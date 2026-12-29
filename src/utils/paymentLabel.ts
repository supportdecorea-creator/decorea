import { Order } from '../types';

/**
 * Resolves a clean customer/admin payment method label showing the ACTUAL method used
 * (UPI, Card, Net Banking, Wallet, Cash on Delivery) without exposing the gateway brand name.
 */
export function getPaymentMethodLabel(
  order: Pick<Order, 'paymentMethod' | 'paymentStatus' | 'notes'> | null | undefined
): string {
  if (!order) return 'Online Payment';
  if (order.paymentMethod === 'cod') return 'Cash on Delivery';

  const note = (order.notes || '').toUpperCase();
  const match = note.match(/PAID ONLINE\s*\(([^)]+)\)/i);
  if (match && match[1]) {
    const raw = match[1].trim().toUpperCase();
    if (raw === 'UPI') return 'UPI';
    if (raw === 'CARD') return 'Card';
    if (raw === 'NETBANKING') return 'Net Banking';
    if (raw === 'WALLET') return 'Wallet';
    if (raw === 'EMI') return 'EMI';
    if (raw === 'PAYLATER') return 'Pay Later';
    return raw.charAt(0) + raw.slice(1).toLowerCase();
  }

  const pm = String(order.paymentMethod || '').toLowerCase();
  if (pm === 'upi') return 'UPI';
  if (pm === 'card') return 'Card';
  return 'Online Payment';
}

export function getPaidViaLabel(
  order: Pick<Order, 'paymentMethod' | 'paymentStatus' | 'notes'> | null | undefined
): string {
  if (!order) return 'Online Payment';
  if (order.paymentMethod === 'cod') return 'Cash on Delivery';
  const method = getPaymentMethodLabel(order);
  return order.paymentStatus === 'paid'
    ? `Paid via ${method}`
    : `${method} (${order.paymentStatus || 'pending'})`;
}
