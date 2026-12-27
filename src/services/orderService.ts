import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, auth, withTimeout } from '../config/firebase';
import { Order, OrderStatus, PaymentStatus } from '../types';
import { deductProductStock } from './productService';

const ORDERS_STORAGE_KEY = 'decorea_orders_db_v1';
const ORDERS_COLLECTION = 'orders';

const syncOrderToCloud = async (order: Order): Promise<void> => {
  try {
    const cleanCustomerId = auth.currentUser ? auth.currentUser.uid : 'guest';
    const payload: Order = {
      ...order,
      customerId: order.customerId || cleanCustomerId,
    };
    await withTimeout(setDoc(doc(db, ORDERS_COLLECTION, order.id), payload, { merge: true }), 4500);
  } catch (err) {
    console.warn('Firestore order sync skipped (kept locally):', err);
  }
};

const emitOrdersChanged = (order?: Order) => {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('vb_order_live_update', { detail: order }));
    window.dispatchEvent(new CustomEvent('b4p_store_data_changed', { detail: { type: 'orders' } }));
  } catch {
    /* ignore */
  }
};

const readOrders = (): Order[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }
  return [];
};

const writeOrders = (orders: Order[], changed?: Order) => {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    emitOrdersChanged(changed);
  } catch {
    /* ignore */
  }
};

export async function syncLocalOrdersToCloud(): Promise<number> {
  return 0;
}

export async function createOrder(
  orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'statusHistory'> & {
    id?: string;
    orderNumber?: string;
  }
): Promise<Order> {
  const timestamp = Date.now();
  const id = orderData.id || `ord-${timestamp}-${Math.floor(Math.random() * 1000)}`;
  const orderNumber = orderData.orderNumber || `DC-${timestamp.toString().slice(-6)}`;

  const newOrder: Order = {
    ...orderData,
    id,
    orderNumber,
    createdAt: timestamp,
    updatedAt: timestamp,
    deliveryCourier: orderData.deliveryCourier || '',
    trackingNumber: orderData.trackingNumber || '',
    currentLocation: orderData.currentLocation || 'DeCorea Atelier, New Delhi',
    statusHistory: [
      {
        status: orderData.orderStatus || 'Pending',
        timestamp,
        location: 'DeCorea Atelier, New Delhi',
        note:
          orderData.paymentMethod === 'cod'
            ? 'Order placed with Cash on Delivery.'
            : orderData.paymentStatus === 'paid'
            ? 'Order confirmed — paid online via Razorpay.'
            : 'Order placed — awaiting Razorpay payment confirmation.',
      },
    ],
  };

  const orders = readOrders();
  writeOrders([newOrder, ...orders], newOrder);

  // Mirror to Firestore (non-blocking if rules aren't deployed yet)
  syncOrderToCloud(newOrder);

  // Deduct stock immediately
  for (const item of newOrder.items) {
    await deductProductStock(item.productId, item.quantity);
  }

  return newOrder;
}

export async function getOrderById(id: string): Promise<Order | null> {
  return readOrders().find((o) => o.id === id || o.orderNumber === id) || null;
}

export async function getOrderByNumberOrPhone(
  orderIdentifier: string,
  phoneOrEmail?: string
): Promise<Order | null> {
  const cleanIdent = (orderIdentifier || '').trim().toUpperCase();
  const cleanContact = (phoneOrEmail || '').trim().toLowerCase();
  const orders = readOrders();

  const match = orders.find((o) => {
    const numMatch =
      o.orderNumber.toUpperCase() === cleanIdent || o.id.toUpperCase() === cleanIdent;
    if (!numMatch) return false;
    if (!cleanContact) return true;
    return (
      o.customerEmail.toLowerCase() === cleanContact ||
      o.customerPhone.replace(/\D/g, '').endsWith(cleanContact.replace(/\D/g, '').slice(-10))
    );
  });
  return match || null;
}

export async function getOrdersByCustomer(customerId: string, email?: string): Promise<Order[]> {
  const local = readOrders().filter(
    (o) =>
      (customerId && o.customerId === customerId) ||
      (email && o.customerEmail.toLowerCase() === email.toLowerCase())
  );

  const byId = new Map<string, Order>();
  local.forEach((o) => byId.set(o.id, o));

  if (customerId && auth.currentUser?.uid === customerId) {
    try {
      const q = query(collection(db, ORDERS_COLLECTION), where('customerId', '==', customerId));
      const snap = await withTimeout(getDocs(q), 4500);
      snap.forEach((d) => {
        const data = d.data() as Order;
        if (data?.id) byId.set(data.id, data);
      });
    } catch {
      /* fallback to local orders */
    }
  }

  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getAllOrders(): Promise<Order[]> {
  return readOrders().sort((a, b) => b.createdAt - a.createdAt);
}

export const getOrders = getAllOrders;
export const getOrdersByUser = getOrdersByCustomer;

export function subscribeToOrderById(id: string, cb: (order: Order | null) => void): () => void {
  const handler = () => {
    const found = readOrders().find((o) => o.id === id || o.orderNumber === id) || null;
    cb(found);
  };
  handler();
  window.addEventListener('vb_order_live_update', handler);
  window.addEventListener('b4p_store_data_changed', handler);
  return () => {
    window.removeEventListener('vb_order_live_update', handler);
    window.removeEventListener('b4p_store_data_changed', handler);
  };
}

export function subscribeToAllOrders(cb: (orders: Order[]) => void): () => void {
  const handler = () => cb(readOrders().sort((a, b) => b.createdAt - a.createdAt));
  handler();
  window.addEventListener('vb_order_live_update', handler);
  window.addEventListener('b4p_store_data_changed', handler);
  return () => {
    window.removeEventListener('vb_order_live_update', handler);
    window.removeEventListener('b4p_store_data_changed', handler);
  };
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string,
  location?: string,
  trackingNumber?: string,
  courierPartner?: string,
  estimatedDeliveryDate?: string
): Promise<Order | null> {
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.id === id || o.orderNumber === id);
  if (idx < 0) return null;

  const current = orders[idx];
  const now = Date.now();
  const updated: Order = {
    ...current,
    orderStatus: status,
    trackingNumber: trackingNumber !== undefined ? trackingNumber : current.trackingNumber,
    deliveryCourier: courierPartner !== undefined ? courierPartner : current.deliveryCourier,
    courierPartner: courierPartner !== undefined ? courierPartner : current.courierPartner,
    currentLocation: location !== undefined ? location : current.currentLocation,
    estimatedDeliveryDate:
      estimatedDeliveryDate !== undefined ? estimatedDeliveryDate : current.estimatedDeliveryDate,
    updatedAt: now,
    statusHistory: [
      ...(current.statusHistory || []),
      {
        status,
        timestamp: now,
        location: location || current.currentLocation || 'DeCorea Atelier',
        note: note || `Order status updated to ${status}.`,
      },
    ],
  };

  orders[idx] = updated;
  writeOrders(orders, updated);
  withTimeout(
    updateDoc(doc(db, ORDERS_COLLECTION, updated.id), {
      orderStatus: updated.orderStatus,
      trackingNumber: updated.trackingNumber,
      deliveryCourier: updated.deliveryCourier,
      courierPartner: updated.courierPartner,
      currentLocation: updated.currentLocation,
      estimatedDeliveryDate: updated.estimatedDeliveryDate,
      updatedAt: updated.updatedAt,
      statusHistory: updated.statusHistory,
    }),
    4500
  ).catch(() => undefined);
  return updated;
}

export async function updatePaymentStatus(
  id: string,
  paymentStatus: PaymentStatus,
  razorpayPaymentId?: string,
  razorpayOrderId?: string
): Promise<Order | null> {
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.id === id || o.orderNumber === id);
  if (idx < 0) return null;

  const current = orders[idx];
  const now = Date.now();
  const nextStatus: OrderStatus =
    paymentStatus === 'paid' && current.orderStatus === 'Pending' ? 'Confirmed' : current.orderStatus;

  const updated: Order = {
    ...current,
    paymentStatus,
    orderStatus: nextStatus,
    razorpayPaymentId: razorpayPaymentId || current.razorpayPaymentId,
    razorpayOrderId: razorpayOrderId || current.razorpayOrderId,
    updatedAt: now,
    statusHistory: [
      ...(current.statusHistory || []),
      {
        status: nextStatus,
        timestamp: now,
        location: 'DeCorea Payment Gateway',
        note:
          paymentStatus === 'paid'
            ? `Online payment verified via Razorpay${razorpayPaymentId ? ` (ID: ${razorpayPaymentId})` : ''}.`
            : `Payment status updated to ${paymentStatus}.`,
      },
    ],
  };

  orders[idx] = updated;
  writeOrders(orders, updated);
  withTimeout(
    updateDoc(doc(db, ORDERS_COLLECTION, updated.id), {
      paymentStatus: updated.paymentStatus,
      orderStatus: updated.orderStatus,
      razorpayPaymentId: updated.razorpayPaymentId,
      razorpayOrderId: updated.razorpayOrderId,
      updatedAt: updated.updatedAt,
      statusHistory: updated.statusHistory,
    }),
    4500
  ).catch(() => undefined);
  return updated;
}

export async function cancelOrderByCustomer(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const updated = await updateOrderStatus(orderId, 'Cancelled', `Cancelled by customer: ${reason}`);
  if (!updated) return { success: false, error: 'Order not found' };
  const orders = readOrders().map((o) =>
    o.id === orderId ? { ...o, cancelledBy: 'user' as const, cancelReason: reason } : o
  );
  writeOrders(orders);
  return { success: true };
}

export const cancelOrder = cancelOrderByCustomer;
export const deleteOrder = async (id: string): Promise<void> => {
  writeOrders(readOrders().filter((o) => o.id !== id));
};

// Compatibility exports used by Account, Tracking, OrderSuccess & legacy Admin components
export const getCustomerOrders = getOrdersByCustomer;
export const subscribeToOrder = subscribeToOrderById;

export async function requestOrderReturn(
  orderId: string,
  reason: string,
  _note?: string
): Promise<{ success: boolean; error?: string }> {
  const updated = await updateOrderStatus(orderId, 'Refunded', `Return requested by customer: ${reason}`);
  if (!updated) return { success: false, error: 'Order not found' };
  return { success: true };
}

export async function updateOrderTracking(
  id: string,
  courierPartner: string,
  trackingNumber: string,
  currentLocation?: string,
  estimatedDeliveryDate?: string
): Promise<Order | null> {
  return updateOrderStatus(
    id,
    'Shipped',
    `Dispatched via ${courierPartner} (Tracking: ${trackingNumber})`,
    currentLocation,
    trackingNumber,
    courierPartner,
    estimatedDeliveryDate
  );
}

export const isCancelledByUser = (order: Partial<Order>): boolean =>
  order.orderStatus === 'Cancelled' && order.cancelledBy === 'user';

export const getAllowedNextStatuses = (current: OrderStatus, _includeCancelled?: boolean): OrderStatus[] => {
  const flow: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Processing',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
  ];
  const idx = flow.indexOf(current);
  if (idx === -1) return [];
  return [...flow.slice(idx), 'Cancelled'];
};
