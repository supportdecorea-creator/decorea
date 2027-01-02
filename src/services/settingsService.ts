import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, withTimeout } from '../config/firebase';
import { StoreSettings, PaymentSettings, HomepageCMS } from '../types';
import {
  INITIAL_STORE_SETTINGS,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_HOMEPAGE_CMS,
} from '../data/initialSettings';

const SETTINGS_KEY = 'decorea_store_settings_v2';
const PAYMENT_KEY = 'decorea_payment_settings_v2';
const CMS_KEY = 'decorea_homepage_cms_v1';
const ADMIN_TOKEN_KEY = 'decorea_admin_token_v1';
const stripUndefined = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const emitChanged = (cms?: HomepageCMS) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('b4p_store_data_changed', { detail: { type: 'settings' } }));
  if (cms) window.dispatchEvent(new CustomEvent('b4p_cms_changed', { detail: cms }));
};

const getAdminToken = (): string | null => {
  try { return sessionStorage.getItem(ADMIN_TOKEN_KEY); } catch { return null; }
};

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await withTimeout(getDoc(doc(db, 'settings', 'store')), 5000);
    if (snap.exists()) {
      const merged = { ...INITIAL_STORE_SETTINGS, ...(snap.data() as Partial<StoreSettings>) };
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    }
  } catch {
    /* fallback to local cache */
  }
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) return { ...INITIAL_STORE_SETTINGS, ...JSON.parse(saved) };
  } catch {
    /* ignore */
  }
  return INITIAL_STORE_SETTINGS;
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    emitChanged();
  } catch {
    /* ignore */
  }
  let saved = false;
  try {
    await withTimeout(setDoc(doc(db, 'settings', 'store'), stripUndefined(settings), { merge: true }), 8000);
    saved = true;
  } catch (err) {
    console.warn('Direct Firestore store settings write skipped, trying admin API:', err);
  }
  if (!saved) {
    const token = getAdminToken();
    if (token) {
      await fetch('/api/admin/settings/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(settings),
      }).catch(() => undefined);
    }
  }
}

export async function getPaymentSettings(): Promise<PaymentSettings> {
  try {
    const snap = await withTimeout(getDoc(doc(db, 'settings', 'payment')), 5000);
    if (snap.exists()) {
      const merged = { ...INITIAL_PAYMENT_SETTINGS, ...(snap.data() as Partial<PaymentSettings>) };
      try { localStorage.setItem(PAYMENT_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    }
  } catch {
    /* fallback to local cache */
  }
  try {
    const saved = localStorage.getItem(PAYMENT_KEY);
    if (saved) return { ...INITIAL_PAYMENT_SETTINGS, ...JSON.parse(saved) };
  } catch {
    /* ignore */
  }
  return INITIAL_PAYMENT_SETTINGS;
}

/** Real-time listener on settings/payment so enabling/disabling Online or COD updates Checkout immediately everywhere. */
export function subscribeToPaymentSettings(cb: (settings: PaymentSettings) => void): () => void {
  let unsub = () => {};
  try {
    unsub = onSnapshot(
      doc(db, 'settings', 'payment'),
      (snap) => {
        if (!snap.exists()) return;
        const merged = { ...INITIAL_PAYMENT_SETTINGS, ...(snap.data() as Partial<PaymentSettings>) };
        try { localStorage.setItem(PAYMENT_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
        cb(merged);
      },
      () => undefined
    );
  } catch {
    /* ignore */
  }
  return unsub;
}

export async function savePaymentSettings(settings: PaymentSettings): Promise<void> {
  try {
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(settings));
    emitChanged();
  } catch {
    /* ignore */
  }
  let saved = false;
  try {
    await withTimeout(setDoc(doc(db, 'settings', 'payment'), stripUndefined(settings), { merge: true }), 8000);
    saved = true;
  } catch (err) {
    console.warn('Direct Firestore payment settings write skipped, trying admin API:', err);
  }
  if (!saved) {
    const token = getAdminToken();
    if (token) {
      await fetch('/api/admin/settings/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(settings),
      }).catch(() => undefined);
    }
  }
}

export async function getHomepageCMS(): Promise<HomepageCMS> {
  try {
    const snap = await withTimeout(getDoc(doc(db, 'homepage', 'main')), 5000);
    if (snap.exists()) {
      const merged = { ...INITIAL_HOMEPAGE_CMS, ...(snap.data() as Partial<HomepageCMS>) };
      try { localStorage.setItem(CMS_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    }
  } catch {
    /* fallback to local cache */
  }
  try {
    const saved = localStorage.getItem(CMS_KEY);
    if (saved) return { ...INITIAL_HOMEPAGE_CMS, ...JSON.parse(saved) };
  } catch {
    /* ignore */
  }
  return INITIAL_HOMEPAGE_CMS;
}

export async function saveHomepageCMS(cms: HomepageCMS): Promise<void> {
  try {
    localStorage.setItem(CMS_KEY, JSON.stringify(cms));
    emitChanged(cms);
  } catch {
    /* ignore */
  }
  try {
    await withTimeout(setDoc(doc(db, 'homepage', 'main'), stripUndefined(cms), { merge: true }), 8000);
  } catch (err) {
    console.warn('Firestore homepage CMS write skipped (saved locally):', err);
  }
}
