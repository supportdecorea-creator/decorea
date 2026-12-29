import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  CreditCard,
  AlertTriangle,
  Package,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';
import { Category, Order, Product } from '../../types';
import { ORDER_FLOW } from '../../services/orderService';
import { PlantImage } from '../../utils/imageFallback';
import { getPaidViaLabel } from '../../utils/paymentLabel';

const toLocalDayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

interface AdminAnalyticsViewProps {
  orders: Order[];
  products: Product[];
  categories: Category[];
  onManageOrder: (order: Order) => void;
  onEditProduct: (product: Product) => void;
  onGoTab: (tab: 'orders' | 'products' | 'categories' | 'coupons' | 'subscribers' | 'settings') => void;
}

const isCancelled = (o: Order) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Refunded';

const statusBadgeClass = (status: string) => {
  if (status === 'Cancelled' || status === 'Refunded') return 'bg-neutral-900 text-white';
  if (status === 'Delivered') return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  if (status === 'Shipped' || status === 'Out for Delivery') return 'bg-blue-50 text-blue-800 border border-blue-200';
  return 'bg-gray-100 text-gray-800 border border-gray-200';
};

export const AdminAnalyticsView: React.FC<AdminAnalyticsViewProps> = ({
  orders,
  products,
  categories,
  onManageOrder,
  onEditProduct,
  onGoTab,
}) => {
  const [range, setRange] = useState<7 | 30>(7);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => !isCancelled(o));
    const cancelledOrders = orders.filter(isCancelled);
    const grossRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const netRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);
    const cancelledValue = cancelledOrders.reduce((s, o) => s + (o.total || 0), 0);
    const razorpayOrders = validOrders.filter((o) => o.paymentMethod === 'razorpay' || o.paymentStatus === 'paid');
    const codOrders = validOrders.filter((o) => o.paymentMethod === 'cod');
    const razorpayRevenue = razorpayOrders.reduce((s, o) => s + (o.total || 0), 0);
    const codRevenue = codOrders.reduce((s, o) => s + (o.total || 0), 0);
    const activeOrders = validOrders.filter((o) => o.orderStatus !== 'Delivered').length;
    const deliveredOrders = validOrders.filter((o) => o.orderStatus === 'Delivered').length;
    const aov = validOrders.length > 0 ? Math.round(netRevenue / validOrders.length) : 0;
    const totalUnitsSold = validOrders.reduce(
      (s, o) => s + (o.items || []).reduce((sum, it) => sum + (it.quantity || 0), 0),
      0
    );
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5);
    const outOfStock = products.filter((p) => p.stock <= 0);
    const inventoryValue = products.reduce((s, p) => s + (p.price || 0) * Math.max(0, p.stock || 0), 0);

    return {
      validOrders,
      cancelledOrders,
      grossRevenue,
      netRevenue,
      cancelledValue,
      razorpayOrders: razorpayOrders.length,
      codOrders: codOrders.length,
      razorpayRevenue,
      codRevenue,
      activeOrders,
      deliveredOrders,
      aov,
      totalUnitsSold,
      lowStock,
      outOfStock,
      inventoryValue,
      onlinePct: netRevenue > 0 ? Math.round((razorpayRevenue / netRevenue) * 100) : 0,
    };
  }, [orders, products]);

  // Revenue over last 7 / 30 days (local timezone so IST orders always land on today's bar!)
  const series = useMemo(() => {
    const days: { key: string; label: string; revenue: number; count: number }[] = [];
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toLocalDayKey(d);
      days.push({
        key,
        label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        revenue: 0,
        count: 0,
      });
    }
    const map = new Map(days.map((d) => [d.key, d]));
    orders.forEach((o) => {
      if (isCancelled(o)) return;
      const key = toLocalDayKey(new Date(o.createdAt));
      const bucket = map.get(key);
      if (bucket) {
        bucket.revenue += o.total || 0;
        bucket.count += 1;
      }
    });
    // Scale cleanly to actual revenue so even small test orders render clearly
    const maxRev = Math.max(10, ...days.map((d) => d.revenue));
    return { days, maxRev };
  }, [orders, range]);

  // Status pipeline counts
  const pipeline = useMemo(() => {
    const counts = new Map<string, number>();
    ORDER_FLOW.forEach((s) => counts.set(s, 0));
    counts.set('Cancelled', 0);
    orders.forEach((o) => {
      const key = isCancelled(o) ? 'Cancelled' : o.orderStatus;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const max = Math.max(1, orders.length);
    return [...ORDER_FLOW, 'Cancelled'].map((status) => ({
      status,
      count: counts.get(status) || 0,
      pct: Math.round(((counts.get(status) || 0) / max) * 100),
    }));
  }, [orders]);

  // Sales by category (or catalog stock count when no orders yet)
  const categoryStats = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; units: number; products: number }>();
    const prodMap = new Map<string, Product>(products.map((p) => [p.id, p]));
    products.forEach((p) => {
      const k = p.category || 'other';
      const curr = map.get(k) || {
        name: categories.find((c) => c.slug === k)?.name || k.replace(/-/g, ' '),
        revenue: 0,
        units: 0,
        products: 0,
      };
      curr.products += 1;
      map.set(k, curr);
    });
    metrics.validOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const prod = prodMap.get(it.productId);
        const k = it.category || prod?.category || 'other';
        const curr = map.get(k) || {
          name: categories.find((c) => c.slug === k)?.name || k.replace(/-/g, ' '),
          revenue: 0,
          units: 0,
          products: 0,
        };
        curr.revenue += (it.price || 0) * (it.quantity || 0);
        curr.units += it.quantity || 0;
        map.set(k, curr);
      });
    });
    const list = Array.from(map.values());
    const hasSales = list.some((x) => x.revenue > 0);
    return {
      hasSales,
      rows: list
        .sort((a, b) => (hasSales ? b.revenue - a.revenue : b.products - a.products))
        .slice(0, 7),
    };
  }, [products, categories, metrics.validOrders]);

  // Top-selling products leaderboard
  const topProducts = useMemo(() => {
    const map = new Map<string, { id: string; name: string; sku: string; image: string; units: number; revenue: number }>();
    const prodMap = new Map<string, Product>(products.map((p) => [p.id, p]));
    metrics.validOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const prod = prodMap.get(it.productId);
        const key = it.productId || it.name;
        const curr = map.get(key) || {
          id: it.productId,
          name: it.name,
          sku: it.sku || prod?.sku || '',
          image: it.image || prod?.images?.[0] || '',
          units: 0,
          revenue: 0,
        };
        curr.units += it.quantity || 0;
        curr.revenue += (it.price || 0) * (it.quantity || 0);
        map.set(key, curr);
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [metrics.validOrders, products]);

  // SVG Donut math for payment split
  const donutTotal = Math.max(1, metrics.razorpayRevenue + metrics.codRevenue + metrics.cancelledValue);
  const R = 42;
  const C = 2 * Math.PI * R;
  const onlineDash = (metrics.razorpayRevenue / donutTotal) * C;
  const codDash = (metrics.codRevenue / donutTotal) * C;
  const cancelDash = (metrics.cancelledValue / donutTotal) * C;

  const activePoint = hoverIdx !== null ? series.days[hoverIdx] : null;
  const maxCatVal = Math.max(
    1,
    ...categoryStats.rows.map((r) => (categoryStats.hasSales ? r.revenue : r.products))
  );

  return (
    <div className="space-y-6">
      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Net Revenue',
            val: `₹${metrics.netRevenue.toLocaleString('en-IN')}`,
            sub: `${metrics.totalUnitsSold} units sold`,
            icon: <TrendingUp className="w-4 h-4 text-emerald-700" />,
          },
          {
            label: 'Total Orders',
            val: String(orders.length),
            sub: `${metrics.activeOrders} active · ${metrics.deliveredOrders} done`,
            icon: <ShoppingBag className="w-4 h-4 text-gray-800" />,
          },
          {
            label: 'Avg. Order Value',
            val: `₹${metrics.aov.toLocaleString('en-IN')}`,
            sub: `${metrics.validOrders.length} valid orders`,
            icon: <BarChart3 className="w-4 h-4 text-blue-700" />,
          },
          {
            label: 'Online Payments',
            val: `₹${metrics.razorpayRevenue.toLocaleString('en-IN')}`,
            sub: `${metrics.onlinePct}% of net sales`,
            icon: <CreditCard className="w-4 h-4 text-indigo-700" />,
          },
          {
            label: 'Catalog Live',
            val: String(products.length),
            sub: `₹${Math.round(metrics.inventoryValue / 1000).toLocaleString('en-IN')}k stock value`,
            icon: <Package className="w-4 h-4 text-gray-800" />,
          },
          {
            label: 'Low / Out Stock',
            val: String(metrics.lowStock.length + metrics.outOfStock.length),
            sub: `${metrics.outOfStock.length} out · ${metrics.lowStock.length} low (≤5)`,
            icon: <AlertTriangle className="w-4 h-4 text-amber-600" />,
          },
        ].map((k) => (
          <div key={k.label} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-gray-500">{k.label}</p>
              <span className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                {k.icon}
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-semibold text-gray-900 mt-2 tracking-tight truncate">{k.val}</p>
            <p className="text-[10.5px] text-gray-400 mt-1 truncate">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Revenue Trend + Payment Split Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Over Time */}
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-xl p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Revenue Trend</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {activePoint
                  ? `${activePoint.label} — ₹${activePoint.revenue.toLocaleString('en-IN')} (${activePoint.count} orders)`
                  : `Live non-cancelled sales across the last ${range} days`}
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-[11px] font-medium">
              {([7, 30] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setRange(d);
                    setHoverIdx(null);
                  }}
                  className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                    range === d ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex-1 min-h-[210px] flex items-end gap-1.5 sm:gap-2 pt-4 pb-6 px-1 border-b border-gray-100">
            {/* Subtle horizontal guide lines */}
            <div className="absolute inset-x-0 top-4 bottom-6 flex flex-col justify-between pointer-events-none">
              {[1, 0.5, 0].map((tick) => (
                <div key={tick} className="w-full border-t border-dashed border-gray-100 flex items-center">
                  <span className="-mt-4 text-[9px] text-gray-400 bg-white pr-1">
                    {tick === 0 ? '₹0' : `₹${Math.round(series.maxRev * tick).toLocaleString('en-IN')}`}
                  </span>
                </div>
              ))}
            </div>

            {series.days.map((d, i) => {
              const pct = Math.max(d.revenue > 0 ? 6 : 2, Math.round((d.revenue / series.maxRev) * 100));
              const isHover = hoverIdx === i;
              const showLabel = range === 7 || i % 5 === 0 || i === series.days.length - 1;
              return (
                <div
                  key={d.key}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                >
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[34px] rounded-t-md transition-all duration-300 ${
                      d.revenue > 0
                        ? isHover
                          ? 'bg-gray-900'
                          : 'bg-gray-800/85'
                        : isHover
                        ? 'bg-gray-300'
                        : 'bg-gray-100'
                    }`}
                  />
                  {showLabel && (
                    <span className="absolute -bottom-5 text-[9.5px] text-gray-400 whitespace-nowrap">
                      {d.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Split Donut */}
        <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Payment Breakdown</h2>
            <p className="text-[11px] text-gray-500 mt-0.5">Live revenue split by checkout method</p>
          </div>

          <div className="my-5 flex items-center justify-center relative">
            <svg width="132" height="132" viewBox="0 0 112 112" className="-rotate-90">
              <circle cx="56" cy="56" r={R} fill="none" stroke="#F3F4F6" strokeWidth="14" />
              {metrics.razorpayRevenue > 0 && (
                <circle
                  cx="56"
                  cy="56"
                  r={R}
                  fill="none"
                  stroke="#111827"
                  strokeWidth="14"
                  strokeDasharray={`${onlineDash} ${C}`}
                  strokeDashoffset={0}
                />
              )}
              {metrics.codRevenue > 0 && (
                <circle
                  cx="56"
                  cy="56"
                  r={R}
                  fill="none"
                  stroke="#9CA3AF"
                  strokeWidth="14"
                  strokeDasharray={`${codDash} ${C}`}
                  strokeDashoffset={-onlineDash}
                />
              )}
              {metrics.cancelledValue > 0 && (
                <circle
                  cx="56"
                  cy="56"
                  r={R}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="14"
                  strokeDasharray={`${cancelDash} ${C}`}
                  strokeDashoffset={-(onlineDash + codDash)}
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Gross</span>
              <span className="text-sm font-bold text-gray-900">
                ₹{Math.round(metrics.grossRevenue).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { color: 'bg-gray-900', label: 'Online (UPI / Card)', val: metrics.razorpayRevenue, count: metrics.razorpayOrders },
              { color: 'bg-gray-400', label: 'Cash on Delivery', val: metrics.codRevenue, count: metrics.codOrders },
              { color: 'bg-gray-200', label: 'Cancelled / Refunded', val: metrics.cancelledValue, count: metrics.cancelledOrders.length },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-gray-600">
                  <span className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
                  <span>{row.label} ({row.count})</span>
                </span>
                <span className="font-semibold text-gray-900">₹{row.val.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Order Pipeline + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Order Pipeline Status</h2>
            <button
              type="button"
              onClick={() => onGoTab('orders')}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {pipeline.map((p) => (
              <div key={p.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-700 font-medium">{p.status}</span>
                  <span className="text-gray-500 font-mono">
                    {p.count} <span className="text-gray-400">({p.pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      p.status === 'Cancelled' ? 'bg-gray-400' : p.status === 'Delivered' ? 'bg-emerald-600' : 'bg-gray-900'
                    }`}
                    style={{ width: `${p.count > 0 ? Math.max(4, p.pct) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                {categoryStats.hasSales ? 'Revenue by Category' : 'Catalog Distribution by Category'}
              </h2>
              <p className="text-[11px] text-gray-400">
                {categoryStats.hasSales ? 'Live sales ranking across collections' : 'Active product count (updates live with orders)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onGoTab('categories')}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
            >
              Categories <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {categoryStats.rows.map((r) => {
              const val = categoryStats.hasSales ? r.revenue : r.products;
              const pct = Math.round((val / maxCatVal) * 100);
              return (
                <div key={r.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-800 font-medium capitalize truncate pr-3">{r.name}</span>
                    <span className="text-gray-500 font-mono shrink-0">
                      {categoryStats.hasSales
                        ? `₹${r.revenue.toLocaleString('en-IN')} · ${r.units} sold`
                        : `${r.products} products`}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gray-900 transition-all duration-500"
                      style={{ width: `${val > 0 ? Math.max(5, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Top-Selling Products + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Top-Selling Products</h2>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">
              Top products automatically appear here once orders come in.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {topProducts.map((item, idx) => (
                <div key={item.id || item.name} className="py-2.5 flex items-center gap-3">
                  <span className="w-5 text-xs font-mono font-semibold text-gray-400">#{idx + 1}</span>
                  <div className="w-10 h-10 rounded-lg border border-gray-200 bg-white overflow-hidden shrink-0 p-0.5">
                    <PlantImage src={item.image} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-900 truncate">{item.name}</p>
                    <p className="text-[10.5px] text-gray-400 font-mono">{item.sku} · {item.units} units</p>
                  </div>
                  <span className="text-xs font-semibold text-gray-900 shrink-0">
                    ₹{item.revenue.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Inventory Health &amp; Alerts</h2>
            <button
              type="button"
              onClick={() => onGoTab('products')}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
            >
              All products →
            </button>
          </div>
          {metrics.outOfStock.length === 0 && metrics.lowStock.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs font-medium text-emerald-700">All {products.length} products are well stocked.</p>
              <p className="text-[11px] text-gray-400 mt-1">Items with ≤ 5 units left automatically appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 max-h-[260px] overflow-y-auto pr-1">
              {[...metrics.outOfStock, ...metrics.lowStock].slice(0, 8).map((p) => (
                <div key={p.id} className="py-2.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg border border-gray-200 bg-white overflow-hidden shrink-0 p-0.5">
                    <PlantImage src={p.images?.[0]} alt={p.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-900 truncate">{p.name}</p>
                    <p className="text-[10.5px] font-mono text-gray-400">{p.sku}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      p.stock <= 0 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {p.stock <= 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditProduct(p)}
                    className="text-xs font-medium text-gray-900 underline underline-offset-2 cursor-pointer shrink-0"
                  >
                    Restock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Live Orders */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
          <button
            type="button"
            onClick={() => onGoTab('orders')}
            className="text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            View all →
          </button>
        </div>
        {orders.length === 0 ? (
          <p className="text-xs text-gray-500 p-8 text-center">No orders yet. Orders placed online or via COD appear here in real time.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 8).map((o) => {
                  const cancelled = isCancelled(o);
                  return (
                    <tr key={o.id} className={cancelled ? 'grayscale bg-gray-50 text-gray-500' : 'hover:bg-gray-50'}>
                      <td className="py-3.5 px-4 font-mono font-semibold text-gray-900 whitespace-nowrap">
                        #{o.orderNumber}
                        <div className="text-[10px] font-sans font-normal text-gray-400">
                          {new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-gray-900">{o.customerName}</div>
                        <div className="text-[10.5px] text-gray-500">{o.shippingAddress?.city || '—'} · {o.customerPhone}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="truncate font-medium text-gray-800">
                          {o.items?.[0]?.name || `${o.items?.length || 0} item`}
                        </div>
                        <div className="text-[10.5px] text-gray-500">
                          {o.items?.reduce((s, i) => s + i.quantity, 0)} pc
                          {(o.items?.length || 0) > 1 ? ` · +${o.items.length - 1} more` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[11px] font-medium text-gray-800 whitespace-nowrap">
                        {getPaidViaLabel(o)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900 whitespace-nowrap">₹{o.total.toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${statusBadgeClass(o.orderStatus)}`}>
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onManageOrder(o)}
                          className="text-xs font-medium text-gray-900 underline underline-offset-2 cursor-pointer"
                        >
                          Details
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
    </div>
  );
};
