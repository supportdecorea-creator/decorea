import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Truck,
  Tag,
  Settings,
  Mail,
  LogOut,
  ExternalLink,
  Upload,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Lock,
  Search,
  RotateCcw,
  ArrowRight,
  FileText,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Star,
} from 'lucide-react';
import { Product, Category, Order, ProductVariant, Coupon } from '../../types';
import { getAllProducts, saveProduct, deleteProduct, resetCatalogueToDefaults } from '../../services/productService';
import { getAllCategories, saveCategory, deleteCategory, restoreInitialCategories } from '../../services/categoryService';
import { subscribeToCoupons, syncAdminCoupons } from '../../services/couponService';
import {
  getAllOrders,
  updateOrderStatus,
  subscribeToAllOrders,
  adminLoginServer,
  clearAdminServerToken,
  AdminOrdersSyncState,
  ORDER_FLOW,
  getNextOrderStatus,
  canAdminCancelStatus,
  isTerminalOrderStatus,
} from '../../services/orderService';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { useAuth } from '../../context/AuthContext';
import { DeCoreaLogo } from '../common/DeCoreaLogo';
import { PlantImage } from '../../utils/imageFallback';
import { printInvoice } from '../../utils/invoice';
import { getPaidViaLabel, getPaymentMethodLabel } from '../../utils/paymentLabel';
import { AdminAnalyticsView } from './AdminAnalyticsView';

const PANEL_CREDS_KEY = 'decorea_panel_creds_v2';
const LEGACY_PANEL_CREDS_KEY = 'decorea_panel_creds_v1';
const PANEL_SESSION_KEY = 'decorea_panel_auth_v2';
const COUPONS_KEY = 'decorea_coupons_v1';
const SEC_SALT = 'dc-sec-v2::';
const DEFAULT_ADMIN_ID_HASH = '09b06707ef77052a2747772e67fac4eaa9b56ced9db1a32413d80f1efc340194';
const DEFAULT_ADMIN_PASS_HASH = '716de861bd7fccb8b2ea644deefbbf463a958aa7a4c65a08ce1117c37bbc08bf';
const DELETE_KEY_HASH = '59c64c6bd3b720acab06bb15caeda7c2e15805444612942bdb9117cc30253ca8';
const IDLE_TIMEOUT_MS = 20 * 60 * 1000;
const LOCKOUT_AFTER = 5;
const LOCKOUT_MS = 60 * 1000;

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(SEC_SALT + value);
  const buf = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const getStoredCredHashes = (): { idHash: string; passHash: string } => {
  try {
    // Purge legacy plain-text credentials if ever stored
    if (localStorage.getItem(LEGACY_PANEL_CREDS_KEY)) {
      localStorage.removeItem(LEGACY_PANEL_CREDS_KEY);
    }
    const raw = localStorage.getItem(PANEL_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.idHash && parsed?.passHash) return parsed;
    }
  } catch {
    /* ignore */
  }
  return { idHash: DEFAULT_ADMIN_ID_HASH, passHash: DEFAULT_ADMIN_PASS_HASH };
};

const readCoupons = (): Coupon[] => {
  try {
    const raw = localStorage.getItem(COUPONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return [
    { id: 'welcome10', code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderValue: 2999, maxDiscount: 2500, expiryDate: '2028-12-31', usedCount: 12, active: true, showOnCheckout: true, description: '10% off first order' },
    { id: 'atelier15', code: 'ATELIER15', discountType: 'percentage', discountValue: 15, minOrderValue: 15000, maxDiscount: 5000, expiryDate: '2028-12-31', usedCount: 5, active: true, showOnCheckout: true, description: '15% off curated orders above ₹15,000' },
  ];
};

type PanelTab = 'overview' | 'orders' | 'products' | 'categories' | 'coupons' | 'subscribers' | 'settings';
type OrderFilter = 'all' | 'active' | 'delivered' | 'cancelled';

const isCancelled = (o: Order) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Refunded';

const statusBadgeClass = (status: string) => {
  if (status === 'Cancelled' || status === 'Refunded') return 'bg-neutral-900 text-white';
  if (status === 'Delivered') return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  if (status === 'Shipped' || status === 'Out for Delivery') return 'bg-blue-50 text-blue-800 border border-blue-200';
  return 'bg-gray-100 text-gray-800 border border-gray-200';
};

export const DeCoreaPanelPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { settings, paymentSettings, homepageCMS, updateStoreSettings, updatePaymentSettings, updateHomepageCMS } = useStoreSettings();
  const { user: fbUser } = useAuth();
  const [syncState, setSyncState] = useState<AdminOrdersSyncState>('connecting');
  const [showSyncSetupModal, setShowSyncSetupModal] = useState(false);

  // Auth Gate
  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(PANEL_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState<string | null>(null);

  // Panel State
  const [tab, setTab] = useState<PanelTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(readCoupons);
  const [toast, setToast] = useState<{ msg: string; type?: 'ok' | 'err' } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date>(new Date());
  const [liveClock, setLiveClock] = useState<Date>(new Date());

  // Universal 2-Step Verification modal (+ mandatory passkey for deletes / critical actions)
  const [verifyAction, setVerifyAction] = useState<{
    title: string;
    summary: string;
    confirmLabel: string;
    tone?: 'default' | 'danger';
    requirePasskey?: boolean;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [verifyChecked, setVerifyChecked] = useState(false);
  const [verifyPasskey, setVerifyPasskey] = useState('');
  const [verifyErr, setVerifyErr] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

  // Brute-force login protection
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number>(0);

  // Password-gated Razorpay Key reveal inside Settings
  const [rzpUnlocked, setRzpUnlocked] = useState(false);
  const [rzpUnlockModal, setRzpUnlockModal] = useState(false);
  const [rzpUnlockPass, setRzpUnlockPass] = useState('');
  const [rzpUnlockErr, setRzpUnlockErr] = useState<string | null>(null);

  const requestTwoStep = (cfg: {
    title: string;
    summary: string;
    confirmLabel: string;
    tone?: 'default' | 'danger';
    requirePasskey?: boolean;
    onConfirm: () => Promise<void> | void;
  }) => {
    setVerifyChecked(false);
    setVerifyPasskey('');
    setVerifyErr(null);
    setVerifyAction(cfg);
  };

  // Orders Filters
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Products Search
  const [productSearch, setProductSearch] = useState('');

  // Product Form
  const fileRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState('home-decor');
  const [pSubCategory, setPSubCategory] = useState('');
  const [pCollections, setPCollections] = useState('');
  const [pPrice, setPPrice] = useState('999');
  const [pCompare, setPCompare] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pMaterial, setPMaterial] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pWeight, setPWeight] = useState('');
  const [pShort, setPShort] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pImgUrl, setPImgUrl] = useState('');
  const [pImages, setPImages] = useState<string[]>([]);
  const [dragImgIdx, setDragImgIdx] = useState<number | null>(null);
  const [productCatFilter, setProductCatFilter] = useState<string>('all');
  const [productStockFilter, setProductStockFilter] = useState<'all' | 'low' | 'out' | 'mto'>('all');
  const [productSort, setProductSort] = useState<'default' | 'price-asc' | 'price-desc' | 'stock-asc' | 'name'>('default');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [pVariants, setPVariants] = useState<ProductVariant[]>([{ size: 'Standard', price: 999 }]);
  const [pFeatured, setPFeatured] = useState(true);
  const [pNew, setPNew] = useState(true);
  const [pBestseller, setPBestseller] = useState(false);
  const [pIsDemo, setPIsDemo] = useState(false);
  const [pMadeToOrder, setPMadeToOrder] = useState(false);
  const [pLeadTime, setPLeadTime] = useState('');
  // Internal sourcing fields
  const [sSupplierName, setSSupplierName] = useState('');
  const [sSupplierContact, setSSupplierContact] = useState('');
  const [sWholesaleCost, setSWholesaleCost] = useState('');
  const [sMoq, setSMoq] = useState('');
  const [sSampleStatus, setSSampleStatus] = useState<'Pending' | 'Requested' | 'Approved' | 'Rejected'>('Pending');
  const [sImagePerm, setSImagePerm] = useState<'Demo Only' | 'Pending' | 'Approved' | 'Owned'>('Demo Only');
  const [sQualityStatus, setSQualityStatus] = useState<'Unchecked' | 'Sample Verified' | 'Production Ready'>('Unchecked');
  const [sPurchaseStatus, setSPurchaseStatus] = useState<'Not Started' | 'Negotiating' | 'Ordered' | 'Stocked'>('Not Started');
  const [sExpectedDispatch, setSExpectedDispatch] = useState('');

  // Category Form & Inspector
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [detailCategory, setDetailCategory] = useState<Category | null>(null);
  const [cName, setCName] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cSubs, setCSubs] = useState('');
  const [cDesc, setCDesc] = useState('');

  // Order Detail / Tracking Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [oCourier, setOCourier] = useState('Blue Dart');
  const [oTracking, setOTracking] = useState('');
  const [oLocation, setOLocation] = useState('');
  const [oEta, setOEta] = useState('');
  const [oNote, setONote] = useState('');
  const [oBusy, setOBusy] = useState(false);
  const [cancelStep, setCancelStep] = useState<'idle' | 'reason' | 'confirm'>('idle');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelPasskey, setCancelPasskey] = useState('');
  const [cancelErr, setCancelErr] = useState<string | null>(null);

  // Coupon Form & Inspector
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [detailCoupon, setDetailCoupon] = useState<Coupon | null>(null);
  const [cpCode, setCpCode] = useState('');
  const [cpVal, setCpVal] = useState('10');
  const [cpMin, setCpMin] = useState('2999');
  const [cpMax, setCpMax] = useState('5000');
  const [cpExpiry, setCpExpiry] = useState('2028-12-31');
  const [cpDesc, setCpDesc] = useState('');
  const [cpActive, setCpActive] = useState(true);
  const [cpShowOnCheckout, setCpShowOnCheckout] = useState(false);

  // Settings
  const [announcementText, setAnnouncementText] = useState(homepageCMS.announcementText || settings.announcementBarText || '');
  const [gstPct, setGstPct] = useState<string>(String(settings.taxRatePercentage ?? 2));
  const [rzpKey, setRzpKey] = useState(paymentSettings.razorpayKeyId || '');
  const [onlineOn, setOnlineOn] = useState(paymentSettings.onlinePaymentsEnabled !== false);
  const [codOn, setCodOn] = useState(Boolean(paymentSettings.codEnabled));

  useEffect(() => {
    setOnlineOn(paymentSettings.onlinePaymentsEnabled !== false);
    setCodOn(Boolean(paymentSettings.codEnabled));
    setRzpKey(paymentSettings.razorpayKeyId || '');
  }, [paymentSettings.onlinePaymentsEnabled, paymentSettings.codEnabled, paymentSettings.razorpayKeyId]);
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const flash = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      const [p, c, o] = await Promise.all([getAllProducts(), getAllCategories(), getAllOrders()]);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setLastSyncedAt(new Date());
      setSelectedOrder((prev) => (prev ? o.find((x) => x.id === prev.id) || prev : null));
    } finally {
      setRefreshing(false);
    }
  };

  // Keep private admin panel out of search engines while mounted
  useEffect(() => {
    const prev = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow, noarchive';
    return () => {
      if (meta && prev) meta.content = prev;
    };
  }, []);

  // Auto-lock Razorpay Key after 60s or when switching tabs
  useEffect(() => {
    if (tab !== 'settings' && rzpUnlocked) setRzpUnlocked(false);
  }, [tab, rzpUnlocked]);

  useEffect(() => {
    if (!rzpUnlocked) return;
    const t = window.setTimeout(() => setRzpUnlocked(false), 60_000);
    return () => window.clearTimeout(t);
  }, [rzpUnlocked]);

  // Idle auto-logout after 20 minutes of inactivity
  useEffect(() => {
    if (!authed) return;
    let timer = window.setTimeout(() => {
      sessionStorage.removeItem(PANEL_SESSION_KEY);
      clearAdminServerToken();
      setAuthed(false);
      setRzpUnlocked(false);
      setLoginErr('Session locked after 20 minutes of inactivity.');
    }, IDLE_TIMEOUT_MS);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        sessionStorage.removeItem(PANEL_SESSION_KEY);
        clearAdminServerToken();
        setAuthed(false);
        setRzpUnlocked(false);
        setLoginErr('Session locked after 20 minutes of inactivity.');
      }, IDLE_TIMEOUT_MS);
    };
    ['mousemove', 'keydown', 'click', 'scroll'].forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      ['mousemove', 'keydown', 'click', 'scroll'].forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    const tick = window.setInterval(() => setLiveClock(new Date()), 1000);
    return () => window.clearInterval(tick);
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    refreshAll();
    const unsub = subscribeToAllOrders(
      (liveOrders) => {
        setOrders(liveOrders);
        setLastSyncedAt(new Date());
        setSelectedOrder((prev) => (prev ? liveOrders.find((x) => x.id === prev.id) || prev : null));
      },
      (state) => setSyncState(state)
    );
    const unsubCoupons = subscribeToCoupons((liveCoupons) => {
      setCoupons(liveCoupons);
    });
    const onStore = () => refreshAll();
    window.addEventListener('b4p_store_data_changed', onStore);
    return () => {
      unsub();
      unsubCoupons();
      window.removeEventListener('b4p_store_data_changed', onStore);
    };
  }, [authed]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (lockedUntil > now) {
      const secs = Math.ceil((lockedUntil - now) / 1000);
      setLoginErr(`Too many failed attempts. Try again in ${secs}s.`);
      return;
    }
    const creds = getStoredCredHashes();
    const [idHash, passHash] = await Promise.all([
      sha256Hex(loginId.trim().toLowerCase()),
      sha256Hex(loginPass),
    ]);
    if (idHash === creds.idHash && passHash === creds.passHash) {
      // Request centralized server token in parallel (non-blocking if FIREBASE_SERVICE_ACCOUNT not set yet)
      await adminLoginServer(loginId.trim(), loginPass).catch(() => undefined);
      sessionStorage.setItem(PANEL_SESSION_KEY, '1');
      setLoginErr(null);
      setFailedAttempts(0);
      setLockedUntil(0);
      setAuthed(true);
    } else {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= LOCKOUT_AFTER) {
        setLockedUntil(Date.now() + LOCKOUT_MS);
        setFailedAttempts(0);
        setLoginErr('Too many failed attempts. Panel locked for 60 seconds.');
      } else {
        setLoginErr(`Invalid Admin ID or Password. (${LOCKOUT_AFTER - nextFails} attempts remaining)`);
      }
    }
  };

  const handleLogout = () => {
    requestTwoStep({
      title: 'Confirm Sign Out',
      summary: 'You will be signed out of /decoreapanel on this browser and must re-enter your Admin ID and Password to return.',
      confirmLabel: 'Confirm Sign Out',
      onConfirm: () => {
        sessionStorage.removeItem(PANEL_SESSION_KEY);
        clearAdminServerToken();
        setAuthed(false);
        setLoginPass('');
      },
    });
  };

  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => {
      if (!f.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          const max = 900;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPImages((prev) => [...prev, canvas.toDataURL('image/jpeg', 0.82)]);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
  };

  const moveImage = (from: number, to: number) => {
    setPImages((prev) => {
      if (to < 0 || to >= prev.length || from === to) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const setCoverImage = (idx: number) => {
    if (idx <= 0) return;
    moveImage(idx, 0);
  };

  const startEditProduct = (p: Product) => {
    setTab('products');
    setEditingId(p.id);
    setPName(p.name);
    setPSku(p.sku || '');
    setPCategory(p.category);
    setPSubCategory(p.subCategory || '');
    setPCollections((p.collections || []).join(', '));
    setPPrice(String(p.price));
    setPCompare(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setPStock(String(p.stock));
    setPMaterial(p.material || '');
    setPDimensions(p.dimensions || '');
    setPWeight(p.weight || '');
    setPShort(p.shortDescription || '');
    setPDesc(p.description || '');
    setPImages(p.images || []);
    setPVariants(p.variants?.length ? p.variants : [{ size: p.plantSize || 'Standard', price: p.price }]);
    setPFeatured(p.featured);
    setPNew(p.newArrival);
    setPBestseller(p.bestseller);
    setPIsDemo(Boolean(p.isDemo));
    setPMadeToOrder(Boolean(p.madeToOrder));
    setPLeadTime(p.leadTime || '');
    setSSupplierName(p.internal?.supplierName || '');
    setSSupplierContact(p.internal?.supplierContact || '');
    setSWholesaleCost(p.internal?.wholesaleCost !== undefined ? String(p.internal.wholesaleCost) : '');
    setSMoq(p.internal?.moq !== undefined ? String(p.internal.moq) : '');
    setSSampleStatus(p.internal?.sampleStatus || 'Pending');
    setSImagePerm(p.internal?.imagePermission || 'Demo Only');
    setSQualityStatus(p.internal?.qualityStatus || 'Unchecked');
    setSPurchaseStatus(p.internal?.purchaseStatus || 'Not Started');
    setSExpectedDispatch(p.internal?.expectedDispatch || '');
    setDetailProduct(null);
  };

  const resetProductForm = () => {
    setEditingId(null);
    setPName('');
    setPSku('');
    setPCategory('home-decor');
    setPSubCategory('');
    setPCollections('');
    setPPrice('999');
    setPCompare('');
    setPStock('10');
    setPMaterial('');
    setPDimensions('');
    setPWeight('');
    setPShort('');
    setPDesc('');
    setPImgUrl('');
    setPImages([]);
    setPVariants([{ size: 'Standard', price: 999 }]);
    setPFeatured(true);
    setPNew(true);
    setPBestseller(false);
    setPIsDemo(false);
    setPMadeToOrder(false);
    setPLeadTime('');
    setSSupplierName('');
    setSSupplierContact('');
    setSWholesaleCost('');
    setSMoq('');
    setSSampleStatus('Pending');
    setSImagePerm('Demo Only');
    setSQualityStatus('Unchecked');
    setSPurchaseStatus('Not Started');
    setSExpectedDispatch('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const basePrice = Number(pPrice) || 0;
    const vars = pVariants.filter((v) => v.size.trim()).map((v) => ({ ...v, price: Number(v.price) || basePrice }));
    const existing = editingId ? products.find((x) => x.id === editingId) : undefined;
    await saveProduct({
      ...existing,
      id: editingId || undefined,
      name: pName.trim(),
      sku: pSku.trim() || existing?.sku,
      category: pCategory,
      subCategory: pSubCategory.trim() || categories.find((c) => c.slug === pCategory)?.name || pCategory,
      collections: pCollections.split(',').map((s) => s.trim()).filter(Boolean),
      price: vars[0]?.price || basePrice,
      compareAtPrice: pCompare ? Number(pCompare) : undefined,
      stock: Number(pStock) || 0,
      material: pMaterial.trim(),
      dimensions: pDimensions.trim() || undefined,
      weight: pWeight.trim() || undefined,
      shortDescription: pShort.trim(),
      description: pDesc.trim() || pShort.trim(),
      images: pImages.length ? pImages : undefined,
      variants: vars.length ? vars : [{ size: 'Standard', price: basePrice }],
      plantSize: vars[0]?.size || 'Standard',
      featured: pFeatured,
      newArrival: pNew,
      bestseller: pBestseller,
      isDemo: pIsDemo,
      madeToOrder: pMadeToOrder,
      leadTime: pLeadTime.trim() || undefined,
      internal: {
        supplierName: sSupplierName.trim(),
        supplierContact: sSupplierContact.trim(),
        wholesaleCost: sWholesaleCost ? Number(sWholesaleCost) : undefined,
        moq: sMoq ? Number(sMoq) : undefined,
        sampleStatus: sSampleStatus,
        imagePermission: sImagePerm,
        qualityStatus: sQualityStatus,
        purchaseStatus: sPurchaseStatus,
        expectedDispatch: sExpectedDispatch.trim(),
      },
      active: true,
    });
    flash(editingId ? 'Product updated.' : 'Product saved.');
    resetProductForm();
    refreshAll();
  };

  const handleExportCSV = () => {
    const cols = ['id', 'sku', 'name', 'category', 'subCategory', 'collections', 'price', 'compareAtPrice', 'stock', 'material', 'dimensions', 'weight', 'isDemo', 'madeToOrder', 'leadTime', 'imageUrl', 'supplierName', 'supplierContact', 'wholesaleCost', 'moq', 'sampleStatus', 'imagePermission', 'qualityStatus', 'purchaseStatus', 'expectedDispatch', 'shortDescription'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = products.map((p) =>
      [
        p.id, p.sku, p.name, p.category, p.subCategory, (p.collections || []).join('|'),
        p.price, p.compareAtPrice ?? '', p.stock, p.material, p.dimensions, p.weight,
        p.isDemo ? 'true' : 'false', p.madeToOrder ? 'true' : 'false', p.leadTime,
        p.images?.[0] || '', p.internal?.supplierName, p.internal?.supplierContact,
        p.internal?.wholesaleCost ?? '', p.internal?.moq ?? '', p.internal?.sampleStatus,
        p.internal?.imagePermission, p.internal?.qualityStatus, p.internal?.purchaseStatus,
        p.internal?.expectedDispatch, p.shortDescription,
      ].map(esc).join(',')
    );
    const csv = [cols.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decorea-catalogue-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${products.length} products.`);
  };

  const parseCsvLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };

  const handleImportCSV = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        flash('CSV file appears empty.', 'err');
        return;
      }
      const headers = parseCsvLine(lines[0]).map((h) => h.trim());
      let imported = 0;
      for (let r = 1; r < lines.length; r++) {
        const vals = parseCsvLine(lines[r]);
        const row: Record<string, string> = {};
        headers.forEach((h, i) => { row[h] = (vals[i] || '').trim(); });
        if (!row.name) continue;
        await saveProduct({
          id: row.id || undefined,
          sku: row.sku || undefined,
          name: row.name,
          category: row.category || 'home-decor',
          subCategory: row.subCategory || undefined,
          collections: row.collections ? row.collections.split('|').filter(Boolean) : undefined,
          price: Number(row.price) || 0,
          compareAtPrice: row.compareAtPrice ? Number(row.compareAtPrice) : undefined,
          stock: Number(row.stock) || 0,
          material: row.material || undefined,
          dimensions: row.dimensions || undefined,
          weight: row.weight || undefined,
          isDemo: row.isDemo === 'true',
          madeToOrder: row.madeToOrder === 'true',
          leadTime: row.leadTime || undefined,
          images: row.imageUrl ? [row.imageUrl] : undefined,
          shortDescription: row.shortDescription || '',
          description: row.shortDescription || '',
          internal: {
            supplierName: row.supplierName || '',
            supplierContact: row.supplierContact || '',
            wholesaleCost: row.wholesaleCost ? Number(row.wholesaleCost) : undefined,
            moq: row.moq ? Number(row.moq) : undefined,
            sampleStatus: (row.sampleStatus as any) || 'Pending',
            imagePermission: (row.imagePermission as any) || 'Demo Only',
            qualityStatus: (row.qualityStatus as any) || 'Unchecked',
            purchaseStatus: (row.purchaseStatus as any) || 'Not Started',
            expectedDispatch: row.expectedDispatch || '',
          },
          active: true,
        });
        imported++;
      }
      refreshAll();
      flash(`Imported ${imported} products from CSV.`);
    } catch {
      flash('Could not parse CSV file.', 'err');
    }
  };

  const openOrderEditor = (o: Order) => {
    setSelectedOrder(o);
    setOCourier(o.deliveryCourier || 'Blue Dart');
    setOTracking(o.trackingNumber || '');
    setOLocation(o.currentLocation || 'DeCorea Dispatch Atelier');
    setOEta(o.estimatedDeliveryDate || '');
    setONote('');
    setCancelStep('idle');
    setCancelReason('');
    setCancelPasskey('');
  };

  /** Strictly advances the order ONE step forward — gated by 2-step verification. */
  const handleAdvanceNextStep = () => {
    if (!selectedOrder) return;
    const next = getNextOrderStatus(selectedOrder.orderStatus);
    if (!next) return;
    const targetOrder = selectedOrder;
    requestTwoStep({
      title: `Verify Status Step: ${targetOrder.orderStatus} → ${next}`,
      summary: `Order #${targetOrder.orderNumber} (${targetOrder.customerName}) will move permanently forward from "${targetOrder.orderStatus}" to "${next}". You cannot move orders backward or skip steps.`,
      confirmLabel: `Confirm & Move to ${next}`,
      onConfirm: async () => {
        setOBusy(true);
        try {
          const updated = await updateOrderStatus(
            targetOrder.id,
            next,
            oNote.trim() || undefined,
            oLocation.trim() || undefined,
            oTracking.trim() || undefined,
            oCourier.trim() || undefined,
            oEta.trim() || undefined
          );
          if (updated) {
            setSelectedOrder(updated);
            setONote('');
            flash(`Order #${updated.orderNumber} moved forward to ${next}.`);
          }
          await refreshAll();
        } catch (err: any) {
          flash(err?.message || 'Could not update status.', 'err');
        } finally {
          setOBusy(false);
        }
      },
    });
  };

  /** Updates courier / tracking / location / note WITHOUT changing step — gated by 2-step verification. */
  const handleSaveTrackingMeta = () => {
    if (!selectedOrder) return;
    const targetOrder = selectedOrder;
    requestTwoStep({
      title: `Verify Tracking Update for #${targetOrder.orderNumber}`,
      summary: `Save courier "${oCourier || '—'}", AWB "${oTracking || '—'}", location "${oLocation || '—'}", and ETA "${oEta || '—'}" without changing status (${targetOrder.orderStatus}).`,
      confirmLabel: 'Confirm & Save Tracking',
      onConfirm: async () => {
        setOBusy(true);
        try {
          const updated = await updateOrderStatus(
            targetOrder.id,
            targetOrder.orderStatus,
            oNote.trim() || 'Courier & tracking details updated.',
            oLocation.trim() || undefined,
            oTracking.trim() || undefined,
            oCourier.trim() || undefined,
            oEta.trim() || undefined
          );
          if (updated) {
            setSelectedOrder(updated);
            setONote('');
            flash(`Tracking details saved for #${updated.orderNumber}.`);
          }
          await refreshAll();
        } catch (err: any) {
          flash(err?.message || 'Could not save tracking details.', 'err');
        } finally {
          setOBusy(false);
        }
      },
    });
  };

  /** Admin 2-step cancellation (only before Shipped). */
  const handleConfirmAdminCancel = async () => {
    if (!selectedOrder || !canAdminCancelStatus(selectedOrder.orderStatus)) return;
    setOBusy(true);
    try {
      const updated = await updateOrderStatus(
        selectedOrder.id,
        'Cancelled',
        cancelReason.trim() || 'Cancelled by admin',
        oLocation.trim() || undefined,
        oTracking.trim() || undefined,
        oCourier.trim() || undefined,
        oEta.trim() || undefined
      );
      if (updated) {
        setSelectedOrder(updated);
        setCancelStep('idle');
        setCancelReason('');
        flash(`Order #${updated.orderNumber} cancelled.`);
      }
      await refreshAll();
    } catch (err: any) {
      flash(err?.message || 'Could not cancel order.', 'err');
    } finally {
      setOBusy(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'active' && (o.orderStatus === 'Delivered' || isCancelled(o))) return false;
      if (orderFilter === 'delivered' && o.orderStatus !== 'Delivered') return false;
      if (orderFilter === 'cancelled' && !isCancelled(o)) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    let list = products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (productStockFilter === 'low' && !(p.stock > 0 && p.stock <= 5)) return false;
      if (productStockFilter === 'out' && p.stock > 0) return false;
      if (productStockFilter === 'mto' && !p.madeToOrder) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subCategory || '').toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q)
      );
    });
    if (productSort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (productSort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (productSort === 'stock-asc') list = [...list].sort((a, b) => a.stock - b.stock);
    else if (productSort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, productSearch, productCatFilter, productStockFilter, productSort]);

  // Metrics
  const activeOrdersCount = orders.filter((o) => o.orderStatus !== 'Delivered' && !isCancelled(o)).length;
  const deliveredOrdersCount = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const cancelledOrdersCount = orders.filter((o) => isCancelled(o)).length;

  const subscribers: { email: string; ts: number }[] = (() => {
    try {
      return JSON.parse(localStorage.getItem('decorea_newsletter') || '[]');
    } catch {
      return [];
    }
  })();

  const NAV: { id: PanelTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <Truck className="w-4 h-4" />, badge: activeOrdersCount },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { id: 'subscribers', label: 'Newsletter', icon: <Mail className="w-4 h-4" />, badge: subscribers.length },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  // Reusable clean input style
  const inputCls =
    'w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-900';

  // ---------------- PURE WHITE LOGIN SCREEN ----------------
  if (!authed) {
    return (
      <div className="decorea-admin-ui min-h-screen bg-white text-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-gray-200 rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col items-center text-center mb-7">
            <DeCoreaLogo size={54} variant="white" />
            <h1 className="text-lg font-semibold text-gray-900 mt-4">Admin Sign In</h1>
            <p className="text-xs text-gray-600 mt-1">Sign in to manage DeCorea orders, products &amp; settings.</p>
          </div>

          {loginErr && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              {loginErr}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Admin ID / Email</label>
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter admin ID"
                autoComplete="username"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter password"
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="block w-full text-center text-xs text-gray-500 hover:text-gray-900 mt-5 cursor-pointer"
          >
            ← Back to storefront
          </button>
        </div>
      </div>
    );
  }

  // ---------------- PURE WHITE MINIMAL ADMIN PANEL ----------------
  return (
    <div className="decorea-admin-ui min-h-screen flex bg-white text-gray-900">
      {/* Desktop Sidebar — stays pinned while content scrolls */}
      <aside className="w-60 bg-white border-r border-gray-200 hidden md:flex md:sticky md:top-0 md:h-screen flex-col shrink-0">
        <div className="h-16 px-5 border-b border-gray-200 flex items-center justify-between bg-white">
          <DeCoreaLogo size={38} variant="white" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 bg-gray-100 px-2 py-0.5 rounded">Admin</span>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setTab(n.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                tab === n.id
                  ? 'bg-gray-900 text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <span className="flex items-center gap-2.5">{n.icon}{n.label}</span>
              {n.badge !== undefined && n.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
                    tab === n.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {n.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-200 space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2 px-3 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Store
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 h-16 flex items-center justify-between sticky top-0 z-20 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
              {NAV.find((n) => n.id === tab)?.label}
            </h1>
            {syncState === 'local-only' ? (
              <button
                type="button"
                onClick={() => setShowSyncSetupModal(true)}
                title="Click to enable centralized all-orders sync across every email and device"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-medium shrink-0 cursor-pointer hover:bg-amber-100"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Local Only · Enable Central Sync
              </button>
            ) : (
              <span
                title={`Last synced at ${lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium tabular-nums shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {syncState === 'server-live' || syncState === 'firestore-live' ? 'Live · All Orders' : 'Connecting...'} · {liveClock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              className="h-9 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as PanelTab)}
              className="md:hidden h-9 px-2 rounded-lg border border-gray-200 text-xs bg-white text-gray-900"
            >
              {NAV.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden h-9 px-2.5 rounded-lg border border-gray-200 text-xs text-gray-700"
            >
              Logout
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hidden sm:inline-flex h-9 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Storefront
            </button>
          </div>
        </header>

        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-xs font-medium flex items-center gap-2 border ${
              toast.type === 'err'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-gray-900 border-gray-900 text-white'
            }`}
          >
            {toast.type === 'err' ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
            <span>{toast.msg}</span>
          </div>
        )}

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ---------------- OVERVIEW & LIVE ANALYTICS ---------------- */}
          {tab === 'overview' && (
            <AdminAnalyticsView
              orders={orders}
              products={products}
              categories={categories}
              onManageOrder={openOrderEditor}
              onEditProduct={startEditProduct}
              onGoTab={(nextTab) => setTab(nextTab)}
            />
          )}

          {/* ---------------- ORDERS & STRICT FORWARD TRACKING ---------------- */}
          {tab === 'orders' && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {syncState === 'local-only' && (
                <div className="px-4 sm:px-5 py-3 bg-amber-50 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
                  <span>
                    <strong>Showing local browser orders only.</strong> To view orders from <em>every</em> customer email on any device, finish centralized cloud sync (1-time setup).
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSyncSetupModal(true)}
                    className="px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-800 text-white text-[11px] font-semibold shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    Connect All Orders
                  </button>
                </div>
              )}
              <div className="p-4 sm:p-5 border-b border-gray-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                  {([
                    { id: 'all', label: `All (${orders.length})` },
                    { id: 'active', label: `Active (${activeOrdersCount})` },
                    { id: 'delivered', label: `Delivered (${deliveredOrdersCount})` },
                    { id: 'cancelled', label: `Cancelled (${cancelledOrdersCount})` },
                  ] as const).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                        orderFilter === f.id
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full lg:w-72">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order #, name, phone..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-900"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-xs text-gray-500 py-12 text-center">No matching orders found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Order #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4">Tracking</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredOrders.map((o) => {
                        const cancelled = isCancelled(o);
                        const next = getNextOrderStatus(o.orderStatus);
                        return (
                          <tr
                            key={o.id}
                            className={cancelled ? 'grayscale bg-gray-50 text-gray-500' : 'hover:bg-gray-50'}
                          >
                            <td className="py-3.5 px-4 font-mono font-semibold text-gray-900 whitespace-nowrap">
                              #{o.orderNumber}
                              <div className="text-[10px] font-sans font-normal text-gray-500">
                                {new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </div>
                              {o.invoiceNumber && (
                                <div className="text-[9.5px] font-mono text-gray-400">{o.invoiceNumber}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-900">{o.customerName}</div>
                              <div className="text-gray-600 text-[11px]">{o.customerPhone}</div>
                              {o.customerEmail && <div className="text-gray-400 text-[10.5px] truncate max-w-[180px]">{o.customerEmail}</div>}
                              <div className="text-gray-500 text-[10.5px]">
                                {[o.shippingAddress?.city, o.shippingAddress?.state, o.shippingAddress?.pincode].filter(Boolean).join(', ') || '—'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 min-w-[180px]">
                              <div className="space-y-1.5">
                                {(o.items || []).slice(0, 2).map((it, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <img src={it.image} alt="" className="w-8 h-8 rounded border border-gray-200 bg-white object-contain p-0.5 shrink-0" />
                                    <div className="min-w-0">
                                      <p className="font-medium text-gray-900 truncate max-w-[140px]">{it.name}</p>
                                      <p className="text-[10px] text-gray-500">Qty {it.quantity} · ₹{(it.price * it.quantity).toLocaleString('en-IN')}</p>
                                    </div>
                                  </div>
                                ))}
                                {(o.items?.length || 0) > 2 && (
                                  <span className="text-[10px] text-gray-500">+{(o.items?.length || 0) - 2} more item(s)</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="text-[11px] font-semibold text-gray-900 block">
                                {getPaidViaLabel(o)}
                              </span>
                              <span className="text-[10px] text-gray-500 uppercase">
                                {o.paymentStatus}
                                {o.couponCode ? ` · Coupon: ${o.couponCode}` : ''}
                              </span>
                              {o.razorpayPaymentId && (
                                <div className="text-[10px] font-mono text-gray-400">Ref: {o.razorpayPaymentId}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-gray-900">₹{o.total.toLocaleString('en-IN')}</div>
                              <div className="text-[10px] text-gray-500">
                                Sub ₹{(o.subtotal ?? o.total).toLocaleString('en-IN')}
                                {(o.tax || 0) > 0 ? ` · GST ₹${o.tax}` : ''}
                              </div>
                              {(o.discount || 0) > 0 && (
                                <div className="text-[10px] text-emerald-700">Disc −₹{o.discount}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {o.trackingNumber ? (
                                <div className="text-gray-800">
                                  <div className="font-medium">{o.deliveryCourier || 'Courier'}</div>
                                  <div className="font-mono text-[10.5px]">{o.trackingNumber}</div>
                                </div>
                              ) : (
                                <span className="text-gray-400">{o.currentLocation || 'Pending dispatch'}</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${statusBadgeClass(o.orderStatus)}`}>
                                {o.orderStatus}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openOrderEditor(o)}
                                className="px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-medium cursor-pointer"
                              >
                                {cancelled ? 'View' : next ? 'Update' : 'Details'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ---------------- PRODUCTS & UPLOAD ---------------- */}
          {tab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveProduct} className="lg:col-span-5 lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto bg-white border border-gray-200 rounded-xl p-5 space-y-3.5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h2 className="text-sm font-semibold text-gray-900">{editingId ? 'Edit Product' : 'Add Product'}</h2>
                  {editingId && (
                    <button type="button" onClick={resetProductForm} className="text-xs text-gray-500 underline cursor-pointer">
                      Cancel
                    </button>
                  )}
                </div>

                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); handleImageFiles(e.dataTransfer.files); }}
                  className="border border-dashed border-gray-300 rounded-lg bg-gray-50 p-4 text-center cursor-pointer hover:border-gray-900"
                >
                  <Upload className="w-4 h-4 mx-auto text-gray-500" />
                  <p className="text-xs text-gray-600 mt-1">Click or drag images to upload</p>
                  <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageFiles(e.target.files)} />
                </div>
                <div className="flex gap-2">
                  <input type="url" value={pImgUrl} onChange={(e) => setPImgUrl(e.target.value)} placeholder="Or paste image URL..." className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <button type="button" onClick={() => { if (pImgUrl.trim()) { setPImages((prev) => [...prev, pImgUrl.trim()]); setPImgUrl(''); } }} className="px-3 h-9 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium cursor-pointer">
                    Add
                  </button>
                </div>
                {pImages.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px] text-gray-500">
                      <span className="font-semibold text-gray-700">Photo Order ({pImages.length})</span>
                      <span>Drag or use arrows · #1 is cover</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {pImages.map((img, i) => (
                        <div
                          key={`${i}-${img.slice(0, 24)}`}
                          draggable
                          onDragStart={() => setDragImgIdx(i)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (dragImgIdx !== null && dragImgIdx !== i) {
                              moveImage(dragImgIdx, i);
                            }
                            setDragImgIdx(null);
                          }}
                          onDragEnd={() => setDragImgIdx(null)}
                          className={`group relative rounded-lg border bg-white overflow-hidden cursor-grab active:cursor-grabbing transition-all ${
                            dragImgIdx === i
                              ? 'border-gray-900 ring-2 ring-gray-900/20 opacity-60'
                              : i === 0
                              ? 'border-gray-900'
                              : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          <div className="aspect-square w-full bg-white">
                            <img src={img} alt={`Product photo ${i + 1}`} className="w-full h-full object-contain p-1 pointer-events-none" />
                          </div>
                          <span
                            className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold leading-none ${
                              i === 0 ? 'bg-gray-900 text-white' : 'bg-white/95 text-gray-700 border border-gray-200'
                            }`}
                          >
                            {i === 0 ? '#1 Cover' : `#${i + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                            aria-label="Remove photo"
                            className="absolute top-1 right-1 bg-gray-900/90 hover:bg-red-600 text-white rounded p-0.5 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          <div className="flex items-center justify-between gap-0.5 px-1 py-1 bg-gray-50 border-t border-gray-100">
                            <button
                              type="button"
                              disabled={i === 0}
                              onClick={() => moveImage(i, i - 1)}
                              title="Move left"
                              aria-label="Move photo earlier"
                              className="p-0.5 rounded hover:bg-gray-200 disabled:opacity-25 text-gray-700 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            {i > 0 ? (
                              <button
                                type="button"
                                onClick={() => setCoverImage(i)}
                                title="Set as Cover (#1)"
                                className="px-1 py-0.5 rounded bg-white border border-gray-200 hover:border-gray-900 text-[9px] font-semibold text-gray-700 inline-flex items-center gap-0.5 cursor-pointer"
                              >
                                <Star className="w-2.5 h-2.5" /> #1
                              </button>
                            ) : (
                              <span className="text-[9px] font-semibold text-emerald-700">Main</span>
                            )}
                            <button
                              type="button"
                              disabled={i === pImages.length - 1}
                              onClick={() => moveImage(i, i + 1)}
                              title="Move right"
                              aria-label="Move photo later"
                              className="p-0.5 rounded hover:bg-gray-200 disabled:opacity-25 text-gray-700 cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <input required type="text" value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Product Name *" className={inputCls} />

                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={pSku} onChange={(e) => setPSku(e.target.value)} placeholder="SKU (e.g. DC-HD-025)" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="text" value={pCollections} onChange={(e) => setPCollections(e.target.value)} placeholder="Collections (comma sep)" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-white">
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input type="text" value={pSubCategory} onChange={(e) => setPSubCategory(e.target.value)} placeholder="Sub-category" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input required type="number" value={pPrice} onChange={(e) => { setPPrice(e.target.value); setPVariants((prev) => prev.length ? [{ ...prev[0], price: Number(e.target.value) || 0 }, ...prev.slice(1)] : prev); }} placeholder="Price ₹" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="number" value={pCompare} onChange={(e) => setPCompare(e.target.value)} placeholder="MRP ₹" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="number" value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Stock" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>

                <input type="text" value={pMaterial} onChange={(e) => setPMaterial(e.target.value)} placeholder="Material" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={pDimensions} onChange={(e) => setPDimensions(e.target.value)} placeholder="Dimensions" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="text" value={pWeight} onChange={(e) => setPWeight(e.target.value)} placeholder="Weight" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>
                <input type="text" value={pShort} onChange={(e) => setPShort(e.target.value)} placeholder="Short summary" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <textarea rows={2} value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Full description" className="w-full p-3 rounded-lg border border-gray-200 text-xs" />

                <div className="flex flex-wrap gap-3 text-xs text-gray-700">
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} className="accent-gray-900" /> Featured</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pNew} onChange={(e) => setPNew(e.target.checked)} className="accent-gray-900" /> New</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pBestseller} onChange={(e) => setPBestseller(e.target.checked)} className="accent-gray-900" /> Bestseller</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pMadeToOrder} onChange={(e) => setPMadeToOrder(e.target.checked)} className="accent-gray-900" /> Made to Order</label>
                </div>
                {pMadeToOrder && (
                  <input type="text" value={pLeadTime} onChange={(e) => setPLeadTime(e.target.value)} placeholder="Lead time (e.g. 2–3 weeks)" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                )}

                <div className="border-t border-gray-100 pt-3 space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    Internal Sourcing (Hidden from Customers)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={sSupplierName} onChange={(e) => setSSupplierName(e.target.value)} placeholder="Supplier Name" className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-gray-50" />
                    <input type="text" value={sSupplierContact} onChange={(e) => setSSupplierContact(e.target.value)} placeholder="Supplier Contact" className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-gray-50" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" value={sWholesaleCost} onChange={(e) => setSWholesaleCost(e.target.value)} placeholder="Cost ₹" className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-gray-50" />
                    <input type="number" value={sMoq} onChange={(e) => setSMoq(e.target.value)} placeholder="MOQ" className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-gray-50" />
                    <input type="text" value={sExpectedDispatch} onChange={(e) => setSExpectedDispatch(e.target.value)} placeholder="Dispatch" className="h-9 px-2.5 rounded-lg border border-gray-200 text-xs bg-gray-50" />
                  </div>
                </div>

                <button type="submit" className="w-full h-10 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium cursor-pointer">
                  {editingId ? 'Save Changes' : 'Publish Product'}
                </button>
              </form>

              <div className="lg:col-span-7 lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1 space-y-4">
                <div className="lg:sticky lg:top-0 lg:z-10 lg:bg-white lg:pb-3 space-y-2 border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="relative flex-1 max-w-xs">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search name, SKU, material..."
                        className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-gray-900"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input ref={csvRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { handleImportCSV(e.target.files?.[0]); e.target.value = ''; }} />
                      <button type="button" onClick={() => csvRef.current?.click()} className="px-3 h-9 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                        Import CSV
                      </button>
                      <button type="button" onClick={handleExportCSV} className="px-3 h-9 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                        Export CSV
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          requestTwoStep({
                            title: 'Restore Default Catalogue',
                            summary: `This will restore the default DeCorea catalogue and may overwrite local edits.`,
                            confirmLabel: 'Confirm Restore',
                            tone: 'danger',
                            requirePasskey: true,
                            onConfirm: async () => {
                              await resetCatalogueToDefaults();
                              await refreshAll();
                              flash('Default catalogue restored.');
                            },
                          })
                        }
                        className="px-2.5 h-9 rounded-lg text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    </div>
                  </div>
                  {/* Rich Filter & Sort Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={productCatFilter}
                      onChange={(e) => setProductCatFilter(e.target.value)}
                      className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-[11px] text-gray-700"
                    >
                      <option value="all">All Categories ({products.length})</option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={productStockFilter}
                      onChange={(e) => setProductStockFilter(e.target.value as any)}
                      className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-[11px] text-gray-700"
                    >
                      <option value="all">All Stock</option>
                      <option value="low">Low Stock (≤5)</option>
                      <option value="out">Out of Stock</option>
                      <option value="mto">Made to Order</option>
                    </select>
                    <select
                      value={productSort}
                      onChange={(e) => setProductSort(e.target.value as any)}
                      className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-[11px] text-gray-700"
                    >
                      <option value="default">Default Order</option>
                      <option value="name">Name (A–Z)</option>
                      <option value="price-asc">Price: Low → High</option>
                      <option value="price-desc">Price: High → Low</option>
                      <option value="stock-asc">Stock: Low → High</option>
                    </select>
                    <span className="text-[11px] text-gray-400 ml-auto">{filteredProducts.length} shown</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredProducts.map((p) => {
                    const disc = p.compareAtPrice && p.compareAtPrice > p.price ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : null;
                    return (
                    <div key={p.id} className="bg-white border border-gray-200 hover:border-gray-300 rounded-xl p-3 flex gap-3 items-start transition-colors">
                      <div className="relative w-16 h-16 bg-white border border-gray-200 rounded-lg shrink-0 overflow-hidden p-1">
                        <PlantImage src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                        <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-gray-900/80 text-white text-[8.5px] font-mono leading-tight">
                          {p.images?.length || 0}p
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-[10px] font-mono text-gray-400 truncate">{p.sku} · {p.category}</p>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold shrink-0 ${
                              p.stock <= 0 ? 'bg-red-50 text-red-700' : p.stock <= 5 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {p.stock <= 0 ? 'Out' : `${p.stock} in stock`}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-gray-900 truncate mt-0.5">{p.name}</p>
                        <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                          <span className="font-semibold text-gray-900">₹{p.price.toLocaleString('en-IN')}</span>
                          {p.compareAtPrice && p.compareAtPrice > p.price && (
                            <span className="text-gray-400 line-through text-[10px]">₹{p.compareAtPrice.toLocaleString('en-IN')}</span>
                          )}
                          {disc && <span className="text-[9.5px] font-semibold text-emerald-700">-{disc}%</span>}
                        </div>
                        {p.material && (
                          <p className="text-[10px] text-gray-400 truncate mt-0.5">{p.material}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setDetailProduct(p)}
                            className="text-gray-600 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> Details
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            className="text-gray-800 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestTwoStep({
                                title: `Delete Product "${p.name}"`,
                                summary: `SKU ${p.sku} will be removed from the storefront catalog.`,
                                confirmLabel: 'Confirm Delete',
                                tone: 'danger',
                                requirePasskey: true,
                                onConfirm: async () => {
                                  await deleteProduct(p.id);
                                  await refreshAll();
                                  flash('Product deleted.');
                                },
                              })
                            }
                            className="text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );})}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- CATEGORIES ---------------- */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!cName.trim()) return;
                  await saveCategory({
                    id: editingCatId || undefined,
                    name: cName.trim(),
                    slug: cSlug.trim() || undefined,
                    description: cDesc.trim(),
                    subCategories: cSubs.split(',').map((s) => s.trim()).filter(Boolean),
                    active: true,
                  });
                  setEditingCatId(null);
                  setCName(''); setCSlug(''); setCSubs(''); setCDesc('');
                  refreshAll();
                  flash(editingCatId ? 'Category updated.' : 'Category saved.');
                }}
                className="lg:col-span-4 lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto bg-white border border-gray-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <h2 className="text-sm font-semibold text-gray-900">{editingCatId ? 'Edit Category' : 'Add Category'}</h2>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCName(''); setCSlug(''); setCSubs(''); setCDesc('');
                      }}
                      className="text-xs text-gray-500 underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <input required type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name *" className={inputCls} />
                <input type="text" value={cSlug} onChange={(e) => setCSlug(e.target.value)} placeholder="Slug (auto if blank)" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <input type="text" value={cSubs} onChange={(e) => setCSubs(e.target.value)} placeholder="Sub-categories (comma sep)" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <textarea rows={2} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Description" className="w-full p-3 rounded-lg border border-gray-200 text-xs" />
                <button type="submit" className="w-full h-9 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium cursor-pointer">
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> {editingCatId ? 'Save Changes' : 'Save Category'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    requestTwoStep({
                      title: 'Restore Default Categories',
                      summary: 'This will restore the default DeCorea category structure and may overwrite local category changes.',
                      confirmLabel: 'Confirm Restore',
                      tone: 'danger',
                      requirePasskey: true,
                      onConfirm: async () => {
                        await restoreInitialCategories();
                        await refreshAll();
                        flash('Default categories restored.');
                      },
                    })
                  }
                  className="w-full h-9 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Restore Defaults
                </button>
              </form>
              <div className="lg:col-span-8 lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                {categories.map((c) => {
                  const catProdCount = products.filter((p) => p.category === c.slug).length;
                  return (
                    <div key={c.id} className="bg-white border border-gray-200 hover:border-gray-300 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{c.name}</p>
                            <p className="text-[11px] font-mono text-gray-500">/{c.slug}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-semibold shrink-0 tabular-nums">
                            {catProdCount} items
                          </span>
                        </div>
                        {c.description && <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{c.description}</p>}
                        {c.subCategories?.length > 0 && (
                          <p className="text-[11px] text-gray-500 mt-1.5 line-clamp-1">{c.subCategories.join(' · ')}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 pt-2.5 border-t border-gray-100 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setDetailCategory(c)}
                          className="text-gray-700 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" /> Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(c.id);
                            setCName(c.name);
                            setCSlug(c.slug);
                            setCSubs((c.subCategories || []).join(', '));
                            setCDesc(c.description || '');
                          }}
                          className="text-gray-800 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestTwoStep({
                              title: `Delete Category "${c.name}"`,
                              summary: `Category /${c.slug} (${catProdCount} linked products) will be permanently removed from admin listings.`,
                              confirmLabel: 'Confirm Delete',
                              tone: 'danger',
                              requirePasskey: true,
                              onConfirm: async () => {
                                await deleteCategory(c.id);
                                await refreshAll();
                                flash('Category removed.');
                              },
                            })
                          }
                          className="text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1 cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------- COUPONS ---------------- */}
          {tab === 'coupons' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cpCode.trim()) return;
                  const existing = editingCouponId ? coupons.find((x) => x.id === editingCouponId) : undefined;
                  const updatedCoupon: Coupon = {
                    id: editingCouponId || `cp-${Date.now()}`,
                    code: cpCode.toUpperCase().trim(),
                    discountType: 'percentage',
                    discountValue: Number(cpVal) || 10,
                    minOrderValue: Number(cpMin) || 0,
                    maxDiscount: Number(cpMax) || 5000,
                    expiryDate: cpExpiry || '2028-12-31',
                    usedCount: existing?.usedCount || 0,
                    active: cpActive,
                    showOnCheckout: cpShowOnCheckout,
                    description: cpDesc.trim() || `${cpVal}% off above ₹${cpMin}`,
                  };
                  const next = editingCouponId
                    ? coupons.map((x) => (x.id === editingCouponId ? updatedCoupon : x))
                    : [updatedCoupon, ...coupons];
                  setCoupons(next);
                  void syncAdminCoupons(next);
                  setEditingCouponId(null);
                  setCpCode(''); setCpVal('10'); setCpMin('2999'); setCpMax('5000'); setCpExpiry('2028-12-31'); setCpDesc(''); setCpActive(true); setCpShowOnCheckout(false);
                  flash(editingCouponId ? 'Coupon updated live.' : 'Coupon created live.');
                }}
                className="md:col-span-4 md:sticky md:top-[84px] md:max-h-[calc(100vh-108px)] md:overflow-y-auto bg-white border border-gray-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <h2 className="text-sm font-semibold text-gray-900">{editingCouponId ? 'Edit Coupon' : 'Create Coupon'}</h2>
                  {editingCouponId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponId(null);
                        setCpCode(''); setCpVal('10'); setCpMin('2999'); setCpMax('5000'); setCpExpiry('2028-12-31'); setCpDesc(''); setCpActive(true); setCpShowOnCheckout(false);
                      }}
                      className="text-xs text-gray-500 underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <input required type="text" value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. LUXE20)" className={`${inputCls} uppercase font-mono`} />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={cpVal} onChange={(e) => setCpVal(e.target.value)} placeholder="Discount %" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="number" value={cpMin} onChange={(e) => setCpMin(e.target.value)} placeholder="Min Order ₹" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={cpMax} onChange={(e) => setCpMax(e.target.value)} placeholder="Max Discount ₹" className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                  <input type="date" value={cpExpiry} onChange={(e) => setCpExpiry(e.target.value)} className="h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                </div>
                <input type="text" value={cpDesc} onChange={(e) => setCpDesc(e.target.value)} placeholder="Short description" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <div className="space-y-2 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={cpActive} onChange={(e) => setCpActive(e.target.checked)} className="accent-gray-900" />
                    Active &amp; usable at checkout
                  </label>
                  <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={cpShowOnCheckout} onChange={(e) => setCpShowOnCheckout(e.target.checked)} className="accent-gray-900 mt-0.5" />
                    <span>
                      <strong className="text-gray-900">Show publicly on Checkout screen</strong>
                      <span className="block text-[10.5px] text-gray-500">Uncheck to keep this code private (manual entry only).</span>
                    </span>
                  </label>
                </div>
                <button type="submit" className="w-full h-9 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium cursor-pointer">
                  {editingCouponId ? 'Save Changes' : 'Save Coupon'}
                </button>
              </form>
              <div className="md:col-span-8 md:max-h-[calc(100vh-108px)] md:overflow-y-auto md:pr-1 space-y-3">
                {coupons.map((cp) => (
                  <div key={cp.id} className="bg-white border border-gray-200 hover:border-gray-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono font-semibold text-sm text-gray-900">{cp.code}</p>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${cp.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                          {cp.active ? 'Active' : 'Paused'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${cp.showOnCheckout === true ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-neutral-100 text-neutral-600 border border-neutral-200'}`}>
                          {cp.showOnCheckout === true ? 'Visible on Checkout' : 'Hidden (Private)'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {cp.discountValue}% off · Min ₹{cp.minOrderValue.toLocaleString('en-IN')} · Used {cp.usedCount || 0}× · Exp {cp.expiryDate}
                      </p>
                      {cp.description && <p className="text-[11px] text-gray-500 mt-0.5 truncate">{cp.description}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !(cp.showOnCheckout === true);
                          const next = coupons.map((x) =>
                            x.id === cp.id ? { ...x, showOnCheckout: nextVal } : x
                          );
                          setCoupons(next);
                          void syncAdminCoupons(next);
                          flash(`${cp.code} is now ${nextVal ? 'visible on Checkout' : 'hidden (private)'}.`);
                        }}
                        className={`px-2.5 py-1 rounded-lg border font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          cp.showOnCheckout === true
                            ? 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {cp.showOnCheckout === true ? (
                          <><EyeOff className="w-3 h-3" /> Hide</>
                        ) : (
                          <><Eye className="w-3 h-3" /> Show</>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailCoupon(cp)}
                        className="text-gray-700 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCouponId(cp.id);
                          setCpCode(cp.code);
                          setCpVal(String(cp.discountValue));
                          setCpMin(String(cp.minOrderValue));
                          setCpMax(String(cp.maxDiscount || 5000));
                          setCpExpiry(cp.expiryDate || '2028-12-31');
                          setCpDesc(cp.description || '');
                          setCpActive(cp.active !== false);
                          setCpShowOnCheckout(cp.showOnCheckout === true);
                        }}
                        className="text-gray-800 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          requestTwoStep({
                            title: `Delete Coupon "${cp.code}"`,
                            summary: `Customers will no longer be able to apply coupon code ${cp.code}.`,
                            confirmLabel: 'Confirm Delete',
                            tone: 'danger',
                            requirePasskey: true,
                            onConfirm: () => {
                              const next = coupons.filter((x) => x.id !== cp.id);
                              setCoupons(next);
                              void syncAdminCoupons(next, cp.id);
                              flash('Coupon deleted live.');
                            },
                          })
                        }
                        className="text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- NEWSLETTER ---------------- */}
          {tab === 'subscribers' && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">Newsletter Subscribers ({subscribers.length})</h2>
              {subscribers.length === 0 ? (
                <p className="text-xs text-gray-500">No sign-ups yet.</p>
              ) : (
                <ul className="divide-y divide-gray-100 text-sm">
                  {subscribers.map((s, i) => (
                    <li key={i} className="py-2.5 flex justify-between">
                      <span>{s.email}</span>
                      <span className="text-xs text-gray-400">{new Date(s.ts).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ---------------- SETTINGS ---------------- */}
          {tab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                <h2 className="text-sm font-semibold text-gray-900">Storefront &amp; Payments</h2>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Announcement Bar Text</label>
                  <input type="text" value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">GST Tax Rate (%)</label>
                  <input type="number" min={0} max={28} step="0.5" value={gstPct} onChange={(e) => setGstPct(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-gray-700">Razorpay Key ID (Protected)</label>
                    {rzpUnlocked ? (
                      <button
                        type="button"
                        onClick={() => setRzpUnlocked(false)}
                        className="text-[11px] font-medium text-gray-600 hover:text-gray-900 underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" /> Lock Key
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setRzpUnlockPass('');
                          setRzpUnlockErr(null);
                          setRzpUnlockModal(true);
                        }}
                        className="text-[11px] font-semibold text-gray-900 hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" /> Unlock with Password
                      </button>
                    )}
                  </div>
                  <input
                    type={rzpUnlocked ? 'text' : 'password'}
                    disabled={!rzpUnlocked}
                    value={rzpUnlocked ? rzpKey : rzpKey ? '••••••••••••••••••••••••' : ''}
                    onChange={(e) => setRzpKey(e.target.value)}
                    placeholder={rzpUnlocked ? 'Enter Razorpay public key' : 'Protected — unlock with admin password'}
                    autoComplete="off"
                    className={`${inputCls} ${!rzpUnlocked ? 'bg-gray-50 text-gray-500 cursor-not-allowed tracking-widest' : 'font-mono text-xs'}`}
                  />
                  <p className="text-[10.5px] text-gray-500 mt-1">
                    {rzpUnlocked
                      ? 'Key unlocked for editing. Automatically re-locks in 60 seconds.'
                      : 'Hidden for security. Enter your admin password to view or change.'}
                  </p>
                </div>
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-gray-900">Allowed Payment Methods at Checkout</label>
                    <span className="text-[10.5px] font-medium text-gray-500">Live · India Delivery Only</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${onlineOn ? 'border-emerald-300 bg-emerald-50/50' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-gray-900">Online Payment</span>
                        <span className="block text-[10.5px] text-gray-500 mt-0.5">UPI, Cards, Net Banking &amp; Wallets</span>
                        <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${onlineOn ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>
                          {onlineOn ? 'ENABLED' : 'DISABLED'}
                        </span>
                      </div>
                      <input type="checkbox" checked={onlineOn} onChange={(e) => setOnlineOn(e.target.checked)} className="w-4 h-4 mt-0.5 accent-gray-900 shrink-0 cursor-pointer" />
                    </label>
                    <label className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${codOn ? 'border-emerald-300 bg-emerald-50/50' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-gray-900">Cash on Delivery (COD)</span>
                        <span className="block text-[10.5px] text-gray-500 mt-0.5">Pay upon delivery (India only)</span>
                        <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${codOn ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>
                          {codOn ? 'ENABLED' : 'DISABLED'}
                        </span>
                      </div>
                      <input type="checkbox" checked={codOn} onChange={(e) => setCodOn(e.target.checked)} className="w-4 h-4 mt-0.5 accent-gray-900 shrink-0 cursor-pointer" />
                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestTwoStep({
                      title: 'Confirm Store & Payment Settings Update',
                      summary: `Save announcement text, GST=${Number(gstPct) || 0}%, Razorpay Key (${rzpUnlocked ? 'updated' : 'hidden / unchanged'}), Online=${onlineOn ? 'ON' : 'OFF'}, COD=${codOn ? 'ON' : 'OFF'}.`,
                      confirmLabel: 'Confirm Save Settings',
                      onConfirm: async () => {
                        await updateStoreSettings({ ...settings, announcementBarText: announcementText, taxRatePercentage: Math.max(0, Number(gstPct) || 0) });
                        await updateHomepageCMS({ ...homepageCMS, announcementText });
                        await updatePaymentSettings({ ...paymentSettings, razorpayKeyId: rzpKey, onlinePaymentsEnabled: onlineOn, codEnabled: codOn });
                        setRzpUnlocked(false);
                        flash('Store settings saved.');
                      },
                    })
                  }
                  className="px-5 h-9 rounded-lg bg-gray-900 text-white text-xs font-medium cursor-pointer"
                >
                  Save Settings
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                <h2 className="text-sm font-semibold text-gray-900">Admin Panel Login Security</h2>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">New Admin ID / Email</label>
                  <input type="text" value={newAdminId} onChange={(e) => setNewAdminId(e.target.value)} placeholder="Leave blank to keep current ID" className={inputCls} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">New Password</label>
                  <input type="password" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} placeholder="Leave blank to keep current" className={inputCls} autoComplete="new-password" />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestTwoStep({
                      title: 'Confirm Admin Credentials Update',
                      summary: `Save updated admin login credentials (stored securely as SHA-256 hashes — never plain text).`,
                      confirmLabel: 'Confirm Update Credentials',
                      tone: 'danger',
                      requirePasskey: true,
                      onConfirm: async () => {
                        const current = getStoredCredHashes();
                        const idHash = newAdminId.trim() ? await sha256Hex(newAdminId.trim().toLowerCase()) : current.idHash;
                        const passHash = newAdminPass.trim() ? await sha256Hex(newAdminPass.trim()) : current.passHash;
                        localStorage.setItem(PANEL_CREDS_KEY, JSON.stringify({ idHash, passHash }));
                        setNewAdminId('');
                        setNewAdminPass('');
                        flash('Admin credentials updated securely (SHA-256 hashed).');
                      },
                    })
                  }
                  className="px-5 h-9 rounded-lg bg-gray-900 text-white text-xs font-medium cursor-pointer"
                >
                  Update Credentials
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ---------------- PRODUCT DETAIL INSPECTOR MODAL ---------------- */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setDetailProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200"
          >
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-3 z-10">
              <div className="min-w-0">
                <p className="text-[10px] font-mono text-gray-400">{detailProduct.sku} · {detailProduct.category}</p>
                <h2 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{detailProduct.name}</h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`/product/${detailProduct.slug}`)}
                  className="h-8 px-2.5 rounded-lg border border-gray-200 text-xs text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Live Page
                </button>
                <button
                  type="button"
                  onClick={() => startEditProduct(detailProduct)}
                  className="h-8 px-3 rounded-lg bg-gray-900 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-5 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                  Gallery Photos in Storefront Order ({detailProduct.images?.length || 0})
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {(detailProduct.images || []).map((img, i) => (
                    <div key={i} className="relative aspect-square rounded-lg border border-gray-200 bg-white overflow-hidden p-1">
                      <img src={img} alt="" className="w-full h-full object-contain" />
                      <span className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${i === 0 ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-700'}`}>
                        {i === 0 ? '#1 Cover' : `#${i + 1}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div><span className="text-[10px] text-gray-400 uppercase block">Price</span><span className="font-semibold text-gray-900">₹{detailProduct.price.toLocaleString('en-IN')}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">MRP</span><span className="font-medium text-gray-600">{detailProduct.compareAtPrice ? `₹${detailProduct.compareAtPrice.toLocaleString('en-IN')}` : '—'}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Stock</span><span className="font-semibold text-gray-900">{detailProduct.stock} units</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Type</span><span className="font-medium text-gray-700">{detailProduct.madeToOrder ? 'Made to Order' : 'Ready to Ship'}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Material</span><span className="text-gray-800">{detailProduct.material || '—'}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Dimensions</span><span className="text-gray-800">{detailProduct.dimensions || '—'}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Weight</span><span className="text-gray-800">{detailProduct.weight || '—'}</span></div>
                <div><span className="text-[10px] text-gray-400 uppercase block">Sub-category</span><span className="text-gray-800">{detailProduct.subCategory || '—'}</span></div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-gray-900">Description</p>
                <p className="text-gray-600 leading-relaxed">{detailProduct.shortDescription}</p>
                {detailProduct.description && detailProduct.description !== detailProduct.shortDescription && (
                  <p className="text-gray-600 leading-relaxed">{detailProduct.description}</p>
                )}
              </div>

              {(detailProduct.collections || []).length > 0 && (
                <div>
                  <p className="font-semibold text-gray-900 mb-1.5">Collections</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailProduct.collections?.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-[10.5px] text-gray-700">{c}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-4 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Internal Sourcing (Admin Only — Hidden on Storefront)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
                  <div><span className="text-gray-400 block">Supplier</span><span className="text-gray-800">{detailProduct.internal?.supplierName || '—'}</span></div>
                  <div><span className="text-gray-400 block">Contact</span><span className="text-gray-800">{detailProduct.internal?.supplierContact || '—'}</span></div>
                  <div><span className="text-gray-400 block">Wholesale Cost</span><span className="text-gray-800">{detailProduct.internal?.wholesaleCost !== undefined ? `₹${detailProduct.internal.wholesaleCost}` : '—'}</span></div>
                  <div><span className="text-gray-400 block">MOQ</span><span className="text-gray-800">{detailProduct.internal?.moq ?? '—'}</span></div>
                  <div><span className="text-gray-400 block">Sample Status</span><span className="text-gray-800">{detailProduct.internal?.sampleStatus || '—'}</span></div>
                  <div><span className="text-gray-400 block">Dispatch</span><span className="text-gray-800">{detailProduct.internal?.expectedDispatch || '—'}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ORDER DETAIL & STRICT ONE-STEP FORWARD MODAL ---------------- */}
      {selectedOrder && (() => {
        const cancelled = isCancelled(selectedOrder);
        const terminal = isTerminalOrderStatus(selectedOrder.orderStatus);
        const nextStatus = getNextOrderStatus(selectedOrder.orderStatus);
        const currentIdx = ORDER_FLOW.indexOf(selectedOrder.orderStatus);
        const cancellable = canAdminCancelStatus(selectedOrder.orderStatus);

        return (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setSelectedOrder(null)}>
            <div
              onClick={(e) => e.stopPropagation()}
              className={`bg-white rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200 ${
                cancelled ? 'grayscale' : ''
              }`}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-3 z-10">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-gray-900 font-mono">#{selectedOrder.orderNumber}</h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadgeClass(selectedOrder.orderStatus)}`}>
                      {selectedOrder.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedOrder.customerName} · {selectedOrder.customerPhone} · ₹{selectedOrder.total.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printInvoice(selectedOrder, settings)}
                    className="h-8 px-2.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> Invoice
                  </button>
                  <button type="button" onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-5 text-xs">
                {/* Strict Sequential Forward-Only Progress Timeline */}
                {!cancelled && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">Order Progression (Forward Only · One Step at a Time)</span>
                      <span className="text-[11px] text-gray-500">
                        Step {currentIdx >= 0 ? currentIdx + 1 : 1} of {ORDER_FLOW.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {ORDER_FLOW.map((step, i) => {
                        const done = currentIdx >= 0 && i < currentIdx;
                        const curr = i === currentIdx;
                        return (
                          <div key={step} className="flex flex-col items-center text-center">
                            <div
                              className={`w-full h-1.5 rounded-full ${
                                done || curr ? 'bg-gray-900' : 'bg-gray-200'
                              }`}
                            />
                            <span
                              className={`mt-1.5 text-[9px] leading-tight hidden sm:block ${
                                curr ? 'font-bold text-gray-900' : done ? 'text-gray-600' : 'text-gray-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {nextStatus ? (
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-gray-600">
                          Current: <strong className="text-gray-900">{selectedOrder.orderStatus}</strong> → Next allowed step:{' '}
                          <strong className="text-gray-900">{nextStatus}</strong>
                        </p>
                        <button
                          type="button"
                          disabled={oBusy}
                          onClick={handleAdvanceNextStep}
                          className="px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          <span>Advance to {nextStatus}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-emerald-700 font-medium pt-1">
                        Order is Delivered — status is locked.
                      </p>
                    )}
                  </div>
                )}

                {cancelled && (
                  <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-300 text-neutral-800 space-y-1">
                    <p className="font-semibold text-neutral-900">Order Cancelled (Locked)</p>
                    <p>{selectedOrder.cancelReason || 'No reason recorded.'}</p>
                  </div>
                )}

                {/* Tracking Metadata */}
                {!terminal && (
                  <div className="space-y-3 border border-gray-200 rounded-xl p-4">
                    <p className="font-semibold text-gray-900">Courier &amp; Tracking Details</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-gray-500 mb-1">Courier Partner</label>
                        <input type="text" value={oCourier} onChange={(e) => setOCourier(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-gray-500 mb-1">AWB / Tracking Number</label>
                        <input type="text" value={oTracking} onChange={(e) => setOTracking(e.target.value)} placeholder="e.g. BD123456789" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs font-mono" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-gray-500 mb-1">Current Location</label>
                        <input type="text" value={oLocation} onChange={(e) => setOLocation(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-gray-500 mb-1">Estimated Delivery</label>
                        <input type="text" value={oEta} onChange={(e) => setOEta(e.target.value)} placeholder="e.g. 30 Dec 2026" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={oNote}
                      onChange={(e) => setONote(e.target.value)}
                      placeholder="Optional update note shown to customer..."
                      className="w-full p-2.5 rounded-lg border border-gray-200 text-xs"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={oBusy}
                        onClick={handleSaveTrackingMeta}
                        className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-xs font-medium cursor-pointer disabled:opacity-50"
                      >
                        Save Tracking Info Only
                      </button>
                    </div>
                  </div>
                )}

                {/* Full Itemized Products & Price Breakdown */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                    <p className="font-semibold text-gray-900">
                      Ordered Items ({selectedOrder.items.reduce((s, i) => s + i.quantity, 0)} units across {selectedOrder.items.length} item{selectedOrder.items.length === 1 ? '' : 's'})
                    </p>
                    <span className="text-[10.5px] font-mono text-gray-500">
                      {new Date(selectedOrder.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="divide-y divide-gray-100 px-4">
                    {selectedOrder.items.map((it, i) => (
                      <div key={i} className="py-2.5 flex items-center gap-3">
                        <img src={it.image} alt="" className="w-12 h-12 rounded-lg object-contain border border-gray-200 bg-white p-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 truncate">{it.name}</p>
                          <p className="text-[10.5px] text-gray-500">
                            {[it.sku && `SKU: ${it.sku}`, it.selectedSize, it.selectedWeight, it.selectedPotColor].filter(Boolean).join(' · ')}
                          </p>
                          <p className="text-[11px] text-gray-600 mt-0.5">
                            Qty {it.quantity} × ₹{it.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <span className="font-semibold text-gray-900 shrink-0">
                          ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 space-y-1 text-[11.5px] text-gray-600">
                    <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-gray-900">₹{(selectedOrder.subtotal ?? selectedOrder.total).toLocaleString('en-IN')}</span></div>
                    {(selectedOrder.discount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium"><span>Discount{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ''}</span><span>−₹{Number(selectedOrder.discount).toLocaleString('en-IN')}</span></div>
                    )}
                    <div className="flex justify-between"><span>Shipping</span><span>{(selectedOrder.shippingCharge || 0) === 0 ? 'Free' : `₹${selectedOrder.shippingCharge}`}</span></div>
                    <div className="flex justify-between"><span>GST</span><span>₹{(selectedOrder.tax || 0).toLocaleString('en-IN')}</span></div>
                    <div className="flex justify-between pt-1.5 border-t border-gray-200 text-sm font-bold text-gray-900"><span>Grand Total</span><span>₹{selectedOrder.total.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>

                {/* Full Customer, Shipping & Payment Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-xl p-4 space-y-1 text-gray-600">
                    <p className="font-semibold text-gray-900 mb-1.5">Customer &amp; Delivery Address</p>
                    <p className="font-semibold text-gray-900">{selectedOrder.shippingAddress?.fullName || selectedOrder.customerName}</p>
                    <p>{selectedOrder.shippingAddress?.street}</p>
                    {selectedOrder.shippingAddress?.landmark && <p>Landmark: {selectedOrder.shippingAddress.landmark}</p>}
                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} — {selectedOrder.shippingAddress?.pincode}</p>
                    <p className="font-mono text-gray-800 pt-1">{selectedOrder.shippingAddress?.phone || selectedOrder.customerPhone}</p>
                    {(selectedOrder.customerEmail || selectedOrder.shippingAddress?.email) && (
                      <p className="text-gray-700 break-all">{selectedOrder.customerEmail || selectedOrder.shippingAddress?.email}</p>
                    )}
                  </div>

                  <div className="border border-gray-200 rounded-xl p-4 space-y-1.5 text-gray-600">
                    <p className="font-semibold text-gray-900 mb-1.5">Payment &amp; Order Meta</p>
                    <div className="flex justify-between"><span>Method</span><span className="font-semibold text-gray-900">{getPaymentMethodLabel(selectedOrder)}</span></div>
                    <div className="flex justify-between"><span>Status</span><span className="uppercase font-semibold text-gray-900">{selectedOrder.paymentStatus}</span></div>
                    {selectedOrder.invoiceNumber && (
                      <div className="flex justify-between"><span>Invoice #</span><span className="font-mono text-gray-800">{selectedOrder.invoiceNumber}</span></div>
                    )}
                    {selectedOrder.razorpayPaymentId && (
                      <div className="flex justify-between gap-2"><span>Ref ID</span><span className="font-mono text-[10.5px] text-gray-700 break-all text-right">{selectedOrder.razorpayPaymentId}</span></div>
                    )}
                    {selectedOrder.notes && (
                      <div className="pt-1.5 border-t border-gray-100">
                        <span className="text-[10px] uppercase text-gray-400 block">Order Note</span>
                        <span className="text-gray-700">{selectedOrder.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Activity Log */}
                {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                  <div className="border border-gray-200 rounded-xl p-4 space-y-2">
                    <p className="font-semibold text-gray-900">Status History</p>
                    <ol className="space-y-2 border-l border-gray-200 pl-3 ml-1">
                      {selectedOrder.statusHistory.map((h, i) => (
                        <li key={i} className="relative">
                          <span className="absolute -left-[16.5px] top-1.5 w-2 h-2 rounded-full bg-gray-900" />
                          <span className="font-medium text-gray-900">{h.status}</span>
                          <span className="text-gray-400 ml-2">{new Date(h.timestamp).toLocaleString('en-IN')}</span>
                          {h.note && <p className="text-gray-500 text-[11px]">{h.note}</p>}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Admin 2-Step Cancel (only before Shipped) */}
                {cancellable && (
                  <div className="border-t border-gray-200 pt-4">
                    {cancelStep === 'idle' && (
                      <button
                        type="button"
                        onClick={() => setCancelStep('reason')}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-900 underline cursor-pointer"
                      >
                        Cancel this order (2-step confirmation)
                      </button>
                    )}
                    {cancelStep === 'reason' && (
                      <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-300 space-y-2.5">
                        <p className="font-semibold text-gray-900">Step 1: Cancellation Reason</p>
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="e.g. Customer requested cancellation / Out of stock"
                          className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-xs"
                        />
                        <div className="flex gap-2 justify-end">
                          <button type="button" onClick={() => setCancelStep('idle')} className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs cursor-pointer">
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={cancelReason.trim().length < 3}
                            onClick={() => setCancelStep('confirm')}
                            className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs disabled:opacity-40 cursor-pointer"
                          >
                            Continue
                          </button>
                        </div>
                      </div>
                    )}
                    {cancelStep === 'confirm' && (
                      <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-400 space-y-2.5">
                        <p className="font-semibold text-neutral-900">Step 2: Confirm Permanent Cancellation</p>
                        <p className="text-neutral-600">Reason: <strong>{cancelReason}</strong>. Cancelled orders cannot be reopened or moved forward.</p>
                        <div>
                          <label className="block text-[11px] font-medium text-neutral-800 mb-1">
                            Enter your security passkey to confirm cancellation:
                          </label>
                          <input
                            type="password"
                            autoComplete="off"
                            value={cancelPasskey}
                            onChange={(e) => {
                              setCancelPasskey(e.target.value);
                              setCancelErr(null);
                            }}
                            placeholder="Enter security passkey"
                            className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-xs font-mono"
                          />
                          {cancelErr && <p className="text-[11px] text-red-600 mt-1">{cancelErr}</p>}
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button type="button" onClick={() => { setCancelStep('reason'); setCancelErr(null); }} className="px-3 py-1.5 rounded-lg border border-neutral-400 bg-white text-xs cursor-pointer">
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={oBusy || !cancelPasskey.trim()}
                            onClick={async () => {
                              const hash = await sha256Hex(cancelPasskey.trim());
                              if (hash !== DELETE_KEY_HASH) {
                                setCancelErr('Invalid security passkey.');
                                return;
                              }
                              await handleConfirmAdminCancel();
                            }}
                            className="px-4 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium cursor-pointer disabled:opacity-40"
                          >
                            {oBusy ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ---------------- CATEGORY DETAILS MODAL ---------------- */}
      {detailCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailCategory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-md w-full border border-gray-200 shadow-2xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-mono text-gray-500">/{detailCategory.slug}</p>
                <h2 className="text-base font-semibold text-gray-900 mt-0.5">{detailCategory.name}</h2>
              </div>
              <button type="button" onClick={() => setDetailCategory(null)} className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2.5">
              <div><span className="text-[10px] uppercase tracking-wider text-gray-500 block">Products Linked</span><span className="font-semibold text-gray-900">{products.filter((p) => p.category === detailCategory.slug).length} products</span></div>
              <div><span className="text-[10px] uppercase tracking-wider text-gray-500 block">Description</span><span className="text-gray-700 leading-relaxed">{detailCategory.description || '—'}</span></div>
              <div><span className="text-[10px] uppercase tracking-wider text-gray-500 block">Sub-categories</span><span className="text-gray-700">{detailCategory.subCategories?.length ? detailCategory.subCategories.join(' · ') : 'None'}</span></div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => navigate(`/collections/${detailCategory.slug}`)} className="px-3 py-2 rounded-lg border border-gray-200 text-gray-700 font-medium cursor-pointer inline-flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5" /> Store View
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingCatId(detailCategory.id);
                  setCName(detailCategory.name);
                  setCSlug(detailCategory.slug);
                  setCSubs((detailCategory.subCategories || []).join(', '));
                  setCDesc(detailCategory.description || '');
                  setDetailCategory(null);
                }}
                className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium cursor-pointer"
              >
                Edit Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- COUPON DETAILS MODAL ---------------- */}
      {detailCoupon && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailCoupon(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-md w-full border border-gray-200 shadow-2xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Coupon Details</p>
                <h2 className="text-base font-mono font-bold text-gray-900 mt-0.5">{detailCoupon.code}</h2>
              </div>
              <button type="button" onClick={() => setDetailCoupon(null)} className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div><span className="text-[10px] uppercase text-gray-500 block">Status</span><span className="font-semibold text-gray-900">{detailCoupon.active ? 'Active' : 'Paused'}</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Checkout Screen</span><span className="font-semibold text-gray-900">{detailCoupon.showOnCheckout === true ? 'Visible' : 'Hidden (Private)'}</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Discount</span><span className="font-semibold text-gray-900">{detailCoupon.discountValue}% off</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Min Order</span><span className="font-medium text-gray-800">₹{detailCoupon.minOrderValue.toLocaleString('en-IN')}</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Max Discount</span><span className="font-medium text-gray-800">₹{(detailCoupon.maxDiscount || 5000).toLocaleString('en-IN')}</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Times Used</span><span className="font-medium text-gray-800">{detailCoupon.usedCount || 0}</span></div>
              <div><span className="text-[10px] uppercase text-gray-500 block">Expiry Date</span><span className="font-medium text-gray-800">{detailCoupon.expiryDate || '—'}</span></div>
            </div>
            {detailCoupon.description && <p className="text-gray-600">{detailCoupon.description}</p>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingCouponId(detailCoupon.id);
                  setCpCode(detailCoupon.code);
                  setCpVal(String(detailCoupon.discountValue));
                  setCpMin(String(detailCoupon.minOrderValue));
                  setCpMax(String(detailCoupon.maxDiscount || 5000));
                  setCpExpiry(detailCoupon.expiryDate || '2028-12-31');
                  setCpDesc(detailCoupon.description || '');
                  setCpActive(detailCoupon.active !== false);
                  setCpShowOnCheckout(detailCoupon.showOnCheckout === true);
                  setDetailCoupon(null);
                }}
                className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium cursor-pointer"
              >
                Edit Coupon
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- RAZORPAY KEY UNLOCK MODAL (ADMIN PASSWORD REQUIRED) ---------------- */}
      {rzpUnlockModal && (
        <div
          className="fixed inset-0 z-[75] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setRzpUnlockModal(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const creds = getStoredCredHashes();
              const hash = await sha256Hex(rzpUnlockPass);
              if (hash === creds.passHash) {
                setRzpUnlocked(true);
                setRzpUnlockModal(false);
                setRzpUnlockPass('');
                setRzpUnlockErr(null);
              } else {
                setRzpUnlockErr('Incorrect admin password.');
              }
            }}
            className="bg-white rounded-2xl max-w-sm w-full border border-gray-200 shadow-2xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">Protected Key Access</p>
                <h3 className="text-base font-semibold text-gray-900 mt-1">Verify Admin Password</h3>
              </div>
              <button type="button" onClick={() => setRzpUnlockModal(false)} className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Enter your admin password to temporarily reveal or edit the Razorpay Key ID. It will automatically re-lock after 60 seconds.
            </p>
            <input
              type="password"
              required
              autoFocus
              value={rzpUnlockPass}
              onChange={(e) => { setRzpUnlockPass(e.target.value); setRzpUnlockErr(null); }}
              placeholder="Admin password"
              autoComplete="current-password"
              className={inputCls}
            />
            {rzpUnlockErr && <p className="text-[11px] text-red-600">{rzpUnlockErr}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRzpUnlockModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 font-medium cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium cursor-pointer inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Unlock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ---------------- UNIVERSAL 2-STEP VERIFICATION MODAL ---------------- */}
      {verifyAction && (() => {
        const canConfirm = verifyChecked && (!verifyAction.requirePasskey || verifyPasskey.trim().length > 0) && !verifyBusy;
        return (
          <div
            className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
            onClick={() => !verifyBusy && setVerifyAction(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full border border-gray-200 shadow-2xl p-6 space-y-4 text-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
                    {verifyAction.requirePasskey ? 'Double Security Verification' : 'Confirmation Required'}
                  </p>
                  <h3 className="text-base font-semibold text-gray-900 mt-1">{verifyAction.title}</h3>
                </div>
                {!verifyBusy && (
                  <button
                    type="button"
                    onClick={() => setVerifyAction(null)}
                    className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-gray-700 leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-3.5">
                {verifyAction.summary}
              </p>

              <label className="flex items-start gap-2.5 text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifyChecked}
                  onChange={(e) => setVerifyChecked(e.target.checked)}
                  className="accent-gray-900 mt-0.5 w-4 h-4 shrink-0"
                />
                <span>
                  I have reviewed this action carefully and confirm it should be executed immediately.
                </span>
              </label>

              {verifyAction.requirePasskey && (
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-medium text-gray-800">
                    Enter your admin security passkey to unlock confirmation:
                  </label>
                  <input
                    type="password"
                    autoFocus
                    autoComplete="off"
                    value={verifyPasskey}
                    onChange={(e) => { setVerifyPasskey(e.target.value); setVerifyErr(null); }}
                    placeholder="Security passkey"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-xs font-mono text-gray-900 focus:outline-none focus:border-gray-900"
                  />
                  {verifyErr && (
                    <p className="text-[11px] text-red-600">{verifyErr}</p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={verifyBusy}
                  onClick={() => setVerifyAction(null)}
                  className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!canConfirm}
                  onClick={async () => {
                    if (verifyAction.requirePasskey) {
                      const hash = await sha256Hex(verifyPasskey.trim());
                      if (hash !== DELETE_KEY_HASH) {
                        setVerifyErr('Incorrect security passkey.');
                        return;
                      }
                    }
                    setVerifyBusy(true);
                    try {
                      await verifyAction.onConfirm();
                      setVerifyAction(null);
                      setVerifyChecked(false);
                      setVerifyPasskey('');
                      setVerifyErr(null);
                    } finally {
                      setVerifyBusy(false);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-white font-medium cursor-pointer disabled:opacity-40 ${
                    verifyAction.tone === 'danger'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                >
                  {verifyBusy ? 'Processing...' : verifyAction.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Centralized All-Orders Sync Setup Modal */}
      {showSyncSetupModal && (
        <div
          className="fixed inset-0 z-[95] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSyncSetupModal(false)}
        >
          <div
            className="bg-white border border-gray-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl text-xs text-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Enable Centralized All-Orders View</h3>
                <p className="text-gray-500 mt-0.5">
                  Right now Firestore blocks listing other customers&apos; orders for security. Complete either option once so this company panel shows <strong>every</strong> order from every email:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSyncSetupModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-900 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2">
              <p className="font-semibold text-gray-900">Option 1 (Recommended): Works from ANY email or device</p>
              <ol className="list-decimal list-inside space-y-1 text-gray-600 leading-relaxed">
                <li>Open <strong>Firebase Console → Project Settings → Service accounts</strong>.</li>
                <li>Click <strong>Generate new private key</strong> (downloads a JSON file).</li>
                <li>In <strong>Netlify → Site configuration → Environment variables</strong>, add variable <code className="px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-900">FIREBASE_SERVICE_ACCOUNT</code> with the full JSON content.</li>
                <li>Redeploy the site, then sign back into <code>/decoreapanel</code>.</li>
              </ol>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2">
              <p className="font-semibold text-gray-900">Option 2 (Instant 10s): Direct access for your signed-in Gmail</p>
              <p className="text-gray-600">
                In <strong>Firebase Console → Firestore Database → Data</strong>, create a collection <code className="px-1.5 py-0.5 rounded bg-white border border-gray-200">admins</code> with document ID equal to your Firebase Auth UID:
              </p>
              {fbUser ? (
                <div className="flex items-center gap-2 pt-1">
                  <code className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[11px] font-mono text-gray-900 truncate">
                    {fbUser.uid}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(fbUser.uid);
                      flash('Firebase UID copied!');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white font-medium shrink-0 cursor-pointer"
                  >
                    Copy UID
                  </button>
                </div>
              ) : (
                <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  Sign in with your owner Gmail on the storefront first to see and copy your UID here.
                </p>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowSyncSetupModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white font-medium cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
