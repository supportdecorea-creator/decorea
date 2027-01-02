import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, auth, withTimeout } from '../config/firebase';
import { Order, OrderStatus, PaymentStatus } from '../types';
import { deductProductStock } from './productService';
import { orderKeyFor, postApi } from './apiAuth';

const ORDERS_STORAGE_KEY = 'decorea_orders_db_v1';
const ORDERS_COLLECTION = 'orders';
const ADMIN_TOKEN_KEY = 'decorea_admin_token_v1';

export type AdminOrdersSyncState = 'connecting' | 'server-live' | 'firestore-live' | 'local-only';

export const getAdminServerToken = (): string | null => {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setAdminServerToken = (token: string | null) => {
  try {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

export const clearAdminServerToken = () => setAdminServerToken(null);

/** Exchanges Admin ID + Password for a short-lived HMAC-signed server token so ANY browser/email sees ALL orders. */
export async function adminLoginServer(
  id: string,
  password: string
): Promise<{ ok: boolean; code?: string; error?: string }> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: id.trim(), password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok && data?.token) {
      setAdminServerToken(String(data.token));
      return { ok: true };
    }
    if (res.status === 503 || data?.code === 'SERVICE_ACCOUNT_MISSING') {
      return { ok: false, code: 'SERVICE_ACCOUNT_MISSING', error: data?.error };
    }
    return { ok: false, error: data?.error || 'Could not authenticate admin server session.' };
  } catch {
    return { ok: false, code: 'OFFLINE', error: 'Server admin endpoint unreachable.' };
  }
}

async function fetchAllOrdersFromAdminServer(): Promise<{ ok: boolean; orders: Order[]; status: number }> {
  const token = getAdminServerToken();
  if (!token) return { ok: false, orders: [], status: 401 };
  try {
    const res = await fetch('/api/admin/orders', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearAdminServerToken();
      return { ok: false, orders: [], status: 401 };
    }
    if (!res.ok) return { ok: false, orders: [], status: res.status };
    const data = await res.json().catch(() => ({}));
    const orders = Array.isArray(data?.orders) ? (data.orders as Order[]) : [];
    return { ok: true, orders, status: 200 };
  } catch {
    return { ok: false, orders: [], status: 0 };
  }
}

const stripUndefined = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const syncOrderToCloud = async (order: Order): Promise<void> => {
  try {
    const cleanCustomerId = auth.currentUser ? auth.currentUser.uid : 'guest';
    const payload: Order = stripUndefined({
      ...order,
      customerId: order.customerId || cleanCustomerId,
      customerEmail: (order.customerEmail || '').trim().toLowerCase(),
    });
    await withTimeout(setDoc(doc(db, ORDERS_COLLECTION, order.id), payload, { merge: true }), 8000);
  } catch (err) {
    console.warn('Firestore order sync delayed/skipped (kept locally):', err);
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

export async function syncLocalOrdersToCloud(
  uid?: string,
  email?: string,
  existingCloudIds?: Set<string>
): Promise<number> {
  const activeUid = uid || auth.currentUser?.uid || '';
  const activeEmail = (email || auth.currentUser?.email || '').trim().toLowerCase();
  if (!activeUid || !auth.currentUser || auth.currentUser.uid !== activeUid) return 0;

  const localMine = readOrders().filter(
    (o) =>
      o &&
      o.id &&
      !existingCloudIds?.has(o.id) &&
      (o.customerId === activeUid ||
        (activeEmail && (o.customerEmail || '').trim().toLowerCase() === activeEmail)) &&
      (o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed') &&
      Array.isArray(o.items) &&
      o.items.length > 0 &&
      o.items.length <= 30
  );
  if (localMine.length === 0) return 0;

  let synced = 0;
  for (const order of localMine) {
    try {
      const payload: Record<string, any> = stripUndefined({
        ...order,
        customerId: activeUid,
        customerEmail: (order.customerEmail || activeEmail).trim().toLowerCase(),
      });
      // Strip server-only fields blocked by validNewOrder rule
      delete payload.shiprocketOrderId;
      delete payload.notifiedAt;
      delete payload.invoiceNumber;
      await withTimeout(setDoc(doc(db, ORDERS_COLLECTION, order.id), payload), 8000);
      synced += 1;
    } catch {
      // Stop early if Firestore rules deny writes
      break;
    }
  }
  return synced;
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
    customerEmail: (orderData.customerEmail || '').trim().toLowerCase(),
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
            ? 'Order confirmed — online payment received.'
            : 'Order placed — awaiting online payment confirmation.',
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
  const cleanEmail = (email || '').trim().toLowerCase();
  const local = readOrders().filter(
    (o) =>
      (customerId && o.customerId === customerId) ||
      (cleanEmail && (o.customerEmail || '').trim().toLowerCase() === cleanEmail)
  );

  const byId = new Map<string, Order>();
  local.forEach((o) => byId.set(o.id, o));

  if (customerId && auth.currentUser?.uid === customerId) {
    try {
      const q = query(collection(db, ORDERS_COLLECTION), where('customerId', '==', customerId));
      const snap = await withTimeout(getDocs(q), 8000);
      snap.forEach((d) => {
        const data = d.data() as Order;
        if (data?.id) {
          const ex = byId.get(data.id);
          if (!ex || (data.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(data.id, data);
        }
      });
    } catch {
      /* fallback to local orders */
    }
  }

  if (cleanEmail) {
    try {
      const qe = query(collection(db, ORDERS_COLLECTION), where('customerEmail', '==', cleanEmail));
      const snapE = await withTimeout(getDocs(qe), 8000);
      snapE.forEach((d) => {
        const data = d.data() as Order;
        if (data?.id) {
          const ex = byId.get(data.id);
          if (!ex || (data.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(data.id, data);
        }
      });
    } catch {
      /* ignore if rules restrict email query */
    }
  }

  // Merge cloud orders into local cache so tracking/offline views stay warm
  const cachedAll = readOrders();
  const cacheMap = new Map<string, Order>();
  cachedAll.forEach((o) => cacheMap.set(o.id, o));
  byId.forEach((o, id) => {
    const ex = cacheMap.get(id);
    if (!ex || (o.updatedAt || 0) >= (ex.updatedAt || 0)) cacheMap.set(id, o);
  });
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(Array.from(cacheMap.values())));
  } catch {
    /* ignore */
  }

  return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

/**
 * Real-time customer-scoped Firestore listener matching firestore.rules
 * (never hits permission-denied like an unfiltered collection('orders') scan would on customer devices).
 */
export function subscribeToCustomerOrders(
  customerId: string,
  email: string | undefined,
  cb: (orders: Order[]) => void
): () => void {
  const cleanUid = (customerId || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const uidOrders = new Map<string, Order>();
  const emailOrders = new Map<string, Order>();

  const matchesCustomer = (o: Order) =>
    (cleanUid && o.customerId === cleanUid) ||
    (cleanEmail && (o.customerEmail || '').trim().toLowerCase() === cleanEmail);

  const mergeAndEmit = () => {
    const byId = new Map<string, Order>();
    readOrders().forEach((o) => {
      if (matchesCustomer(o)) byId.set(o.id, o);
    });
    const applyCloud = (source: Map<string, Order>) => {
      source.forEach((o, id) => {
        const ex = byId.get(id);
        if (!ex || (o.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(id, o);
      });
    };
    applyCloud(uidOrders);
    applyCloud(emailOrders);

    // Warm local cache with merged cloud records
    const allLocal = readOrders();
    const cacheMap = new Map<string, Order>();
    allLocal.forEach((o) => cacheMap.set(o.id, o));
    byId.forEach((o, id) => {
      const ex = cacheMap.get(id);
      if (!ex || (o.updatedAt || 0) >= (ex.updatedAt || 0)) cacheMap.set(id, o);
    });
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(Array.from(cacheMap.values())));
    } catch {
      /* ignore */
    }

    cb(Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  };

  mergeAndEmit();

  const unsubs: Array<() => void> = [];
  let backfilledOnce = false;

  if (cleanUid && auth.currentUser?.uid === cleanUid) {
    try {
      const qUid = query(collection(db, ORDERS_COLLECTION), where('customerId', '==', cleanUid));
      unsubs.push(
        onSnapshot(
          qUid,
          (snap) => {
            uidOrders.clear();
            const existingIds = new Set<string>();
            snap.forEach((d) => {
              const data = d.data() as Order;
              if (data?.id) {
                uidOrders.set(data.id, data);
                existingIds.add(data.id);
              }
            });
            mergeAndEmit();
            // Once server responds, upload any missing local orders once (never hits admin-only update rule)
            if (!snap.metadata.fromCache && !backfilledOnce) {
              backfilledOnce = true;
              void syncLocalOrdersToCloud(cleanUid, cleanEmail, existingIds);
            }
          },
          () => undefined
        )
      );
    } catch {
      /* ignore */
    }
  }

  if (cleanEmail) {
    try {
      const qEmail = query(collection(db, ORDERS_COLLECTION), where('customerEmail', '==', cleanEmail));
      unsubs.push(
        onSnapshot(
          qEmail,
          (snap) => {
            emailOrders.clear();
            snap.forEach((d) => {
              const data = d.data() as Order;
              if (data?.id) emailOrders.set(data.id, data);
            });
            mergeAndEmit();
          },
          () => undefined
        )
      );
    } catch {
      /* ignore if email isn't verified yet */
    }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) mergeAndEmit();
  };
  window.addEventListener('vb_order_live_update', mergeAndEmit);
  window.addEventListener('b4p_store_data_changed', mergeAndEmit);
  window.addEventListener('storage', onStorage);

  return () => {
    unsubs.forEach((fn) => fn());
    window.removeEventListener('vb_order_live_update', mergeAndEmit);
    window.removeEventListener('b4p_store_data_changed', mergeAndEmit);
    window.removeEventListener('storage', onStorage);
  };
}

export const ORDER_FLOW: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const isTerminalOrderStatus = (status: OrderStatus): boolean =>
  status === 'Delivered' || status === 'Cancelled' || status === 'Refunded';

export const getNextOrderStatus = (current: OrderStatus): OrderStatus | null => {
  if (isTerminalOrderStatus(current)) return null;
  const idx = ORDER_FLOW.indexOf(current);
  if (idx < 0 || idx >= ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[idx + 1];
};

export const canAdminCancelStatus = (status: OrderStatus): boolean =>
  ['Pending', 'Confirmed', 'Processing', 'Packed'].includes(status);

export const canTransitionOrderStatus = (from: OrderStatus, to: OrderStatus): boolean => {
  if (from === to) return true; // allow tracking metadata/note updates at current step
  if (isTerminalOrderStatus(from)) return false;
  if (to === 'Cancelled') return canAdminCancelStatus(from);
  return getNextOrderStatus(from) === to;
};

export async function getAllOrders(): Promise<Order[]> {
  const byId = new Map<string, Order>();
  readOrders().forEach((o) => byId.set(o.id, o));

  // 1. Centralized Admin Server API (works from ANY Gmail or even logged out)
  const serverRes = await fetchAllOrdersFromAdminServer();
  if (serverRes.ok) {
    serverRes.orders.forEach((o) => {
      if (o?.id) {
        const ex = byId.get(o.id);
        if (!ex || (o.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(o.id, o);
      }
    });
  }

  // 2. Direct Firestore read (works whenever current Firebase UID has admins/{uid})
  try {
    const snap = await withTimeout(getDocs(collection(db, ORDERS_COLLECTION)), 5000);
    snap.forEach((d) => {
      const data = d.data() as Order;
      if (data?.id) {
        const ex = byId.get(data.id);
        if (!ex || (data.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(data.id, data);
      }
    });
  } catch {
    /* fallback cleanly to server API / local cache */
  }

  const merged = Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (serverRes.ok) {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      /* ignore */
    }
  }
  return merged;
}

export const getOrders = getAllOrders;
export const getOrdersByUser = getOrdersByCustomer;

export function subscribeToOrderById(id: string, cb: (order: Order | null) => void): () => void {
  const cleanId = (id || '').trim();
  const cleanUpper = cleanId.toUpperCase();
  const matchLocal = (list: Order[]) =>
    list.find(
      (o) =>
        o.id.toUpperCase() === cleanUpper ||
        o.orderNumber.toUpperCase() === cleanUpper ||
        (cleanId.replace(/\D/g, '').length >= 10 &&
          (o.customerPhone || '').replace(/\D/g, '').endsWith(cleanId.replace(/\D/g, '').slice(-10)))
    ) || null;

  let cloudOrder: Order | null = null;
  const emit = () => {
    const local = matchLocal(readOrders());
    if (cloudOrder && local) {
      // Cloud server state is authoritative; if local is newer and already persisted, keep newest
      cb((cloudOrder.updatedAt || 0) >= (local.updatedAt || 0) ? cloudOrder : local);
    } else {
      cb(cloudOrder || local);
    }
  };
  emit();

  // Real-time Firestore listener (mirrors updates from /decoreapanel & cancellations instantly across devices)
  const unsubs: Array<() => void> = [];
  const syncDocToLocal = (docOrder: Order) => {
    cloudOrder = docOrder;
    const all = readOrders();
    const idx = all.findIndex((o) => o.id === docOrder.id);
    if (idx >= 0) all[idx] = docOrder;
    else all.unshift(docOrder);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
    emit();
  };

  try {
    if (/^ord-[\w-]+$/i.test(cleanId)) {
      unsubs.push(
        onSnapshot(
          doc(db, ORDERS_COLLECTION, cleanId),
          (snap) => {
            if (snap.exists()) syncDocToLocal(snap.data() as Order);
            else emit();
          },
          () => undefined
        )
      );
    }
    const q = query(collection(db, ORDERS_COLLECTION), where('orderNumber', '==', cleanUpper));
    unsubs.push(
      onSnapshot(
        q,
        (snap) => {
          if (!snap.empty) syncDocToLocal(snap.docs[0].data() as Order);
          else emit();
        },
        () => undefined
      )
    );
  } catch {
    /* ignore if Firestore unavailable */
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) emit();
  };
  window.addEventListener('vb_order_live_update', emit);
  window.addEventListener('b4p_store_data_changed', emit);
  window.addEventListener('storage', onStorage);
  return () => {
    unsubs.forEach((fn) => fn());
    window.removeEventListener('vb_order_live_update', emit);
    window.removeEventListener('b4p_store_data_changed', emit);
    window.removeEventListener('storage', onStorage);
  };
}

export function subscribeToAllOrders(
  cb: (orders: Order[]) => void,
  onSyncState?: (state: AdminOrdersSyncState) => void
): () => void {
  let cloudOrders: Order[] = [];
  let serverOrders: Order[] = [];
  let fsOk = false;
  let serverOk = false;
  let fsFailed = false;
  let serverChecked = false;
  let stopped = false;

  const reportState = () => {
    if (!onSyncState) return;
    if (fsOk) onSyncState('firestore-live');
    else if (serverOk) onSyncState('server-live');
    else if (fsFailed && serverChecked) onSyncState('local-only');
    else onSyncState('connecting');
  };

  const cacheMerged = (list: Order[]) => {
    const byId = new Map<string, Order>();
    readOrders().forEach((o) => byId.set(o.id, o));
    list.forEach((o) => {
      const ex = byId.get(o.id);
      if (!ex || (o.updatedAt || 0) >= (ex.updatedAt || 0)) byId.set(o.id, o);
    });
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(Array.from(byId.values())));
    } catch {
      /* ignore */
    }
  };

  const mergeAndEmit = () => {
    const byId = new Map<string, Order>();
    readOrders().forEach((o) => byId.set(o.id, o));
    const apply = (src: Order[]) => {
      src.forEach((o) => {
        if (!o?.id) return;
        const existing = byId.get(o.id);
        if (!existing || (o.updatedAt || 0) >= (existing.updatedAt || 0)) {
          byId.set(o.id, o);
        }
      });
    };
    apply(serverOrders);
    apply(cloudOrders);
    cb(Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  };

  onSyncState?.('connecting');
  mergeAndEmit();

  // 1. Centralized Admin Server API (works from ANY email / ANY device / logged out!)
  const pollServer = async () => {
    if (stopped) return;
    const token = getAdminServerToken();
    if (!token) {
      serverChecked = true;
      reportState();
      return;
    }
    const res = await fetchAllOrdersFromAdminServer();
    serverChecked = true;
    if (res.ok) {
      serverOk = true;
      serverOrders = res.orders;
      cacheMerged(res.orders);
      mergeAndEmit();
    } else {
      serverOk = false;
    }
    reportState();
  };
  void pollServer();
  const pollTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible') void pollServer();
  }, 6000);

  // 2. Real-time Firestore listener (works instantly when current UID is listed in admins/{uid})
  let unsubFs: (() => void) | null = null;
  try {
    unsubFs = onSnapshot(
      collection(db, ORDERS_COLLECTION),
      (snap) => {
        fsOk = true;
        fsFailed = false;
        const next: Order[] = [];
        snap.forEach((d) => {
          const data = d.data() as Order;
          if (data?.id) next.push(data);
        });
        cloudOrders = next;
        cacheMerged(next);
        mergeAndEmit();
        reportState();
      },
      () => {
        fsOk = false;
        fsFailed = true;
        reportState();
      }
    );
  } catch {
    fsFailed = true;
    reportState();
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) mergeAndEmit();
  };
  window.addEventListener('vb_order_live_update', mergeAndEmit);
  window.addEventListener('b4p_store_data_changed', mergeAndEmit);
  window.addEventListener('storage', onStorage);
  return () => {
    stopped = true;
    window.clearInterval(pollTimer);
    if (unsubFs) unsubFs();
    window.removeEventListener('vb_order_live_update', mergeAndEmit);
    window.removeEventListener('b4p_store_data_changed', mergeAndEmit);
    window.removeEventListener('storage', onStorage);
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
  if (!canTransitionOrderStatus(current.orderStatus, status)) {
    const next = getNextOrderStatus(current.orderStatus);
    throw new Error(
      isTerminalOrderStatus(current.orderStatus)
        ? `Order is already ${current.orderStatus} and cannot be changed.`
        : next
        ? `Invalid status change. From "${current.orderStatus}", you can only advance to "${next}" (forward only, one step at a time).`
        : `Cannot move order from "${current.orderStatus}" to "${status}".`
    );
  }
  const now = Date.now();
  const statusChanged = status !== current.orderStatus;
  const updated: Order = {
    ...current,
    orderStatus: status,
    trackingNumber: trackingNumber !== undefined ? trackingNumber : current.trackingNumber,
    deliveryCourier: courierPartner !== undefined ? courierPartner : current.deliveryCourier,
    courierPartner: courierPartner !== undefined ? courierPartner : current.courierPartner,
    currentLocation: location !== undefined ? location : current.currentLocation,
    estimatedDeliveryDate:
      estimatedDeliveryDate !== undefined ? estimatedDeliveryDate : current.estimatedDeliveryDate,
    cancelReason: status === 'Cancelled' ? (note || current.cancelReason || 'Cancelled by admin') : current.cancelReason,
    updatedAt: now,
    statusHistory: [
      ...(current.statusHistory || []),
      {
        status,
        timestamp: now,
        location: location || current.currentLocation || 'DeCorea Atelier',
        note: note || (statusChanged ? `Order status updated to ${status}.` : 'Tracking details updated.'),
      },
    ],
  };

  orders[idx] = updated;
  writeOrders(orders, updated);
  let savedCloud = false;
  try {
    await withTimeout(setDoc(doc(db, ORDERS_COLLECTION, updated.id), stripUndefined(updated), { merge: true }), 8000);
    savedCloud = true;
  } catch (err) {
    console.warn('Direct Firestore order update denied, trying admin server API:', err);
  }
  if (!savedCloud) {
    const token = getAdminServerToken();
    if (token) {
      try {
        const r = await fetch('/api/admin/orders/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            id: updated.id,
            status,
            note,
            location,
            trackingNumber,
            courierPartner,
            estimatedDeliveryDate,
          }),
        });
        if (r.ok) {
          savedCloud = true;
        }
      } catch {
        /* ignore */
      }
    }
  }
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
        location: 'DeCorea Order Desk',
        note:
          paymentStatus === 'paid'
            ? `Online payment verified${razorpayPaymentId ? ` (Ref: ${razorpayPaymentId})` : ''}.`
            : `Payment status updated to ${paymentStatus}.`,
      },
    ],
  };

  orders[idx] = updated;
  writeOrders(orders, updated);
  try {
    await withTimeout(setDoc(doc(db, ORDERS_COLLECTION, updated.id), stripUndefined(updated), { merge: true }), 8000);
  } catch (err) {
    console.warn('Firestore payment status update failed (kept locally):', err);
  }
  return updated;
}

export async function cancelOrderByCustomer(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const cleanId = (orderId || '').trim();
  const cleanReason = (reason || 'Cancelled by customer').trim().slice(0, 400);
  const orders = readOrders();
  const idx = orders.findIndex(
    (o) => o.id === cleanId || o.orderNumber.toUpperCase() === cleanId.toUpperCase()
  );
  const current = idx >= 0 ? orders[idx] : null;
  if (!current) return { success: false, error: 'Order not found. Please refresh and try again.' };

  if (current.orderStatus === 'Cancelled') {
    return { success: true };
  }
  if (!['Pending', 'Confirmed', 'Processing'].includes(current.orderStatus)) {
    return {
      success: false,
      error: 'This order is already packed or shipped and cannot be cancelled online.',
    };
  }

  const now = Date.now();
  const cancelPatch = {
    orderStatus: 'Cancelled' as OrderStatus,
    cancelledBy: 'user' as const,
    cancelReason: cleanReason,
    updatedAt: now,
    statusHistory: [
      ...(current.statusHistory || []),
      {
        status: 'Cancelled' as OrderStatus,
        timestamp: now,
        location: current.currentLocation || 'Customer Cancellation Request',
        note: `Order cancelled by customer. Reason: ${cleanReason}`,
      },
    ],
  };

  // Persist to Firestore FIRST (strictly 5 fields matching customerCancel() rule).
  // Fall back to /api/orders/cancel serverless route if rules aren't updated yet or user is a guest.
  let cloudSaved = false;
  let lastError = '';

  if (auth.currentUser) {
    try {
      await withTimeout(updateDoc(doc(db, ORDERS_COLLECTION, current.id), stripUndefined(cancelPatch)), 8000);
      cloudSaved = true;
    } catch (err: any) {
      lastError = err?.code || err?.message || 'permission-denied';
      console.warn('Direct Firestore cancel failed, trying API endpoint:', lastError);
    }
  }

  if (!cloudSaved) {
    const apiRes = await postApi<{ success?: boolean; error?: string }>('/api/orders/cancel', {
      id: current.id,
      reason: cleanReason,
      key: orderKeyFor(current.orderNumber) || orderKeyFor(current.id),
    });
    if (apiRes.ok && apiRes.data?.success !== false) {
      cloudSaved = true;
    } else if (apiRes.data?.error) {
      lastError = apiRes.data.error;
    }
  }

  if (!cloudSaved) {
    return {
      success: false,
      error:
        lastError === 'permission-denied' || /permission/i.test(lastError)
          ? 'Could not save cancellation to the server yet (database rules need to allow customer cancellation). Please publish the updated firestore.rules and try again.'
          : lastError || 'Could not cancel order right now. Please check your connection and try again.',
    };
  }

  // Only commit to local cache AFTER server confirmed cancellation — so refresh never reverts it!
  const patched: Order = { ...current, ...cancelPatch };
  const updatedOrders = orders.map((o) => (o.id === current.id ? patched : o));
  writeOrders(updatedOrders, patched);
  return { success: true };
}

export const cancelOrder = cancelOrderByCustomer;
export const deleteOrder = async (id: string): Promise<void> => {
  writeOrders(readOrders().filter((o) => o.id !== id));
  let deleted = false;
  try {
    await withTimeout(deleteDoc(doc(db, ORDERS_COLLECTION, id)), 8000);
    deleted = true;
  } catch (err) {
    console.warn('Direct Firestore order delete denied, trying admin server API:', err);
  }
  if (!deleted) {
    const token = getAdminServerToken();
    if (token) {
      try {
        await fetch('/api/admin/orders/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ id }),
        });
      } catch {
        /* ignore */
      }
    }
  }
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
  if (isTerminalOrderStatus(current)) return [current];
  const next = getNextOrderStatus(current);
  const out: OrderStatus[] = [current];
  if (next) out.push(next);
  if (canAdminCancelStatus(current)) out.push('Cancelled');
  return out;
};
