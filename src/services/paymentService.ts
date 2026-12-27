/**
 * Razorpay online payments (UPI, cards, netbanking, wallets).
 * The order is created and the payment verified on our server (server.ts) - the secret key never
 * reaches the browser, and a payment only counts once the server has confirmed it with Razorpay.
 */
declare global {
  interface Window {
    Razorpay?: any;
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay]');
    const script = existing || document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.dataset.razorpay = '1';
    script.onload = () => resolve(!!window.Razorpay);
    script.onerror = () => resolve(false);
    if (!existing) document.body.appendChild(script);
  });
}

export interface PaymentConfig {
  enabled: boolean;
  keyId: string;
  mode: 'test' | 'live';
  error?: string;
  check?: {
    keyIdFound?: boolean;
    keyIdLooksRight?: boolean;
    secretFound?: boolean;
    secretLengthOk?: boolean;
    similarNames?: string[];
  };
}

const API_BASE = (((import.meta as any).env?.VITE_API_URL as string) || '').trim().replace(/\/+$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

export async function getPaymentConfig(): Promise<PaymentConfig> {
  try {
    const res = await fetch(apiUrl('/api/razorpay/config'), { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) return await res.json();
    return {
      enabled: false,
      keyId: '',
      mode: 'live',
      error: res.ok
        ? 'Payment API returned HTML instead of JSON (Netlify Functions not deployed).'
        : `Payment API returned HTTP ${res.status}.`,
    };
  } catch {
    return { enabled: false, keyId: '', mode: 'live', error: 'Could not reach /api/razorpay/config.' };
  }
}

export interface RazorpayPaymentSuccessData {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifiedPayment {
  paymentId: string;
  orderId: string;
  method?: string;
  amount?: number;
}

/**
 * Opens Razorpay Checkout. Calls onSuccess only after our server has verified the payment.
 */
export async function processRazorpayCheckout({
  amount,
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onFailure,
  onDismiss,
}: {
  amount: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (payment: VerifiedPayment) => void;
  onFailure: (errorMsg: string) => void;
  onDismiss?: () => void;
}): Promise<void> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    onFailure('Could not load the payment window. Check your internet connection and try again.');
    return;
  }

  let order: { success: boolean; order_id?: string; orderId?: string; amount?: number; currency?: string; keyId?: string; error?: string };
  const amountRupees = Number(amount.toFixed(2));
  if (!Number.isFinite(amountRupees) || amountRupees < 1) {
    onFailure('Order amount must be at least ₹1 for online payment.');
    return;
  }
  try {
    // Send plain rupee total; the backend converts rupees -> paise (x100) exactly once.
    const res = await fetch(apiUrl('/api/razorpay/create-order'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amountRupees, currency: 'INR', receipt: orderNumber }),
    });
    order = await res.json();
  } catch {
    order = { success: false, error: 'Could not reach the payment server. Please try again.' };
  }
  const serverOrderId = order.order_id || order.orderId;
  if (!order.success || !serverOrderId || !order.keyId) {
    onFailure(order.error || 'Could not start the payment.');
    return;
  }

  const logo = window.location.protocol === 'https:' ? `${window.location.origin}/decorea-logo.png` : undefined;
  const phone = customerPhone.replace(/\D/g, '').slice(-10);

  const options = {
    key: order.keyId,
    order_id: serverOrderId,
    amount: order.amount,
    currency: order.currency || 'INR',
    name: 'DeCorea',
    description: `Order ${orderNumber}`,
    ...(logo ? { image: logo } : {}),
    prefill: { name: customerName, email: customerEmail, contact: phone },
    notes: { order_number: orderNumber },
    theme: { color: '#1E2B3A' },
    // UPI and cards shown first; netbanking and wallets stay available below
    config: {
      display: {
        blocks: {
          pref: { name: 'Pay using UPI or Card', instruments: [{ method: 'upi' }, { method: 'card' }] },
        },
        sequence: ['block.pref'],
        preferences: { show_default_blocks: true },
        // Hide UPI QR codes unless using live keys
        ...(!order.keyId.startsWith('rzp_live_') ? { hide: [{ method: 'upi', flows: ['qr'] }] } : {}),
      },
    },
    retry: { enabled: true, max_count: 3 },
    handler: async (response: RazorpayPaymentSuccessData) => {
      try {
        const res = await fetch(apiUrl('/api/razorpay/verify-payment'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(response),
        });
        const data = await res.json();
        if (res.ok && data.verified) {
          onSuccess({ paymentId: response.razorpay_payment_id, orderId: response.razorpay_order_id, method: data.method, amount: data.amount });
        } else {
          onFailure(
            `${data.error || 'We could not confirm your payment'}. If money was deducted, contact us with payment ID ${response.razorpay_payment_id}.`
          );
        }
      } catch {
        onFailure(`We could not confirm your payment. If money was deducted, contact us with payment ID ${response.razorpay_payment_id}.`);
      }
    },
    modal: {
      ondismiss: () => (onDismiss ? onDismiss() : onFailure('Payment was cancelled')),
      confirm_close: true,
    },
  };

  let lastFailureMsg = '';
  try {
    const rzp = new window.Razorpay({
      ...options,
      modal: {
        ondismiss: () =>
          lastFailureMsg
            ? onFailure(lastFailureMsg)
            : onDismiss
            ? onDismiss()
            : onFailure('Payment was cancelled'),
        confirm_close: true,
      },
    });
    rzp.on('payment.failed', (resp: any) => {
      const desc = resp?.error?.description || resp?.error?.reason || 'Payment failed';
      lastFailureMsg = `Payment failed: ${desc}`;
    });
    rzp.open();
  } catch (err: any) {
    onFailure(err?.message || 'Could not open the payment window');
  }
}
