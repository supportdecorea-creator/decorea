import { StoreSettings, PaymentSettings, HomepageCMS } from '../types';
import {
  INITIAL_STORE_SETTINGS,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_HOMEPAGE_CMS,
} from '../data/initialSettings';

const SETTINGS_KEY = 'decorea_store_settings_v2';
const PAYMENT_KEY = 'decorea_payment_settings_v1';
const CMS_KEY = 'decorea_homepage_cms_v1';

const emitChanged = (cms?: HomepageCMS) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('b4p_store_data_changed', { detail: { type: 'settings' } }));
  if (cms) window.dispatchEvent(new CustomEvent('b4p_cms_changed', { detail: cms }));
};

export async function getStoreSettings(): Promise<StoreSettings> {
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
}

export async function getPaymentSettings(): Promise<PaymentSettings> {
  try {
    const saved = localStorage.getItem(PAYMENT_KEY);
    if (saved) return { ...INITIAL_PAYMENT_SETTINGS, ...JSON.parse(saved) };
  } catch {
    /* ignore */
  }
  return INITIAL_PAYMENT_SETTINGS;
}

export async function savePaymentSettings(settings: PaymentSettings): Promise<void> {
  try {
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(settings));
    emitChanged();
  } catch {
    /* ignore */
  }
}

export async function getHomepageCMS(): Promise<HomepageCMS> {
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
}
