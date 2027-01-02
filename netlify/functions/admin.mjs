// Centralized Admin API for /decoreapanel.
// Lets the owner log in from ANY device / ANY Gmail (or no Gmail at all) and view/manage
// EVERY customer order, status, tracking detail, and customer record in Firestore.
//
// Requires FIREBASE_SERVICE_ACCOUNT in server environment variables (Netlify / Cloudflare / .env).
//
//   GET  /api/admin/status         -> { serviceAccountConfigured }
//   POST /api/admin/login          -> { id, password } => { ok, token, expiresAt }
//   GET  /api/admin/orders         -> all orders from all customers (Bearer token required)
//   POST /api/admin/orders/update  -> update order status/tracking/cancel (Bearer token required)
//   POST /api/admin/orders/delete  -> delete order (Bearer token required)
//   GET  /api/admin/customers      -> all registered customer profiles (Bearer token required)

import {
  env,
  json,
  tooMany,
  rateLimit,
  serviceAccount,
  listDocs,
  readDoc,
  patchDoc,
  deleteDocServer,
} from './firebaseServer.mjs';

const SEC_SALT = 'dc-sec-v2::';
const DEFAULT_ADMIN_ID_HASH = '09b06707ef77052a2747772e67fac4eaa9b56ced9db1a32413d80f1efc340194';
const DEFAULT_ADMIN_PASS_HASH = '716de861bd7fccb8b2ea644deefbbf463a958aa7a4c65a08ce1117c37bbc08bf';
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const ID_RE = /^[\w-]{3,80}$/;

const ORDER_FLOW = ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
const isTerminal = (s) => s === 'Delivered' || s === 'Cancelled' || s === 'Refunded';
const canCancel = (s) => ['Pending', 'Confirmed', 'Processing', 'Packed'].includes(s);
const nextOf = (s) => {
  const i = ORDER_FLOW.indexOf(s);
  return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
};
const canTransition = (from, to) => {
  if (from === to) return true;
  if (isTerminal(from)) return false;
  if (to === 'Cancelled') return canCancel(from);
  return nextOf(from) === to;
};

const b64url = (bytes) => {
  let s = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const strToB64url = (str) => b64url(new TextEncoder().encode(str));
const b64urlToStr = (s) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return new TextDecoder().decode(out);
};

async function sha256Hex(value) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SEC_SALT + value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEq(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

async function signingKey() {
  const explicit = env('ADMIN_TOKEN_SECRET');
  const sa = serviceAccount();
  const material = explicit || (sa && sa.private_key ? `${sa.private_key}::decorea-admin-v1` : '');
  if (!material) return null;
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material));
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signAdminToken() {
  const key = await signingKey();
  if (!key) return null;
  const now = Date.now();
  const payload = { role: 'admin', iat: now, exp: now + TOKEN_TTL_MS };
  const body = strToB64url(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return { token: `${body}.${b64url(sig)}`, expiresAt: payload.exp };
}

async function verifyAdminToken(req) {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') || '');
  if (!m) return false;
  const parts = m[1].trim().split('.');
  if (parts.length !== 2) return false;
  const key = await signingKey();
  if (!key) return false;
  try {
    const [body, sigB64] = parts;
    const expected = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
    if (!timingSafeEq(b64url(expected), sigB64)) return false;
    const payload = JSON.parse(b64urlToStr(body));
    return payload?.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '').replace(/^\/api\/admin/, '') || '/';

  try {
    if (path === '/status' && req.method === 'GET') {
      return json({ ok: true, serviceAccountConfigured: !!serviceAccount() });
    }

    if (path === '/login' && req.method === 'POST') {
      if (!(await rateLimit(req, 'admin-login', 8, 60))) return tooMany();
      if (!serviceAccount()) {
        return json({
          ok: false,
          code: 'SERVICE_ACCOUNT_MISSING',
          error: 'FIREBASE_SERVICE_ACCOUNT is not configured in server environment variables.',
        }, 503);
      }

      const b = await req.json().catch(() => ({}));
      const inputId = String(b.id || '').trim().toLowerCase();
      const inputPass = String(b.password || '');

      const envId = env('ADMIN_ID').toLowerCase();
      const envPass = env('ADMIN_PASSWORD');
      let valid = false;

      if (envId && envPass) {
        valid = timingSafeEq(inputId, envId) && timingSafeEq(inputPass, envPass);
      } else {
        const expectedIdHash = env('ADMIN_ID_HASH') || DEFAULT_ADMIN_ID_HASH;
        const expectedPassHash = env('ADMIN_PASS_HASH') || DEFAULT_ADMIN_PASS_HASH;
        const [idHash, passHash] = await Promise.all([sha256Hex(inputId), sha256Hex(inputPass)]);
        valid = timingSafeEq(idHash, expectedIdHash) && timingSafeEq(passHash, expectedPassHash);
      }

      if (!valid) {
        return json({ ok: false, error: 'Invalid Admin ID or Password.' }, 401);
      }

      const minted = await signAdminToken();
      if (!minted) return json({ ok: false, error: 'Admin token signing unavailable.' }, 500);
      return json({ ok: true, token: minted.token, expiresAt: minted.expiresAt });
    }

    // All endpoints below require a valid server-issued admin token + configured service account
    if (!serviceAccount()) {
      return json({ ok: false, code: 'SERVICE_ACCOUNT_MISSING', error: 'FIREBASE_SERVICE_ACCOUNT missing on server.' }, 503);
    }
    if (!(await verifyAdminToken(req))) {
      return json({ ok: false, error: 'Unauthorized admin session.' }, 401);
    }

    if (path === '/orders' && req.method === 'GET') {
      const rows = await listDocs('orders', 300);
      const orders = rows
        .map(({ _id, ...rest }) => ({ ...rest, id: rest.id || _id }))
        .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      return json({ ok: true, orders, count: orders.length });
    }

    if (path === '/orders/update' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const id = String(b.id || '').trim();
      if (!ID_RE.test(id)) return json({ ok: false, error: 'Invalid order id.' }, 400);

      const found = await readDoc(`orders/${encodeURIComponent(id)}`);
      if (!found) return json({ ok: false, error: 'Order not found.' }, 404);
      const current = found.data;
      const nextStatus = String(b.status || current.orderStatus);

      if (!canTransition(current.orderStatus, nextStatus)) {
        return json({
          ok: false,
          error: isTerminal(current.orderStatus)
            ? `Order is already ${current.orderStatus} and cannot be changed.`
            : `Cannot move order from "${current.orderStatus}" to "${nextStatus}".`,
        }, 400);
      }

      const now = Date.now();
      const statusChanged = nextStatus !== current.orderStatus;
      const patch = {
        orderStatus: nextStatus,
        trackingNumber: b.trackingNumber !== undefined ? String(b.trackingNumber) : (current.trackingNumber || ''),
        deliveryCourier: b.courierPartner !== undefined ? String(b.courierPartner) : (current.deliveryCourier || ''),
        courierPartner: b.courierPartner !== undefined ? String(b.courierPartner) : (current.courierPartner || ''),
        currentLocation: b.location !== undefined ? String(b.location) : (current.currentLocation || ''),
        estimatedDeliveryDate: b.estimatedDeliveryDate !== undefined ? String(b.estimatedDeliveryDate) : (current.estimatedDeliveryDate || ''),
        cancelReason: nextStatus === 'Cancelled' ? String(b.note || current.cancelReason || 'Cancelled by admin') : (current.cancelReason || ''),
        updatedAt: now,
        statusHistory: [
          ...(Array.isArray(current.statusHistory) ? current.statusHistory : []),
          {
            status: nextStatus,
            timestamp: now,
            location: String(b.location || current.currentLocation || 'DeCorea Atelier'),
            note: String(b.note || (statusChanged ? `Order status updated to ${nextStatus}.` : 'Tracking details updated.')),
          },
        ],
      };

      const ok = await patchDoc(`orders/${encodeURIComponent(id)}`, patch, found.updateTime);
      if (!ok) return json({ ok: false, error: 'Order changed meanwhile. Please refresh.' }, 409);
      return json({ ok: true, order: { ...current, ...patch, id } });
    }

    if (path === '/orders/delete' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const id = String(b.id || '').trim();
      if (!ID_RE.test(id)) return json({ ok: false, error: 'Invalid order id.' }, 400);
      const ok = await deleteDocServer(`orders/${encodeURIComponent(id)}`);
      return json({ ok });
    }

    if (path === '/customers' && req.method === 'GET') {
      const rows = await listDocs('users', 300);
      const customers = rows.map(({ _id, cartItems, appliedCoupon, ...rest }) => ({
        ...rest,
        uid: rest.uid || _id,
        cartCount: Array.isArray(cartItems) ? cartItems.length : 0,
      }));
      return json({ ok: true, customers, count: customers.length });
    }

    if (path === '/settings/payment' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const clean = {
        onlinePaymentsEnabled: b.onlinePaymentsEnabled !== false,
        codEnabled: Boolean(b.codEnabled),
        upiEnabled: b.upiEnabled !== false,
        minCodAmount: Number(b.minCodAmount) || 500,
        maxCodAmount: Number(b.maxCodAmount) || 25000,
        razorpayKeyId: typeof b.razorpayKeyId === 'string' ? b.razorpayKeyId.trim() : '',
        sandboxMode: Boolean(b.sandboxMode),
      };
      const ok = await patchDoc('settings/payment', clean);
      return json({ ok, settings: clean }, ok ? 200 : 500);
    }

    if (path === '/settings/store' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!b || typeof b !== 'object') return json({ ok: false, error: 'Invalid settings payload.' }, 400);
      const ok = await patchDoc('settings/store', b);
      return json({ ok }, ok ? 200 : 500);
    }

    return json({ ok: false, error: 'Not found' }, 404);
  } catch (e) {
    console.error('admin api error', e);
    return json({ ok: false, error: String(e?.message || 'Admin API error') }, 500);
  }
};

export const config = { path: '/api/admin/*' };
