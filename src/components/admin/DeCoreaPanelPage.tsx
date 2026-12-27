import React, { useState, useEffect, useRef } from 'react';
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
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { Product, Category, Order, OrderStatus, ProductVariant, Coupon } from '../../types';
import { getAllProducts, saveProduct, deleteProduct, resetCatalogueToDefaults } from '../../services/productService';
import { getAllCategories, saveCategory, deleteCategory, restoreInitialCategories } from '../../services/categoryService';
import { getAllOrders, updateOrderStatus, subscribeToAllOrders } from '../../services/orderService';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { DeCoreaLogo } from '../common/DeCoreaLogo';
import { PlantImage } from '../../utils/imageFallback';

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

type PanelTab = 'overview' | 'products' | 'categories' | 'orders' | 'coupons' | 'settings' | 'subscribers';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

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
  const [toast, setToast] = useState<string | null>(null);

  // Product Form
  const fileRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState('home-decor');
  const [pSubCategory, setPSubCategory] = useState('');
  const [pCollections, setPCollections] = useState('');
  const [pPrice, setPPrice] = useState('9500');
  const [pCompare, setPCompare] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pMaterial, setPMaterial] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pWeight, setPWeight] = useState('');
  const [pShort, setPShort] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pImgUrl, setPImgUrl] = useState('');
  const [pImages, setPImages] = useState<string[]>([]);
  const [pVariants, setPVariants] = useState<ProductVariant[]>([{ size: 'Standard', price: 9500 }]);
  const [pFeatured, setPFeatured] = useState(true);
  const [pNew, setPNew] = useState(true);
  const [pBestseller, setPBestseller] = useState(false);
  const [pIsDemo, setPIsDemo] = useState(true);
  const [pMadeToOrder, setPMadeToOrder] = useState(false);
  const [pLeadTime, setPLeadTime] = useState('');
  // Customer-hidden Internal Sourcing Fields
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

  // Order Edit Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [oStatus, setOStatus] = useState<OrderStatus>('Confirmed');
  const [oCourier, setOCourier] = useState('Blue Dart White-Glove');
  const [oTracking, setOTracking] = useState('');
  const [oLocation, setOLocation] = useState('');
  const [oEta, setOEta] = useState('');
  const [oNote, setONote] = useState('');

  // Coupon Form
  const [cpCode, setCpCode] = useState('');
  const [cpVal, setCpVal] = useState('10');
  const [cpMin, setCpMin] = useState('2999');

  // Settings local fields
  const [announcementText, setAnnouncementText] = useState(homepageCMS.announcementText || settings.announcementBarText || '');
  const [rzpKey, setRzpKey] = useState(paymentSettings.razorpayKeyId || '');
  const [onlineOn, setOnlineOn] = useState(paymentSettings.onlinePaymentsEnabled !== false);
  const [codOn, setCodOn] = useState(paymentSettings.codEnabled !== false);
  const [newAdminId, setNewAdminId] = useState(() => getStoredCreds().id);
  const [newAdminPass, setNewAdminPass] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const refreshAll = async () => {
    const [p, c, o] = await Promise.all([getAllProducts(), getAllCategories(), getAllOrders()]);
    setProducts(p);
    setCategories(c);
    setOrders(o);
  };

  useEffect(() => {
    if (!authed) return;
    refreshAll();
    const unsub = subscribeToAllOrders(setOrders);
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
    setPPrice('9500');
    setPCompare('');
    setPStock('10');
    setPMaterial('');
    setPDimensions('');
    setPWeight('');
    setPShort('');
    setPDesc('');
    setPImgUrl('');
    setPImages([]);
    setPVariants([{ size: 'Standard', price: 9500 }]);
    setPFeatured(true);
    setPNew(true);
    setPBestseller(false);
    setPIsDemo(true);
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
    flash(editingId ? 'Product updated.' : 'Product published live.');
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
    flash(`Exported ${products.length} products to CSV.`);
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
        flash('CSV file appears empty.');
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
      flash('Could not parse CSV file.');
    }
  };

  const openOrderEditor = (o: Order) => {
    setSelectedOrder(o);
    setOStatus(o.orderStatus);
    setOCourier(o.deliveryCourier || 'Blue Dart White-Glove');
    setOTracking(o.trackingNumber || '');
    setOLocation(o.currentLocation || 'DeCorea Atelier, New Delhi');
    setOEta(o.estimatedDeliveryDate || '');
    setONote('');
  };

  const saveOrderUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    await updateOrderStatus(selectedOrder.id, oStatus, oNote || undefined, oLocation || undefined, oTracking || undefined, oCourier || undefined, oEta || undefined);
    flash(`Order ${selectedOrder.orderNumber} updated to ${oStatus}`);
    setSelectedOrder(null);
    refreshAll();
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!authed) {
    return (
      <div className="min-h-screen bg-[#151E28] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#1E2B3A] border border-[#C8A878]/30 p-8 sm:p-10 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-8">
            <DeCoreaLogo size={40} variant="light" />
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1 border border-[#C8A878]/40 text-[#E8D5B5] text-[10px] tracking-[0.2em] uppercase">
              <Lock className="w-3 h-3" />
              <span>Private Control Panel</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-medium mt-3 text-[#FAF0E2]">DeCorea Panel</h1>
            <p className="text-xs text-white/60 mt-1">Sign in with your administrator ID &amp; password.</p>
          </div>

          {loginErr && (
            <div className="mb-4 p-3 bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs">
              {loginErr}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#D4BA92] mb-1.5">
                Admin ID / Email
              </label>
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="admin@decorea.in"
                className="w-full h-11 px-4 bg-[#141D28] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4BA92]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#D4BA92] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 px-4 bg-[#141D28] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4BA92]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-12 bg-[#C8A878] hover:bg-[#D4BA92] text-[#141D28] text-xs font-semibold tracking-[0.2em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Authorize &amp; Enter Panel</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="block w-full text-center text-xs text-white/50 hover:text-white mt-6 cursor-pointer"
          >
            ← Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  // Metrics
  const totalRevenue = orders.filter((o) => o.orderStatus !== 'Cancelled').reduce((sum, o) => sum + (o.total || 0), 0);
  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid').length;
  const pendingOrders = orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.orderStatus)).length;
  const subscribers: { email: string; ts: number }[] = (() => {
    try {
      return JSON.parse(localStorage.getItem('decorea_newsletter') || '[]');
    } catch {
      return [];
    }
  })();

  const NAV: { id: PanelTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders & Tracking', icon: <Truck className="w-4 h-4" />, badge: pendingOrders },
    { id: 'products', label: 'Products & Upload', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { id: 'subscribers', label: 'Newsletter', icon: <Mail className="w-4 h-4" />, badge: subscribers.length },
    { id: 'settings', label: 'Store & Razorpay', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex bg-[#F7F4EE] text-[#1B1917]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1E2B3A] text-white hidden md:flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10">
          <DeCoreaLogo size={30} variant="light" />
          <p className="text-[9px] tracking-[0.24em] uppercase text-[#D4BA92] mt-3">
            Admin Control Panel
          </p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setTab(n.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs tracking-[0.06em] transition-colors cursor-pointer ${
                tab === n.id ? 'bg-[#C8A878] text-[#141D28] font-semibold' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">{n.icon}{n.label}</span>
              {n.badge !== undefined && n.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-white/20">{n.badge}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2">
          <button type="button" onClick={() => navigate('/')} className="w-full py-2.5 border border-white/20 text-xs flex items-center justify-center gap-2 hover:border-[#D4BA92] cursor-pointer">
            <ExternalLink className="w-3.5 h-3.5" /> View Storefront
          </button>
          <button type="button" onClick={handleLogout} className="w-full py-2.5 bg-rose-950/70 text-rose-200 text-xs flex items-center justify-center gap-2 hover:bg-rose-900 cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E6E0D6] px-6 h-16 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 overflow-x-auto">
            <h2 className="font-serif text-2xl text-[#1E2B3A] shrink-0">
              {NAV.find((n) => n.id === tab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as PanelTab)}
              className="md:hidden h-9 px-2 border border-[#D8D1C5] text-xs bg-white"
            >
              {NAV.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
            <button type="button" onClick={handleLogout} className="md:hidden text-xs text-rose-700 font-medium">
              Logout
            </button>
            <button type="button" onClick={() => navigate('/')} className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#1E2B3A] hover:text-[#B08956] cursor-pointer">
              <ExternalLink className="w-3.5 h-3.5" /> Open Store
            </button>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#1E2B3A] text-white px-5 py-3 shadow-2xl text-xs flex items-center gap-2 animate-fadeIn">
            <Check className="w-4 h-4 text-[#D4BA92]" /><span>{toast}</span>
          </div>
        )}

        <main className="p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${totalRevenue.toLocaleString('en-IN')}` },
                  { label: 'Total Orders', val: String(orders.length) },
                  { label: 'Razorpay Paid', val: String(paidOrders) },
                  { label: 'Active Products', val: String(products.length) },
                ].map((k) => (
                  <div key={k.label} className="bg-white border border-[#E6E0D6] p-6">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#726A60]">{k.label}</p>
                    <p className="font-serif text-3xl text-[#1E2B3A] mt-2">{k.val}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-[#E6E0D6] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif text-xl text-[#1E2B3A]">Recent Orders</h3>
                  <button type="button" onClick={() => setTab('orders')} className="text-xs text-[#B08956] hover:underline cursor-pointer">Manage All →</button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-[#726A60] py-6">No orders placed yet. Try completing a test Razorpay or COD checkout on the storefront.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-[#ECE6DC] text-[#726A60] uppercase tracking-wider text-[10px]">
                        <tr><th className="py-2">Order</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EBDF]">
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o.id} className="hover:bg-[#FBF9F5]">
                            <td className="py-3 font-medium text-[#1E2B3A]">{o.orderNumber}</td>
                            <td>{o.customerName}</td>
                            <td><span className={`px-2 py-0.5 text-[10px] uppercase ${o.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{o.paymentMethod} · {o.paymentStatus}</span></td>
                            <td>₹{o.total.toLocaleString('en-IN')}</td>
                            <td><button type="button" onClick={() => { setTab('orders'); openOrderEditor(o); }} className="underline text-[#1E2B3A] cursor-pointer">{o.orderStatus}</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ORDERS & TRACKING */}
          {tab === 'orders' && (
            <div className="bg-white border border-[#E6E0D6] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl text-[#1E2B3A]">All Orders ({orders.length})</h3>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-[#726A60] py-10 text-center">Orders placed via Razorpay or Cash on Delivery will appear here immediately.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-[#ECE6DC] text-[#726A60] uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3">Order #</th>
                        <th>Customer &amp; City</th>
                        <th>Items</th>
                        <th>Payment</th>
                        <th>Total</th>
                        <th>Tracking</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBDF]">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-[#FBF9F5]">
                          <td className="py-3.5 font-semibold text-[#1E2B3A]">{o.orderNumber}</td>
                          <td>
                            <div className="font-medium">{o.customerName}</div>
                            <div className="text-[#726A60]">{o.shippingAddress?.city} · {o.customerPhone}</div>
                          </td>
                          <td>{o.items?.reduce((s, i) => s + i.quantity, 0)} pc</td>
                          <td>
                            <span className={`px-2 py-0.5 text-[10px] uppercase font-medium ${o.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                              {o.paymentMethod === 'razorpay' ? 'Razorpay' : 'COD'} · {o.paymentStatus}
                            </span>
                            {o.razorpayPaymentId && <div className="text-[10px] text-[#726A60] mt-0.5">{o.razorpayPaymentId}</div>}
                          </td>
                          <td className="font-medium">₹{o.total.toLocaleString('en-IN')}</td>
                          <td>{o.trackingNumber ? <span className="text-[#1E2B3A]">{o.deliveryCourier}: {o.trackingNumber}</span> : <span className="text-[#9A9287]">Not assigned</span>}</td>
                          <td><span className="px-2.5 py-1 bg-[#F3EFE8] text-[#1E2B3A] text-[10px] uppercase tracking-wider">{o.orderStatus}</span></td>
                          <td>
                            <button type="button" onClick={() => openOrderEditor(o)} className="px-3 py-1.5 bg-[#1E2B3A] text-white text-[10px] uppercase tracking-wider cursor-pointer hover:bg-[#141D28]">
                              Update / Track
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS & UPLOAD */}
          {tab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveProduct} className="lg:col-span-5 bg-white border border-[#E6E0D6] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#ECE6DC] pb-3">
                  <h3 className="font-serif text-xl text-[#1E2B3A]">{editingId ? 'Edit Product' : 'Upload New Product'}</h3>
                  {editingId && <button type="button" onClick={resetProductForm} className="text-xs text-[#726A60] underline cursor-pointer">Cancel</button>}
                </div>

                <div onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleImageFiles(e.dataTransfer.files); }} className="border border-dashed border-[#CBBFA9] bg-[#FBF9F5] p-4 text-center cursor-pointer hover:border-[#1E2B3A]">
                  <Upload className="w-5 h-5 mx-auto text-[#B08956]" />
                  <p className="text-xs mt-1.5">Click or drag photos to upload</p>
                  <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageFiles(e.target.files)} />
                </div>
                <div className="flex gap-2">
                  <input type="url" value={pImgUrl} onChange={(e) => setPImgUrl(e.target.value)} placeholder="Or paste image URL..." className="flex-1 h-9 px-3 border border-[#D8D1C5] text-xs" />
                  <button type="button" onClick={() => { if (pImgUrl.trim()) { setPImages((prev) => [...prev, pImgUrl.trim()]); setPImgUrl(''); } }} className="px-3 h-9 bg-[#F3EFE8] text-xs cursor-pointer">Add</button>
                </div>
                {pImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {pImages.map((img, i) => (
                      <div key={i} className="relative aspect-square bg-[#F5F2EC]">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 bg-black/70 text-white p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}

                <input required type="text" value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Product Name *" className="w-full h-10 px-3 border border-[#D8D1C5] text-sm" />

                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={pSku} onChange={(e) => setPSku(e.target.value)} placeholder="SKU (e.g. DC-FR-001)" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                  <input type="text" value={pCollections} onChange={(e) => setPCollections(e.target.value)} placeholder="Collections (comma sep)" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="h-10 px-2.5 border border-[#D8D1C5] text-xs bg-white">
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input type="text" value={pSubCategory} onChange={(e) => setPSubCategory(e.target.value)} placeholder="Sub-category (e.g. Arched Mirrors)" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input required type="number" value={pPrice} onChange={(e) => { setPPrice(e.target.value); setPVariants((prev) => prev.length ? [{ ...prev[0], price: Number(e.target.value) || 0 }, ...prev.slice(1)] : prev); }} placeholder="MRP ₹" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                  <input type="number" value={pCompare} onChange={(e) => setPCompare(e.target.value)} placeholder="Compare ₹" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                  <input type="number" value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Stock" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>

                <input type="text" value={pMaterial} onChange={(e) => setPMaterial(e.target.value)} placeholder="Material (e.g. Solid Brass & Linen)" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={pDimensions} onChange={(e) => setPDimensions(e.target.value)} placeholder="Dimensions (e.g. 220 x 95 x 78 cm)" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                  <input type="text" value={pWeight} onChange={(e) => setPWeight(e.target.value)} placeholder="Weight (e.g. 42 kg)" className="h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>
                <input type="text" value={pShort} onChange={(e) => setPShort(e.target.value)} placeholder="Short summary" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <textarea rows={2} value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Full description & specifications" className="w-full p-3 border border-[#D8D1C5] text-xs" />

                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} className="accent-[#1E2B3A]" /> Featured</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pNew} onChange={(e) => setPNew(e.target.checked)} className="accent-[#1E2B3A]" /> New Arrival</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pBestseller} onChange={(e) => setPBestseller(e.target.checked)} className="accent-[#1E2B3A]" /> Bestseller</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pIsDemo} onChange={(e) => setPIsDemo(e.target.checked)} className="accent-[#1E2B3A]" /> Demo Listing</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={pMadeToOrder} onChange={(e) => setPMadeToOrder(e.target.checked)} className="accent-[#1E2B3A]" /> Made to Order</label>
                </div>
                {pMadeToOrder && (
                  <input type="text" value={pLeadTime} onChange={(e) => setPLeadTime(e.target.value)} placeholder="Lead time (e.g. 4–6 weeks)" className="w-full h-9 px-3 border border-[#D8D1C5] text-xs" />
                )}

                {/* Customer-Hidden Internal Sourcing Fields */}
                <div className="border-t border-[#ECE6DC] pt-3 space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9C6823]">
                    Internal Sourcing (Hidden from Customers)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={sSupplierName} onChange={(e) => setSSupplierName(e.target.value)} placeholder="Supplier Name" className="h-9 px-2.5 border border-[#D8D1C5] text-xs bg-[#FBF9F5]" />
                    <input type="text" value={sSupplierContact} onChange={(e) => setSSupplierContact(e.target.value)} placeholder="Supplier Contact" className="h-9 px-2.5 border border-[#D8D1C5] text-xs bg-[#FBF9F5]" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" value={sWholesaleCost} onChange={(e) => setSWholesaleCost(e.target.value)} placeholder="Cost ₹" className="h-9 px-2.5 border border-[#D8D1C5] text-xs bg-[#FBF9F5]" />
                    <input type="number" value={sMoq} onChange={(e) => setSMoq(e.target.value)} placeholder="MOQ" className="h-9 px-2.5 border border-[#D8D1C5] text-xs bg-[#FBF9F5]" />
                    <input type="text" value={sExpectedDispatch} onChange={(e) => setSExpectedDispatch(e.target.value)} placeholder="Dispatch ETA" className="h-9 px-2.5 border border-[#D8D1C5] text-xs bg-[#FBF9F5]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={sSampleStatus} onChange={(e) => setSSampleStatus(e.target.value as any)} className="h-9 px-2 border border-[#D8D1C5] text-[11px] bg-[#FBF9F5]">
                      <option value="Pending">Sample: Pending</option>
                      <option value="Requested">Sample: Requested</option>
                      <option value="Approved">Sample: Approved</option>
                      <option value="Rejected">Sample: Rejected</option>
                    </select>
                    <select value={sImagePerm} onChange={(e) => setSImagePerm(e.target.value as any)} className="h-9 px-2 border border-[#D8D1C5] text-[11px] bg-[#FBF9F5]">
                      <option value="Demo Only">Images: Demo Only</option>
                      <option value="Pending">Images: Pending</option>
                      <option value="Approved">Images: Approved</option>
                      <option value="Owned">Images: Owned</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={sQualityStatus} onChange={(e) => setSQualityStatus(e.target.value as any)} className="h-9 px-2 border border-[#D8D1C5] text-[11px] bg-[#FBF9F5]">
                      <option value="Unchecked">QC: Unchecked</option>
                      <option value="Sample Verified">QC: Sample Verified</option>
                      <option value="Production Ready">QC: Production Ready</option>
                    </select>
                    <select value={sPurchaseStatus} onChange={(e) => setSPurchaseStatus(e.target.value as any)} className="h-9 px-2 border border-[#D8D1C5] text-[11px] bg-[#FBF9F5]">
                      <option value="Not Started">PO: Not Started</option>
                      <option value="Negotiating">PO: Negotiating</option>
                      <option value="Ordered">PO: Ordered</option>
                      <option value="Stocked">PO: Stocked</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full h-11 bg-[#1E2B3A] hover:bg-[#141D28] text-white text-xs uppercase tracking-[0.18em] cursor-pointer">
                  {editingId ? 'Save Changes' : 'Publish Product'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-xl text-[#1E2B3A]">All Products ({products.length})</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={csvRef}
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={(e) => {
                        handleImportCSV(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => csvRef.current?.click()}
                      className="px-3 py-1.5 border border-[#D8D1C5] bg-white text-[11px] text-[#1E2B3A] hover:border-[#1E2B3A] cursor-pointer"
                    >
                      Import CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="px-3 py-1.5 border border-[#D8D1C5] bg-white text-[11px] text-[#1E2B3A] hover:border-[#1E2B3A] cursor-pointer"
                    >
                      Export CSV
                    </button>
                    <button type="button" onClick={async () => { await resetCatalogueToDefaults(); refreshAll(); flash('Default catalog restored'); }} className="text-xs text-[#726A60] hover:text-[#1E2B3A] inline-flex items-center gap-1 cursor-pointer ml-1">
                      <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {products.map((p) => (
                    <div key={p.id} className="bg-white border border-[#E6E0D6] p-3 flex gap-3 items-center">
                      <div className="w-16 h-16 bg-[#F5F2EC] shrink-0 overflow-hidden"><PlantImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /></div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] uppercase tracking-wider text-[#B08956] truncate">{p.sku} · {p.category}{p.isDemo ? ' · DEMO' : ''}</p>
                        <p className="font-serif text-base text-[#1B1917] truncate">{p.name}</p>
                        <p className="text-xs text-[#5C554B]">₹{p.price.toLocaleString('en-IN')} · Stock {p.stock}{p.internal?.supplierName ? ` · ${p.internal.supplierName}` : ''}</p>
                        <div className="flex gap-3 mt-1 text-[11px]">
                          <button type="button" onClick={() => { setEditingId(p.id); setPName(p.name); setPSku(p.sku || ''); setPCategory(p.category); setPSubCategory(p.subCategory || ''); setPCollections((p.collections || []).join(', ')); setPPrice(String(p.price)); setPCompare(p.compareAtPrice ? String(p.compareAtPrice) : ''); setPStock(String(p.stock)); setPMaterial(p.material || ''); setPDimensions(p.dimensions || ''); setPWeight(p.weight || ''); setPShort(p.shortDescription || ''); setPDesc(p.description || ''); setPImages(p.images || []); setPVariants(p.variants?.length ? p.variants : [{ size: p.plantSize || 'Standard', price: p.price }]); setPFeatured(p.featured); setPNew(p.newArrival); setPBestseller(p.bestseller); setPIsDemo(Boolean(p.isDemo)); setPMadeToOrder(Boolean(p.madeToOrder)); setPLeadTime(p.leadTime || ''); setSSupplierName(p.internal?.supplierName || ''); setSSupplierContact(p.internal?.supplierContact || ''); setSWholesaleCost(p.internal?.wholesaleCost !== undefined ? String(p.internal.wholesaleCost) : ''); setSMoq(p.internal?.moq !== undefined ? String(p.internal.moq) : ''); setSSampleStatus(p.internal?.sampleStatus || 'Pending'); setSImagePerm(p.internal?.imagePermission || 'Demo Only'); setSQualityStatus(p.internal?.qualityStatus || 'Unchecked'); setSPurchaseStatus(p.internal?.purchaseStatus || 'Not Started'); setSExpectedDispatch(p.internal?.expectedDispatch || ''); }} className="text-[#1E2B3A] inline-flex items-center gap-1 cursor-pointer"><Edit2 className="w-3 h-3" /> Edit</button>
                          <button type="button" onClick={async () => { await deleteProduct(p.id); refreshAll(); flash('Deleted'); }} className="text-rose-700 inline-flex items-center gap-1 cursor-pointer"><Trash2 className="w-3 h-3" /> Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!cName.trim()) return;
                  await saveCategory({ name: cName.trim(), slug: cSlug.trim() || undefined, description: cDesc.trim(), subCategories: cSubs.split(',').map((s) => s.trim()).filter(Boolean), active: true });
                  setCName(''); setCSlug(''); setCSubs(''); setCDesc('');
                  refreshAll();
                  flash('Category saved');
                }}
                className="lg:col-span-4 bg-white border border-[#E6E0D6] p-6 space-y-3 h-fit"
              >
                <h3 className="font-serif text-xl text-[#1E2B3A]">Add Category</h3>
                <input required type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name (e.g. Wall Hangings)" className="w-full h-10 px-3 border border-[#D8D1C5] text-sm" />
                <input type="text" value={cSlug} onChange={(e) => setCSlug(e.target.value)} placeholder="Slug (auto if blank)" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <input type="text" value={cSubs} onChange={(e) => setCSubs(e.target.value)} placeholder="Sub-categories (comma separated)" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <textarea rows={2} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Description" className="w-full p-3 border border-[#D8D1C5] text-xs" />
                <button type="submit" className="w-full h-10 bg-[#1E2B3A] text-white text-xs uppercase tracking-wider cursor-pointer"><Plus className="w-3.5 h-3.5 inline mr-1" /> Save Category</button>
                <button type="button" onClick={async () => { await restoreInitialCategories(); refreshAll(); flash('Default categories restored'); }} className="w-full h-9 border border-[#D8D1C5] text-xs text-[#5C554B] cursor-pointer">Restore Default Classifications</button>
              </form>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((c) => (
                  <div key={c.id} className="bg-white border border-[#E6E0D6] p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-serif text-lg text-[#1E2B3A]">{c.name}</p>
                      <p className="text-[10px] text-[#B08956] uppercase tracking-wider">/{c.slug}</p>
                      {c.subCategories?.length > 0 && <p className="text-[11px] text-[#6B655D] mt-1">{c.subCategories.join(' · ')}</p>}
                    </div>
                    <button type="button" onClick={async () => { await deleteCategory(c.id); refreshAll(); flash('Removed'); }} className="text-rose-700 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cpCode.trim()) return;
                  const next = [{ id: `cp-${Date.now()}`, code: cpCode.toUpperCase().trim(), discountType: 'percentage' as const, discountValue: Number(cpVal) || 10, minOrderValue: Number(cpMin) || 0, expiryDate: '2028-12-31', usedCount: 0, active: true, description: `${cpVal}% off above ₹${cpMin}` }, ...coupons];
                  setCoupons(next);
                  localStorage.setItem(COUPONS_KEY, JSON.stringify(next));
                  setCpCode('');
                  flash('Coupon created');
                }}
                className="md:col-span-4 bg-white border border-[#E6E0D6] p-6 space-y-3 h-fit"
              >
                <h3 className="font-serif text-xl text-[#1E2B3A]">Create Coupon</h3>
                <input required type="text" value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. LUXE20)" className="w-full h-10 px-3 border border-[#D8D1C5] text-sm uppercase" />
                <input type="number" value={cpVal} onChange={(e) => setCpVal(e.target.value)} placeholder="Discount %" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <input type="number" value={cpMin} onChange={(e) => setCpMin(e.target.value)} placeholder="Min Order ₹" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                <button type="submit" className="w-full h-10 bg-[#1E2B3A] text-white text-xs uppercase tracking-wider cursor-pointer">Save Coupon</button>
              </form>
              <div className="md:col-span-8 space-y-3">
                {coupons.map((cp) => (
                  <div key={cp.id} className="bg-white border border-[#E6E0D6] p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-[#1E2B3A] tracking-wider">{cp.code}</p>
                      <p className="text-xs text-[#6B655D]">{cp.discountValue}% off · Min order ₹{cp.minOrderValue}</p>
                    </div>
                    <button type="button" onClick={() => { const next = coupons.filter((x) => x.id !== cp.id); setCoupons(next); localStorage.setItem(COUPONS_KEY, JSON.stringify(next)); }} className="text-rose-700 text-xs cursor-pointer">Delete</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBSCRIBERS */}
          {tab === 'subscribers' && (
            <div className="bg-white border border-[#E6E0D6] p-6">
              <h3 className="font-serif text-2xl text-[#1E2B3A] mb-4">Newsletter Subscribers ({subscribers.length})</h3>
              {subscribers.length === 0 ? <p className="text-xs text-[#726A60]">No sign-ups yet.</p> : (
                <ul className="divide-y divide-[#EFEAE1] text-sm">
                  {subscribers.map((s, i) => (
                    <li key={i} className="py-2.5 flex justify-between"><span>{s.email}</span><span className="text-xs text-[#8E867B]">{new Date(s.ts).toLocaleDateString()}</span></li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* SETTINGS: RAZORPAY, ANNOUNCEMENT, ADMIN CREDENTIALS */}
          {tab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E6E0D6] p-6 space-y-4">
                <h3 className="font-serif text-2xl text-[#1E2B3A]">Razorpay &amp; Storefront</h3>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Moving Header Marquee Text</label>
                  <input type="text" value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Razorpay Key ID</label>
                  <input type="text" value={rzpKey} onChange={(e) => setRzpKey(e.target.value)} placeholder="rzp_test_... or rzp_live_..." className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>
                <div className="flex gap-6 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={onlineOn} onChange={(e) => setOnlineOn(e.target.checked)} className="accent-[#1E2B3A]" /> Razorpay Online Enabled</label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={codOn} onChange={(e) => setCodOn(e.target.checked)} className="accent-[#1E2B3A]" /> Cash on Delivery Enabled</label>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await updateStoreSettings({ ...settings, announcementBarText: announcementText });
                    await updateHomepageCMS({ ...homepageCMS, announcementText });
                    await updatePaymentSettings({ ...paymentSettings, razorpayKeyId: rzpKey, onlinePaymentsEnabled: onlineOn, codEnabled: codOn });
                    flash('Store & Razorpay settings saved');
                  }}
                  className="px-6 h-10 bg-[#1E2B3A] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Save Settings
                </button>
              </div>

              <div className="bg-white border border-[#E6E0D6] p-6 space-y-4">
                <h3 className="font-serif text-2xl text-[#1E2B3A]">Panel Security (/decoreapanel)</h3>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Admin ID / Email</label>
                  <input type="text" value={newAdminId} onChange={(e) => setNewAdminId(e.target.value)} className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">New Password</label>
                  <input type="password" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} placeholder="Leave blank to keep current" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = getStoredCreds();
                    localStorage.setItem(PANEL_CREDS_KEY, JSON.stringify({ id: newAdminId.trim() || current.id, password: newAdminPass.trim() || current.password }));
                    setNewAdminPass('');
                    flash('Admin credentials updated');
                  }}
                  className="px-6 h-10 bg-[#1E2B3A] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Update Credentials
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Order Status & Tracking Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#141D28]/60 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <form onSubmit={saveOrderUpdate} onClick={(e) => e.stopPropagation()} className="bg-white max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#ECE6DC] pb-3">
              <div>
                <h3 className="font-serif text-xl text-[#1E2B3A]">Update {selectedOrder.orderNumber}</h3>
                <p className="text-[11px] text-[#726A60]">{selectedOrder.customerName} · ₹{selectedOrder.total.toLocaleString('en-IN')}</p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Order Status</label>
              <select value={oStatus} onChange={(e) => setOStatus(e.target.value as OrderStatus)} className="w-full h-10 px-3 border border-[#D8D1C5] text-sm bg-white">
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Courier</label>
                <input type="text" value={oCourier} onChange={(e) => setOCourier(e.target.value)} className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Tracking ID</label>
                <input type="text" value={oTracking} onChange={(e) => setOTracking(e.target.value)} placeholder="AWB / Tracking #" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Current Location</label>
                <input type="text" value={oLocation} onChange={(e) => setOLocation(e.target.value)} className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5C554B] mb-1">Est. Delivery</label>
                <input type="text" value={oEta} onChange={(e) => setOEta(e.target.value)} placeholder="e.g. 30 Dec 2026" className="w-full h-10 px-3 border border-[#D8D1C5] text-xs" />
              </div>
            </div>
            <textarea rows={2} value={oNote} onChange={(e) => setONote(e.target.value)} placeholder="Update note visible to customer in tracking..." className="w-full p-3 border border-[#D8D1C5] text-xs" />
            <button type="submit" className="w-full h-11 bg-[#1E2B3A] text-white text-xs uppercase tracking-wider cursor-pointer">Save &amp; Notify Tracking</button>
          </form>
        </div>
      )}
    </div>
  );
};
