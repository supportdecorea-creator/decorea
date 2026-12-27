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
} from 'lucide-react';
import { Product, Category, Order, ProductVariant, Coupon } from '../../types';
import { getAllProducts, saveProduct, deleteProduct, resetCatalogueToDefaults } from '../../services/productService';
import { getAllCategories, saveCategory, deleteCategory, restoreInitialCategories } from '../../services/categoryService';
import {
  getAllOrders,
  updateOrderStatus,
  subscribeToAllOrders,
  ORDER_FLOW,
  getNextOrderStatus,
  canAdminCancelStatus,
  isTerminalOrderStatus,
} from '../../services/orderService';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { DeCoreaLogo } from '../common/DeCoreaLogo';
import { PlantImage } from '../../utils/imageFallback';
import { printInvoice } from '../../utils/invoice';

const PANEL_CREDS_KEY = 'decorea_panel_creds_v1';
const PANEL_SESSION_KEY = 'decorea_panel_auth_v1';
const COUPONS_KEY = 'decorea_coupons_v1';

const getStoredCreds = (): { id: string; password: string } => {
  try {
    const raw = localStorage.getItem(PANEL_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.id && parsed?.password) return parsed;
    }
  } catch {
    /* ignore */
  }
  return { id: 'admin@decorea.in', password: 'DeCorea@2026' };
};

const readCoupons = (): Coupon[] => {
  try {
    const raw = localStorage.getItem(COUPONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return [
    { id: 'welcome10', code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderValue: 2999, maxDiscount: 2500, expiryDate: '2028-12-31', usedCount: 12, active: true, description: '10% off first order' },
    { id: 'atelier15', code: 'ATELIER15', discountType: 'percentage', discountValue: 15, minOrderValue: 15000, maxDiscount: 5000, expiryDate: '2028-12-31', usedCount: 5, active: true, description: '15% off curated orders above ₹15,000' },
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

  // Universal 2-Step Verification modal for EVERY crucial admin action
  const [verifyAction, setVerifyAction] = useState<{
    title: string;
    summary: string;
    confirmLabel: string;
    tone?: 'default' | 'danger';
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [verifyChecked, setVerifyChecked] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);

  const requestTwoStep = (cfg: {
    title: string;
    summary: string;
    confirmLabel: string;
    tone?: 'default' | 'danger';
    onConfirm: () => Promise<void> | void;
  }) => {
    setVerifyChecked(false);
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

  // Category Form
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

  // Coupon Form
  const [cpCode, setCpCode] = useState('');
  const [cpVal, setCpVal] = useState('10');
  const [cpMin, setCpMin] = useState('2999');

  // Settings
  const [announcementText, setAnnouncementText] = useState(homepageCMS.announcementText || settings.announcementBarText || '');
  const [rzpKey, setRzpKey] = useState(paymentSettings.razorpayKeyId || '');
  const [onlineOn, setOnlineOn] = useState(paymentSettings.onlinePaymentsEnabled !== false);
  const [codOn, setCodOn] = useState(paymentSettings.codEnabled !== false);
  const [newAdminId, setNewAdminId] = useState(() => getStoredCreds().id);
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

  useEffect(() => {
    if (!authed) return;
    refreshAll();
    const unsub = subscribeToAllOrders((liveOrders) => {
      setOrders(liveOrders);
      setLastSyncedAt(new Date());
      setSelectedOrder((prev) => (prev ? liveOrders.find((x) => x.id === prev.id) || prev : null));
    });
    const onStore = () => refreshAll();
    window.addEventListener('b4p_store_data_changed', onStore);
    return () => {
      unsub();
      window.removeEventListener('b4p_store_data_changed', onStore);
    };
  }, [authed]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const creds = getStoredCreds();
    if (loginId.trim().toLowerCase() === creds.id.toLowerCase() && loginPass === creds.password) {
      sessionStorage.setItem(PANEL_SESSION_KEY, '1');
      setLoginErr(null);
      setAuthed(true);
    } else {
      setLoginErr('Invalid Admin ID or Password.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(PANEL_SESSION_KEY);
    setAuthed(false);
    setLoginPass('');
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
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  // Metrics
  const activeOrdersCount = orders.filter((o) => o.orderStatus !== 'Delivered' && !isCancelled(o)).length;
  const deliveredOrdersCount = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const cancelledOrdersCount = orders.filter((o) => isCancelled(o)).length;
  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid').length;
  const totalRevenue = orders.filter((o) => !isCancelled(o)).reduce((sum, o) => sum + (o.total || 0), 0);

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
      <div className="min-h-screen bg-white text-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-gray-200 rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col items-center text-center mb-7">
            <DeCoreaLogo size={36} variant="dark" />
            <h1 className="text-lg font-semibold text-gray-900 mt-4">Admin Sign In</h1>
            <p className="text-xs text-gray-500 mt-1">Sign in to manage DeCorea orders, products &amp; settings.</p>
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
                placeholder="admin@decorea.in"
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
    <div className="min-h-screen flex bg-white text-gray-900 font-sans">
      {/* Desktop Sidebar — stays pinned while content scrolls */}
      <aside className="w-60 bg-white border-r border-gray-200 hidden md:flex md:sticky md:top-0 md:h-screen flex-col shrink-0">
        <div className="h-16 px-5 border-b border-gray-200 flex items-center justify-between">
          <DeCoreaLogo size={26} variant="dark" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Admin</span>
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-medium shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live · {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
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
          {/* ---------------- OVERVIEW ---------------- */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: `${paidOrders} paid online` },
                  { label: 'Active Orders', val: String(activeOrdersCount), sub: `${orders.length} total orders` },
                  { label: 'Delivered', val: String(deliveredOrdersCount), sub: `${cancelledOrdersCount} cancelled` },
                  { label: 'Products Live', val: String(products.length), sub: `${categories.length} categories` },
                ].map((k) => (
                  <div key={k.label} className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-xs font-medium text-gray-500">{k.label}</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-gray-900 mt-1.5">{k.val}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{k.sub}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-gray-500 p-8 text-center">No orders yet. Orders placed via Razorpay or COD appear here.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="py-3 px-5">Order</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Payment</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {orders.slice(0, 8).map((o) => {
                          const cancelled = isCancelled(o);
                          return (
                            <tr key={o.id} className={cancelled ? 'grayscale bg-gray-50 text-gray-500' : 'hover:bg-gray-50'}>
                              <td className="py-3.5 px-5 font-mono font-semibold text-gray-900">#{o.orderNumber}</td>
                              <td className="py-3.5 px-4">{o.customerName}</td>
                              <td className="py-3.5 px-4 uppercase text-[11px]">{o.paymentMethod} · {o.paymentStatus}</td>
                              <td className="py-3.5 px-4 font-medium">₹{o.total.toLocaleString('en-IN')}</td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadgeClass(o.orderStatus)}`}>
                                  {o.orderStatus}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <button
                                  type="button"
                                  onClick={() => openOrderEditor(o)}
                                  className="text-xs font-medium text-gray-900 underline underline-offset-2 cursor-pointer"
                                >
                                  Manage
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
            </>
          )}

          {/* ---------------- ORDERS & STRICT FORWARD TRACKING ---------------- */}
          {tab === 'orders' && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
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
                            <td className="py-3.5 px-4 font-mono font-semibold text-gray-900">
                              #{o.orderNumber}
                              <div className="text-[10px] font-sans font-normal text-gray-400">
                                {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-gray-900">{o.customerName}</div>
                              <div className="text-gray-500 text-[11px]">{o.shippingAddress?.city || '—'} · {o.customerPhone}</div>
                            </td>
                            <td className="py-3.5 px-4">{o.items?.reduce((s, i) => s + i.quantity, 0)} pc</td>
                            <td className="py-3.5 px-4">
                              <span className="uppercase text-[11px] font-medium text-gray-700">
                                {o.paymentMethod === 'razorpay' ? 'Razorpay' : 'COD'} · {o.paymentStatus}
                              </span>
                              {o.razorpayPaymentId && (
                                <div className="text-[10px] font-mono text-gray-400">{o.razorpayPaymentId}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-gray-900">₹{o.total.toLocaleString('en-IN')}</td>
                            <td className="py-3.5 px-4">
                              {o.trackingNumber ? (
                                <span className="text-gray-800">{o.deliveryCourier}: <span className="font-mono">{o.trackingNumber}</span></span>
                              ) : (
                                <span className="text-gray-400">—</span>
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
                  <div className="grid grid-cols-4 gap-2">
                    {pImages.map((img, i) => (
                      <div key={i} className="relative aspect-square bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <img src={img} alt="" className="w-full h-full object-contain p-1" />
                        <button type="button" onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 bg-gray-900 text-white rounded p-0.5 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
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
                <div className="lg:sticky lg:top-0 lg:z-10 lg:bg-white lg:pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products or SKU..."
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
                          summary: 'This will restore the default 85 DeCorea products and may overwrite local edits.',
                          confirmLabel: 'Confirm Restore',
                          tone: 'danger',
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredProducts.map((p) => (
                    <div key={p.id} className="bg-white border border-gray-200 rounded-xl p-3 flex gap-3 items-center">
                      <div className="w-14 h-14 bg-white border border-gray-200 rounded-lg shrink-0 overflow-hidden p-1">
                        <PlantImage src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-mono text-gray-400 truncate">{p.sku} · {p.category}</p>
                        <p className="text-xs font-semibold text-gray-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">₹{p.price.toLocaleString('en-IN')} · Stock {p.stock}</p>
                        <div className="flex gap-3 mt-1 text-[11px]">
                          <button
                            type="button"
                            onClick={() => {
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
                            }}
                            className="text-gray-700 hover:text-gray-900 font-medium inline-flex items-center gap-1 cursor-pointer"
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
                  ))}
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
                  await saveCategory({ name: cName.trim(), slug: cSlug.trim() || undefined, description: cDesc.trim(), subCategories: cSubs.split(',').map((s) => s.trim()).filter(Boolean), active: true });
                  setCName(''); setCSlug(''); setCSubs(''); setCDesc('');
                  refreshAll();
                  flash('Category saved.');
                }}
                className="lg:col-span-4 lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto bg-white border border-gray-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="text-sm font-semibold text-gray-900">Add Category</h2>
                <input required type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name" className={inputCls} />
                <input type="text" value={cSlug} onChange={(e) => setCSlug(e.target.value)} placeholder="Slug (auto if blank)" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <input type="text" value={cSubs} onChange={(e) => setCSubs(e.target.value)} placeholder="Sub-categories (comma sep)" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <textarea rows={2} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Description" className="w-full p-3 rounded-lg border border-gray-200 text-xs" />
                <button type="submit" className="w-full h-9 rounded-lg bg-gray-900 text-white text-xs font-medium cursor-pointer">
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> Save Category
                </button>
                <button type="button" onClick={async () => { await restoreInitialCategories(); refreshAll(); flash('Default categories restored.'); }} className="w-full h-9 rounded-lg border border-gray-200 text-xs text-gray-600 cursor-pointer">
                  Restore Defaults
                </button>
              </form>
              <div className="lg:col-span-8 lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                {categories.map((c) => (
                  <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                      <p className="text-[11px] font-mono text-gray-400">/{c.slug}</p>
                      {c.subCategories?.length > 0 && <p className="text-xs text-gray-500 mt-1">{c.subCategories.join(' · ')}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        requestTwoStep({
                          title: `Delete Category "${c.name}"`,
                          summary: `Category /${c.slug} will be removed from admin listings.`,
                          confirmLabel: 'Confirm Delete',
                          tone: 'danger',
                          onConfirm: async () => {
                            await deleteCategory(c.id);
                            await refreshAll();
                            flash('Category removed.');
                          },
                        })
                      }
                      className="text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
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
                  const next = [{ id: `cp-${Date.now()}`, code: cpCode.toUpperCase().trim(), discountType: 'percentage' as const, discountValue: Number(cpVal) || 10, minOrderValue: Number(cpMin) || 0, expiryDate: '2028-12-31', usedCount: 0, active: true, description: `${cpVal}% off above ₹${cpMin}` }, ...coupons];
                  setCoupons(next);
                  localStorage.setItem(COUPONS_KEY, JSON.stringify(next));
                  setCpCode('');
                  flash('Coupon created.');
                }}
                className="md:col-span-4 md:sticky md:top-[84px] md:max-h-[calc(100vh-108px)] md:overflow-y-auto bg-white border border-gray-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="text-sm font-semibold text-gray-900">Create Coupon</h2>
                <input required type="text" value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. LUXE20)" className={`${inputCls} uppercase`} />
                <input type="number" value={cpVal} onChange={(e) => setCpVal(e.target.value)} placeholder="Discount %" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <input type="number" value={cpMin} onChange={(e) => setCpMin(e.target.value)} placeholder="Min Order ₹" className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs" />
                <button type="submit" className="w-full h-9 rounded-lg bg-gray-900 text-white text-xs font-medium cursor-pointer">Save Coupon</button>
              </form>
              <div className="md:col-span-8 md:max-h-[calc(100vh-108px)] md:overflow-y-auto md:pr-1 space-y-3">
                {coupons.map((cp) => (
                  <div key={cp.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-semibold text-sm text-gray-900">{cp.code}</p>
                      <p className="text-xs text-gray-500">{cp.discountValue}% off · Min order ₹{cp.minOrderValue}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        requestTwoStep({
                          title: `Delete Coupon "${cp.code}"`,
                          summary: `Customers will no longer be able to apply coupon code ${cp.code}.`,
                          confirmLabel: 'Confirm Delete',
                          tone: 'danger',
                          onConfirm: () => {
                            const next = coupons.filter((x) => x.id !== cp.id);
                            setCoupons(next);
                            localStorage.setItem(COUPONS_KEY, JSON.stringify(next));
                            flash('Coupon deleted.');
                          },
                        })
                      }
                      className="text-red-600 text-xs font-medium cursor-pointer"
                    >
                      Delete
                    </button>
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
                  <label className="block text-xs font-medium text-gray-700 mb-1">Razorpay Key ID (Public)</label>
                  <input type="text" value={rzpKey} onChange={(e) => setRzpKey(e.target.value)} placeholder="rzp_live_..." className={inputCls} />
                </div>
                <div className="flex flex-wrap gap-6 text-xs text-gray-700">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlineOn} onChange={(e) => setOnlineOn(e.target.checked)} className="accent-gray-900" /> Razorpay Online Enabled</label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={codOn} onChange={(e) => setCodOn(e.target.checked)} className="accent-gray-900" /> Cash on Delivery Enabled</label>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestTwoStep({
                      title: 'Confirm Store & Payment Settings Update',
                      summary: `Save announcement text, Razorpay Key ID (${rzpKey || 'unchanged'}), Online=${onlineOn ? 'ON' : 'OFF'}, COD=${codOn ? 'ON' : 'OFF'}.`,
                      confirmLabel: 'Confirm Save Settings',
                      onConfirm: async () => {
                        await updateStoreSettings({ ...settings, announcementBarText: announcementText });
                        await updateHomepageCMS({ ...homepageCMS, announcementText });
                        await updatePaymentSettings({ ...paymentSettings, razorpayKeyId: rzpKey, onlinePaymentsEnabled: onlineOn, codEnabled: codOn });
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
                <h2 className="text-sm font-semibold text-gray-900">Admin Panel Login (/decoreapanel)</h2>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Admin ID / Email</label>
                  <input type="text" value={newAdminId} onChange={(e) => setNewAdminId(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">New Password</label>
                  <input type="password" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} placeholder="Leave blank to keep current" className={inputCls} />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestTwoStep({
                      title: 'Confirm Admin Credentials Update',
                      summary: `Update admin login ID to "${newAdminId.trim() || getStoredCreds().id}"${newAdminPass.trim() ? ' with a new password' : ' (keeping current password)'}.`,
                      confirmLabel: 'Confirm Update Credentials',
                      tone: 'danger',
                      onConfirm: () => {
                        const current = getStoredCreds();
                        localStorage.setItem(PANEL_CREDS_KEY, JSON.stringify({ id: newAdminId.trim() || current.id, password: newAdminPass.trim() || current.password }));
                        setNewAdminPass('');
                        flash('Admin credentials updated (this browser).');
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

                {/* Items & Shipping Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-xl p-4 space-y-2">
                    <p className="font-semibold text-gray-900">Items ({selectedOrder.items.length})</p>
                    <div className="divide-y divide-gray-100">
                      {selectedOrder.items.map((it, i) => (
                        <div key={i} className="py-2 flex items-center gap-2.5">
                          <img src={it.image} alt="" className="w-10 h-10 rounded object-contain border border-gray-200 bg-white p-0.5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 truncate">{it.name}</p>
                            <p className="text-[11px] text-gray-500">Qty {it.quantity} · ₹{it.price.toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-4 space-y-1.5 text-gray-600">
                    <p className="font-semibold text-gray-900 mb-1">Shipping &amp; Payment</p>
                    <p className="font-medium text-gray-900">{selectedOrder.shippingAddress?.fullName}</p>
                    <p>{selectedOrder.shippingAddress?.street}</p>
                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} — {selectedOrder.shippingAddress?.pincode}</p>
                    <p className="font-mono text-gray-800">{selectedOrder.shippingAddress?.phone}</p>
                    <p className="pt-2 border-t border-gray-100 uppercase text-[11px]">
                      {selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}
                    </p>
                    {selectedOrder.razorpayPaymentId && (
                      <p className="font-mono text-[10px] text-gray-500">ID: {selectedOrder.razorpayPaymentId}</p>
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
                        <div className="flex gap-2 justify-end">
                          <button type="button" onClick={() => setCancelStep('reason')} className="px-3 py-1.5 rounded-lg border border-neutral-400 bg-white text-xs cursor-pointer">
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={oBusy}
                            onClick={handleConfirmAdminCancel}
                            className="px-4 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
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

      {/* ---------------- UNIVERSAL 2-STEP VERIFICATION MODAL ---------------- */}
      {verifyAction && (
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
                  Step 2 of 2 · Verification Required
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

            <p className="text-gray-600 leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-3.5">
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
                disabled={!verifyChecked || verifyBusy}
                onClick={async () => {
                  setVerifyBusy(true);
                  try {
                    await verifyAction.onConfirm();
                    setVerifyAction(null);
                    setVerifyChecked(false);
                  } finally {
                    setVerifyBusy(false);
                  }
                }}
                className={`px-4 py-2 rounded-lg text-white font-medium cursor-pointer disabled:opacity-40 ${
                  verifyAction.tone === 'danger'
                    ? 'bg-neutral-900 hover:bg-neutral-700'
                    : 'bg-gray-900 hover:bg-gray-800'
                }`}
              >
                {verifyBusy ? 'Processing...' : verifyAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
