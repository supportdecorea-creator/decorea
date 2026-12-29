import React, { useState, useEffect } from 'react';
import { realShipping, COURIER_PENDING_TEXT } from '../../utils/shipping';
import {
  Search,
  Truck,
  PackageCheck,
  CheckCircle2,
  Clock,
  MapPin,
  AlertCircle,
  ShieldCheck,
  MessageCircle,
  Copy,
  Check,
  Star,
  X,
} from '../common/Icons';
import { Order, OrderStatus } from '../../types';
import { subscribeToOrder } from '../../services/orderService';
import { CancelOrderModal, canCancelOrder } from './CancelOrderModal';
import { CancelledOrderCard, isOrderCancelled } from './CancelledOrderCard';
import { submitReview } from '../../services/reviewService';
import { pushOrderToShiprocket, syncShiprocket, ShiprocketTracking } from '../../services/shiprocketService';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { PlantImage } from '../../utils/imageFallback';
import { printInvoice } from '../../utils/invoice';

export interface OrderTrackingPageProps {
  initialOrderNumber?: string;
  embedded?: boolean;
}

const navTo = (path: string) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0 });
};

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  initialOrderNumber,
  embedded = false,
}) => {
  const [query, setQuery] = useState(initialOrderNumber || '');
  const [activeTrackingNumber, setActiveTrackingNumber] = useState(initialOrderNumber || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [courierTrack, setCourierTrack] = useState<ShiprocketTracking | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const canCancel = canCancelOrder(order);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedAWB, setCopiedAWB] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const { settings } = useStoreSettings();

  // Review modal state
  const [reviewModalItem, setReviewModalItem] = useState<{
    id: string;
    name: string;
    image: string;
    slug?: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  // Sync live Shiprocket status when an order is loaded
  useEffect(() => {
    if (!order || isOrderCancelled(order)) return;
    let alive = true;
    (async () => {
      const loginProblem = /login|blocked|password|unauthori/i.test(order.shiprocketError || '');
      if (
        !order.shiprocketOrderId &&
        !loginProblem &&
        (order.paymentMethod === 'cod' ||
          (order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid'))
      ) {
        await pushOrderToShiprocket(order);
        return;
      }
      const t = await syncShiprocket(order);
      if (alive && t) setCourierTrack(t);
    })();
    return () => {
      alive = false;
    };
  }, [order?.id, order?.orderStatus, order?.shiprocketOrderId, order?.shiprocketShipmentId]);

  useEffect(() => {
    if (initialOrderNumber) {
      setQuery(initialOrderNumber);
      setActiveTrackingNumber(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const idParam = urlParams.get('id') || urlParams.get('orderNumber');
    if (idParam && !initialOrderNumber) {
      setQuery(idParam);
      setActiveTrackingNumber(idParam);
    }
  }, [initialOrderNumber]);

  useEffect(() => {
    if (!activeTrackingNumber.trim()) return;
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToOrder(activeTrackingNumber.trim(), (liveOrder) => {
      setLoading(false);
      setLastRefreshed(new Date());
      if (liveOrder) {
        setOrder(liveOrder);
        setError(null);
      } else {
        setOrder(null);
        setError(
          'No order found matching this Order Number or Phone number. Please check and try again.'
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, [activeTrackingNumber]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setActiveTrackingNumber(query.trim());
  };

  const handleCopyAWB = (awb: string) => {
    navigator.clipboard.writeText(awb);
    setCopiedAWB(true);
    setTimeout(() => setCopiedAWB(false), 2000);
  };

  const steps: { label: OrderStatus; desc: string; icon: string }[] = [
    { label: 'Pending', desc: 'Order Placed', icon: 'fa-solid fa-clipboard-check' },
    { label: 'Confirmed', desc: 'Atelier Verified', icon: 'fa-solid fa-gem' },
    { label: 'Packed', desc: 'Cushioned & Sealed', icon: 'fa-solid fa-box-open' },
    { label: 'Shipped', desc: 'In Transit', icon: 'fa-solid fa-truck-fast' },
    { label: 'Out for Delivery', desc: 'With Local Courier', icon: 'fa-solid fa-route' },
    { label: 'Delivered', desc: 'Arrived Safely', icon: 'fa-solid fa-house-chimney' },
  ];

  const getStepIndex = (status: OrderStatus) => {
    const idx = steps.findIndex((s) => s.label === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = order ? getStepIndex(order.orderStatus) : 0;
  const progressPct = (currentStepIdx / (steps.length - 1)) * 100;

  const defaultEstDate = new Date(Date.now() + 4 * 86400000).toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const waNum = (settings.whatsappSupportNumber || settings.contactPhone || '918700458551').replace(
    /[^0-9]/g,
    ''
  );
  const waHref = waNum.length === 10 ? `91${waNum}` : waNum || '918700458551';

  return (
    <div className={embedded ? 'space-y-6' : 'bg-[#FAF0E2] min-h-screen py-10 sm:py-14'}>
      <div className={embedded ? 'w-full' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8'}>
        {!embedded && (
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 bg-[#FDF7EE] border border-[#DFD1BC] text-[#9C6823] text-[10px] font-bold uppercase tracking-[0.25em] px-4 py-1.5 rounded-full mb-3">
              <span className="w-2 h-2 rounded-full bg-[#9C6823] animate-pulse inline-block" />
              Live Order Tracking
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0D1B2A]">
              Track Your DeCorea Order
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5145] mt-2 leading-relaxed">
              Monitor real-time dispatch milestones, courier AWB updates, and doorstep delivery progress.
            </p>
          </div>
        )}

        {/* Search Input Box */}
        <div className="bg-[#FDF7EE] p-4 sm:p-5 rounded-2xl border border-[#DFD1BC] max-w-2xl mx-auto shadow-xs">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                required
                placeholder="Enter Order ID (e.g. DC-123456) or 10-digit Phone"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-white border border-[#DFD1BC] text-[#0D1B2A] text-xs sm:text-sm placeholder:text-[#9A8E7F] focus:outline-none focus:border-[#9C6823]"
              />
              <Search className="w-4 h-4 text-[#9C6823] absolute left-3.5 top-3.5" />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] font-bold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
            >
              {loading ? 'Locating...' : 'Track Order'}
            </button>
          </form>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 max-w-2xl mx-auto p-4 rounded-2xl bg-[#FDF7EE] border border-[#9C6823]/40 text-[#0D1B2A] text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#9C6823]" />
            <span>{error}</span>
          </div>
        )}

        {/* Cancelled order — Monochrome black & white view */}
        {order && isOrderCancelled(order) && (
          <div className="mt-8 animate-fadeIn">
            <CancelledOrderCard order={order} navigate={navTo} />
          </div>
        )}

        {/* Active / Delivered Tracking Details View */}
        {order && !isOrderCancelled(order) && (
          <div className="mt-8 bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-5 sm:p-8 lg:p-10 space-y-8 shadow-[0_14px_34px_-24px_rgba(13,27,42,0.22)] animate-fadeIn">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DFD1BC]">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] uppercase font-bold text-[#8C7E6C] tracking-[0.18em]">
                    Order Reference
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#0D1B2A] bg-[#F2E5D2] border border-[#DFD1BC] px-2.5 py-0.5 rounded-full font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9C6823] animate-pulse" />
                    Live Sync
                  </span>
                </div>
                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#0D1B2A] mt-1">
                  #{order.orderNumber}
                </h2>
                <span className="text-xs text-[#6C6052]">
                  Placed on{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  at{' '}
                  {new Date(order.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="flex flex-col sm:items-end gap-2">
                <span className="inline-flex items-center gap-1.5 bg-[#0D1B2A] text-[#FAF0E2] text-[11px] font-bold px-4 py-1.5 rounded-full uppercase tracking-[0.14em] self-start sm:self-end">
                  <PackageCheck className="w-3.5 h-3.5 text-[#E5CAA0]" />
                  {order.orderStatus}
                </span>
                <div className="flex items-center gap-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => printInvoice(order, settings)}
                    className="inline-flex items-center gap-1 font-semibold text-[#9C6823] hover:text-[#0D1B2A] underline underline-offset-2 cursor-pointer"
                  >
                    <i className="fa-regular fa-file-lines text-xs" aria-hidden="true" />
                    View Invoice
                  </button>
                  <span className="text-[#8C7E6C] font-mono text-[10px]">
                    Synced {lastRefreshed.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Connected Progress Timeline (Horizontal on md+, Vertical on mobile) */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-serif font-bold text-lg text-[#0D1B2A]">
                  Shipment Timeline
                </h3>
                <span className="text-xs text-[#9C6823] font-semibold">
                  {order.orderStatus === 'Delivered'
                    ? 'Delivered'
                    : `Est. Delivery: ${order.estimatedDeliveryDate || defaultEstDate}`}
                </span>
              </div>

              {/* Desktop / Tablet Connected Horizontal Line */}
              <div className="hidden md:block relative pt-4 pb-2 px-4">
                <div className="relative flex items-start justify-between">
                  {/* Track base line */}
                  <div className="absolute left-6 right-6 top-5 h-[3px] bg-[#E6DAC7] rounded-full" />
                  {/* Progress fill line */}
                  <div
                    className="absolute left-6 top-5 h-[3px] bg-[#0D1B2A] rounded-full transition-all duration-700"
                    style={{ width: `calc((100% - 3rem) * ${progressPct / 100})` }}
                  />
                  {steps.map((step, idx) => {
                    const isCompleted = idx < currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    const isDoneOrCurrent = idx <= currentStepIdx;
                    return (
                      <div key={step.label} className="relative z-10 flex flex-col items-center text-center w-28">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                            isCurrent
                              ? 'bg-[#0D1B2A] border-[#9C6823] text-[#E5CAA0] shadow-md scale-110'
                              : isCompleted
                              ? 'bg-[#0D1B2A] border-[#0D1B2A] text-[#FAF0E2]'
                              : 'bg-[#FAF0E2] border-[#DFD1BC] text-[#9A8E7F]'
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <i className={`${step.icon} text-xs`} aria-hidden="true" />
                          )}
                        </div>
                        <span
                          className={`mt-2.5 text-xs font-bold ${
                            isDoneOrCurrent ? 'text-[#0D1B2A]' : 'text-[#8C7E6C]'
                          }`}
                        >
                          {step.label}
                        </span>
                        <span className="text-[10px] text-[#6C6052] mt-0.5 leading-snug">
                          {step.desc}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Connected Vertical Timeline */}
              <div className="md:hidden relative pl-2 space-y-5">
                {steps.map((step, idx) => {
                  const isCompleted = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  const isLast = idx === steps.length - 1;
                  return (
                    <div key={step.label} className="relative flex items-start gap-4">
                      {!isLast && (
                        <span
                          className={`absolute left-[15px] top-8 -bottom-5 w-[2px] ${
                            idx < currentStepIdx ? 'bg-[#0D1B2A]' : 'bg-[#DFD1BC]'
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                          isCurrent
                            ? 'bg-[#0D1B2A] border-[#9C6823] text-[#E5CAA0] shadow-xs'
                            : isCompleted
                            ? 'bg-[#0D1B2A] border-[#0D1B2A] text-[#FAF0E2]'
                            : 'bg-[#FAF0E2] border-[#DFD1BC] text-[#9A8E7F]'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <i className={`${step.icon} text-[11px]`} aria-hidden="true" />
                        )}
                      </div>
                      <div className="pt-1">
                        <p
                          className={`text-sm font-bold leading-none ${
                            idx <= currentStepIdx ? 'text-[#0D1B2A]' : 'text-[#8C7E6C]'
                          }`}
                        >
                          {step.label}
                          {isCurrent && (
                            <span className="ml-2 text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F2E5D2] text-[#9C6823] font-bold">
                              Current
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#6C6052] mt-1">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Details, Courier & Delivery Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-[#DFD1BC] text-xs">
              <div className="bg-[#FAF0E2] p-5 rounded-2xl border border-[#DFD1BC] space-y-3">
                <span className="font-bold text-[#0D1B2A] flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
                  <Truck className="w-4 h-4 text-[#9C6823]" />
                  Courier &amp; Dispatch Details
                </span>
                {realShipping(order).courier || realShipping(order).awb ? (
                  <>
                    <div>
                      <span className="text-[#8C7E6C] text-[10px] uppercase font-bold tracking-wider block">
                        Courier Partner
                      </span>
                      <p className="font-semibold text-[#0D1B2A] text-sm mt-0.5">
                        {realShipping(order).courier || '—'}
                      </p>
                    </div>
                    {realShipping(order).awb && (
                      <div>
                        <span className="text-[#8C7E6C] text-[10px] uppercase font-bold tracking-wider block">
                          AWB Tracking Number
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono font-bold text-[#0D1B2A] bg-white px-2.5 py-1 rounded-lg border border-[#DFD1BC]">
                            {realShipping(order).awb}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyAWB(realShipping(order).awb)}
                            className="text-[#5C5145] hover:text-[#0D1B2A] text-[11px] flex items-center gap-1 border border-[#DFD1BC] rounded-lg px-2.5 py-1 bg-white cursor-pointer"
                          >
                            {copiedAWB ? (
                              <>
                                <Check className="w-3 h-3 text-[#9C6823]" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-[#5C5145] leading-relaxed">{COURIER_PENDING_TEXT}</p>
                )}
                <div>
                  <span className="text-[#8C7E6C] text-[10px] uppercase font-bold tracking-wider block">
                    Current Location
                  </span>
                  <p className="font-semibold text-[#0D1B2A] flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#9C6823]" />
                    {realShipping(order).location || 'DeCorea Dispatch Atelier'}
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF0E2] p-5 rounded-2xl border border-[#DFD1BC] space-y-3">
                <span className="font-bold text-[#0D1B2A] flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
                  <MapPin className="w-4 h-4 text-[#9C6823]" />
                  Delivery &amp; Payment Summary
                </span>
                <div>
                  <p className="text-[#0D1B2A] font-bold text-sm">{order.shippingAddress.fullName}</p>
                  <p className="text-[#5C5145] mt-0.5">{order.shippingAddress.street}</p>
                  {order.shippingAddress.landmark && (
                    <p className="text-[#6C6052]">Landmark: {order.shippingAddress.landmark}</p>
                  )}
                  <p className="text-[#0D1B2A] font-medium">
                    {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                    {order.shippingAddress.pincode}
                  </p>
                  <p className="text-[#5C5145] mt-1 font-mono">{order.shippingAddress.phone}</p>
                </div>

                <div className="pt-2.5 border-t border-[#DFD1BC] flex items-center justify-between gap-2">
                  <span className="text-[#6C6052]">Payment</span>
                  <span className="font-bold text-[#0D1B2A] uppercase">
                    {order.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : `Paid Online · Razorpay`}
                  </span>
                </div>
              </div>
            </div>

            {/* Shiprocket live scan timeline */}
            {(order.shiprocketOrderId || courierTrack) && (
              <div className="pt-6 border-t border-[#DFD1BC] text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="font-serif font-bold text-base text-[#0D1B2A] flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#9C6823]" />
                    Live Courier Updates
                  </h4>
                  {(courierTrack?.trackUrl || order.shiprocketTrackUrl) && (
                    <a
                      href={courierTrack?.trackUrl || order.shiprocketTrackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#9C6823] hover:text-[#0D1B2A] underline underline-offset-2"
                    >
                      Open courier page
                    </a>
                  )}
                </div>
                {courierTrack && courierTrack.activities.length > 0 ? (
                  <ol className="space-y-3 border-l-2 border-[#DFD1BC] pl-4 ml-1">
                    {courierTrack.activities.map((a, i) => (
                      <li key={i} className="relative">
                        <span
                          className={`absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full ${
                            i === 0 ? 'bg-[#9C6823]' : 'bg-[#C9B9A2]'
                          }`}
                        />
                        <p className={i === 0 ? 'font-semibold text-[#0D1B2A]' : 'text-[#5C5145]'}>
                          {a.activity}
                        </p>
                        <p className="text-[11px] text-[#6C6052]">
                          {[a.location, a.date].filter(Boolean).join(' · ')}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-[#5C5145]">
                    Scan-by-scan courier updates will appear here once the parcel is picked up.
                  </p>
                )}
              </div>
            )}

            {/* Activity History Timeline */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="pt-6 border-t border-[#DFD1BC]">
                <h4 className="font-serif font-bold text-base text-[#0D1B2A] mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#9C6823]" />
                  Order Activity History
                </h4>
                <div className="bg-[#FAF0E2] p-4 sm:p-5 rounded-2xl border border-[#DFD1BC]">
                  <ol className="space-y-3.5 border-l-2 border-[#DFD1BC] pl-4 ml-1">
                    {order.statusHistory.map((item, idx) => (
                      <li key={idx} className="relative text-xs">
                        <span className="absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full bg-[#0D1B2A]" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0D1B2A]">{item.status}</span>
                          <span className="text-[10px] text-[#6C6052]">
                            {new Date(item.timestamp).toLocaleString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        {item.note && <p className="text-[#5C5145] text-[11px] mt-0.5">{item.note}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* Order Items & Price Breakdown */}
            <div className="pt-6 border-t border-[#DFD1BC] space-y-4">
              <h4 className="font-serif font-bold text-base text-[#0D1B2A]">
                Items in This Shipment ({order.items.length})
              </h4>
              <div className="divide-y divide-[#DFD1BC] rounded-2xl border border-[#DFD1BC] overflow-hidden bg-white">
                {order.items.map((item, i) => (
                  <div
                    key={i}
                    className="p-3.5 sm:p-4 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PlantImage
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-contain bg-white border border-[#E6DAC7] rounded-xl p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="font-semibold text-[#0D1B2A] block truncate">
                          {item.name}
                        </span>
                        <span className="text-[#6C6052] block text-[11px] mt-0.5">
                          Qty: {item.quantity} | SKU: {item.sku}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-[#0D1B2A]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                      {order.orderStatus === 'Delivered' && (
                        <button
                          type="button"
                          onClick={() =>
                            setReviewModalItem({
                              id: item.productId,
                              name: item.name,
                              image: item.image,
                              slug: item.slug,
                            })
                          }
                          className="px-3 py-1.5 rounded-full border border-[#9C6823] text-[#9C6823] hover:bg-[#0D1B2A] hover:border-[#0D1B2A] hover:text-[#FAF0E2] text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          Review
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {/* Price Breakdown */}
                <div className="p-4 sm:p-5 bg-[#FAF0E2] space-y-1.5 text-xs text-[#5C5145]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#0D1B2A]">
                      ₹{Number(order.subtotal || order.total).toLocaleString('en-IN')}
                    </span>
                  </div>
                  {(order.discount || 0) > 0 && (
                    <div className="flex justify-between text-[#9C6823] font-semibold">
                      <span>Discount</span>
                      <span>−₹{Number(order.discount).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {(order.shippingCharge || 0) === 0
                        ? 'Free'
                        : `₹${Number(order.shippingCharge).toLocaleString('en-IN')}`}
                    </span>
                  </div>
                  {(order.tax || 0) > 0 && (
                    <div className="flex justify-between">
                      <span>Taxes (GST)</span>
                      <span>₹{Number(order.tax).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#DFD1BC] text-sm font-bold text-[#0D1B2A]">
                    <span>Total Amount</span>
                    <span>₹{Number(order.total).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {reviewSuccessMsg && (
              <div className="p-3.5 rounded-xl bg-[#F2E5D2] border border-[#9C6823]/40 text-[#0D1B2A] text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#9C6823]" />
                <span>{reviewSuccessMsg}</span>
              </div>
            )}

            {/* 2-Step Cancel Order Banner */}
            {canCancel && (
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#DFD1BC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#0D1B2A]">Need to cancel this order?</p>
                  <p className="text-[#6C6052] mt-0.5">
                    Orders can be cancelled in two quick steps before dispatch.{' '}
                    <button
                      type="button"
                      onClick={() => navTo('/refund-policy')}
                      className="underline text-[#9C6823] font-semibold cursor-pointer"
                    >
                      View cancellation terms
                    </button>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="px-5 py-2.5 rounded-full border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Cancel Order
                </button>
              </div>
            )}
            {cancelOpen && <CancelOrderModal order={order} onClose={() => setCancelOpen(false)} />}

            {/* Transit Guarantee & DeCorea Concierge Box */}
            <div className="p-5 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-[#9C6823] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#0D1B2A] block text-sm">
                    100% Insured Atelier Transit Guarantee
                  </span>
                  <span className="text-[#5C5145] text-xs block mt-0.5 leading-relaxed">
                    Every DeCorea piece is securely cushioned and insured in transit. Free replacement
                    if damaged on arrival.{' '}
                    <button
                      type="button"
                      onClick={() => navTo('/terms-and-conditions')}
                      className="underline text-[#9C6823] font-semibold cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>
                  </span>
                </div>
              </div>

              <a
                href={`https://wa.me/${waHref}?text=${encodeURIComponent(
                  `Hi DeCorea Concierge, I have a query about my order #${order.orderNumber}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 shrink-0 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Concierge
              </a>
            </div>
          </div>
        )}

        {/* Review Modal */}
        {reviewModalItem && (
          <div className="fixed inset-0 z-50 bg-[#0D1B2A]/65 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#FDF7EE] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#DFD1BC] shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-[#DFD1BC]">
                <h3 className="font-serif font-bold text-lg text-[#0D1B2A] flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#9C6823] fill-[#9C6823]" />
                  Review Your Order Item
                </h3>
                <button
                  type="button"
                  onClick={() => setReviewModalItem(null)}
                  className="text-[#6C6052] hover:text-[#0D1B2A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reviewModalItem) return;
                  setSubmittingReview(true);
                  try {
                    await submitReview({
                      productId: reviewModalItem.slug || reviewModalItem.id,
                      productName: reviewModalItem.name,
                      userId: order?.userId || 'verified_buyer',
                      userName: order?.customerName || 'Verified Collector',
                      userEmail: order?.customerEmail || 'support.decorea@gmail.com',
                      rating: reviewRating,
                      title: `Verified Delivery Review: ${reviewModalItem.name}`,
                      comment:
                        reviewComment.trim() || 'Arrived securely packed and looks stunning in my home!',
                      verifiedPurchase: true,
                      approved: true,
                    });
                    setReviewSuccessMsg(
                      `Thank you! Your verified review for "${reviewModalItem.name}" has been published.`
                    );
                    setReviewModalItem(null);
                    setReviewComment('');
                    setReviewRating(5);
                    setTimeout(() => setReviewSuccessMsg(null), 4500);
                  } catch {
                    setReviewModalItem(null);
                  } finally {
                    setSubmittingReview(false);
                  }
                }}
                className="mt-4 space-y-4 text-xs"
              >
                <div className="flex items-center gap-3 bg-[#FAF0E2] p-3 rounded-xl border border-[#DFD1BC]">
                  <PlantImage
                    src={reviewModalItem.image}
                    alt={reviewModalItem.name}
                    className="w-12 h-12 object-contain bg-white rounded-lg p-1 border border-[#E6DAC7]"
                  />
                  <span className="font-bold text-[#0D1B2A] text-sm">{reviewModalItem.name}</span>
                </div>

                <div>
                  <label className="block font-bold text-[#0D1B2A] uppercase tracking-wider mb-1">
                    Rating (1 to 5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="text-xl focus:outline-none cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewRating
                              ? 'text-[#9C6823] fill-[#9C6823]'
                              : 'text-[#D4C5AE]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#0D1B2A] uppercase tracking-wider mb-1">
                    Your Review
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share how this piece looks and arrived in your home..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-[#DFD1BC] rounded-xl text-xs focus:border-[#9C6823] outline-none"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewModalItem(null)}
                    className="px-4 py-2 border border-[#DFD1BC] bg-white text-[#0D1B2A] rounded-full font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] font-bold uppercase tracking-wider rounded-full transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview ? 'Publishing...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
