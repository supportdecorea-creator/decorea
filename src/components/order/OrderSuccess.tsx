import React, { useEffect, useState } from 'react';
import { realShipping, COURIER_PENDING_TEXT } from '../../utils/shipping';
import {
  CheckCircle2,
  Truck,
  MapPin,
  Calendar,
  Download,
  Copy,
  Check,
} from '../common/Icons';
import { Order, OrderStatus } from '../../types';
import { subscribeToOrder } from '../../services/orderService';
import { CancelOrderModal, canCancelOrder } from './CancelOrderModal';
import { CancelledOrderCard, isOrderCancelled } from './CancelledOrderCard';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { PlantImage } from '../../utils/imageFallback';
import { printInvoice } from '../../utils/invoice';
import { getPaidViaLabel } from '../../utils/paymentLabel';

interface OrderSuccessProps {
  orderNumber: string;
  navigate: (path: string) => void;
}

const STEPS: { label: OrderStatus; desc: string }[] = [
  { label: 'Pending', desc: 'Order received and awaiting confirmation.' },
  { label: 'Confirmed', desc: 'Order verified by our studio team.' },
  { label: 'Processing', desc: 'Preparing and quality-checking your pieces.' },
  { label: 'Packed', desc: 'Carefully wrapped in protective packaging.' },
  { label: 'Shipped', desc: 'Handed over to our courier partner.' },
  { label: 'Out for Delivery', desc: 'With the local delivery executive.' },
  { label: 'Delivered', desc: 'Delivered safely to your doorstep.' },
];

export const OrderSuccess: React.FC<OrderSuccessProps> = ({ orderNumber, navigate }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [copiedAWB, setCopiedAWB] = useState(false);
  const { settings } = useStoreSettings();

  useEffect(() => {
    const unsubscribe = subscribeToOrder(orderNumber, (liveOrder) => {
      setOrder(liveOrder);
    });
    return () => unsubscribe();
  }, [orderNumber]);

  const handlePrintInvoice = () => {
    if (order) printInvoice(order, settings);
  };

  const handleCopyAWB = (awb: string) => {
    navigator.clipboard.writeText(awb);
    setCopiedAWB(true);
    setTimeout(() => setCopiedAWB(false), 2000);
  };

  const deliveryEstDate = new Date(Date.now() + 4 * 86400000).toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const getStepIndex = (status: OrderStatus) => {
    const idx = STEPS.findIndex((s) => s.label === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = order ? getStepIndex(order.orderStatus) : 0;

  // Cancelled orders show the dedicated monochrome cancelled card only
  if (order && isOrderCancelled(order)) {
    return (
      <div className="bg-[#FAF0E2] min-h-screen py-10 sm:py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <CancelledOrderCard order={order} navigate={navigate} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF0E2] min-h-screen py-10 sm:py-14 text-[#0D1B2A]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] shadow-[0_20px_50px_-28px_rgba(13,27,42,0.22)] p-6 sm:p-10">
          {/* Header Confirmation */}
          <div className="text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#0D1B2A] text-[#E5CAA0] flex items-center justify-center mx-auto mb-5 shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[10px] font-bold text-[#0D1B2A] uppercase tracking-[0.2em] bg-[#F2E5D2] border border-[#DFD1BC] px-3 py-1 rounded-full">
                Order Confirmed
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#7A4F16] bg-white px-2.5 py-1 rounded-full border border-[#DFD1BC]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                Live Tracking
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0D1B2A] mt-4">
              Thank you for shopping with DeCorea
            </h1>

            <p className="text-xs sm:text-sm text-[#5C5145] mt-2 leading-relaxed">
              We have received your order <strong className="text-[#0D1B2A] font-mono">{orderNumber}</strong>. Our studio team is carefully preparing your pieces for safe, insured dispatch.
            </p>
          </div>

          {/* Summary Bar */}
          <div className="mt-8 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#8C7E6C] tracking-[0.16em] block">
                Live Delivery Status
              </span>
              <div className="flex items-center gap-2.5 mt-1">
                <span className="font-serif font-bold text-xl text-[#0D1B2A]">
                  {order ? order.orderStatus : 'Confirmed'}
                </span>
                <span className="text-[11px] bg-[#0D1B2A] text-[#FAF0E2] px-2.5 py-0.5 rounded-full font-mono">
                  {order ? order.orderNumber : orderNumber}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase font-bold text-[#8C7E6C] tracking-[0.16em] block">
                Estimated Delivery
              </span>
              <span className="font-semibold text-xs sm:text-sm text-[#9C6823] inline-flex items-center sm:justify-end gap-1.5 mt-1">
                <Calendar className="w-3.5 h-3.5" />
                {order?.estimatedDeliveryDate || deliveryEstDate}
              </span>
            </div>
          </div>

          {/* Main 2-Column Split: LEFT = Vertical Line & Dots Tracker | RIGHT = Product Details */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Vertical Timeline */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E6DAC7] p-5 sm:p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0D1B2A] mb-5">
                Delivery Progress
              </h2>

              <div className="relative">
                {STEPS.map((step, idx) => {
                  const isCompleted = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  const isLast = idx === STEPS.length - 1;
                  const histEntry = order?.statusHistory?.find((h) => h.status === step.label);

                  return (
                    <div key={step.label} className="relative flex items-start gap-4 pb-6 last:pb-0">
                      {/* Vertical connecting line */}
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[11px] top-6 bottom-0 w-[2px] ${
                            idx < currentStepIdx ? 'bg-[#0D1B2A]' : 'bg-[#E6DAC7]'
                          }`}
                        />
                      )}

                      {/* Step dot */}
                      <span
                        className={`relative z-10 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                          isCurrent
                            ? 'bg-[#0D1B2A] border-[#9C6823] ring-4 ring-[#F2E5D2]'
                            : isCompleted
                            ? 'bg-[#0D1B2A] border-[#0D1B2A] text-[#FAF0E2]'
                            : 'bg-white border-[#D6C7B2]'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3 h-3 text-[#FAF0E2]" />
                        ) : isCurrent ? (
                          <span className="w-2 h-2 rounded-full bg-[#E5CAA0]" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D6C7B2]" />
                        )}
                      </span>

                      {/* Step text */}
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold leading-tight ${
                              idx <= currentStepIdx ? 'text-[#0D1B2A]' : 'text-[#8C7E6C]'
                            }`}
                          >
                            {step.label}
                          </span>
                          {isCurrent && (
                            <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F2E5D2] text-[#9C6823] font-bold">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6C6052] mt-0.5 leading-snug">{step.desc}</p>
                        {histEntry?.timestamp && (
                          <p className="text-[10.5px] text-[#9C6823] font-medium mt-1">
                            {new Date(histEntry.timestamp).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Product Details, Totals, Courier & Address */}
            <div className="lg:col-span-7 space-y-4">
              {order && order.items && (
                <div className="rounded-2xl bg-white border border-[#E6DAC7] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#EFE6D8]">
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0D1B2A]">
                      Items in This Order ({order.items.reduce((s, i) => s + i.quantity, 0)})
                    </h2>
                  </div>
                  <div className="divide-y divide-[#F0E6D7]">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="p-3.5 sm:p-4 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-14 rounded-xl bg-white border border-[#E6DAC7] overflow-hidden p-1 shrink-0">
                            <PlantImage
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold text-[#0D1B2A] block truncate">
                              {item.name}
                            </span>
                            <span className="text-[11px] text-[#6C6052] block mt-0.5">
                              Qty: {item.quantity}{item.sku ? ` · SKU: ${item.sku}` : ''}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-[#0D1B2A] shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Price Summary */}
                  <div className="px-5 py-4 bg-[#FAF0E2] border-t border-[#E6DAC7] space-y-1.5 text-xs text-[#5C5145]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#0D1B2A]">
                        ₹{Number(order.subtotal || order.total).toLocaleString('en-IN')}
                      </span>
                    </div>
                    {(order.discount || 0) > 0 && (
                      <div className="flex justify-between text-[#9C6823] font-semibold">
                        <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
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
                        <span>Taxes ({settings.taxRatePercentage ?? 2}% GST)</span>
                        <span>₹{Number(order.tax).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-[#DFD1BC] text-sm font-bold text-[#0D1B2A]">
                      <span>Total</span>
                      <span>₹{Number(order.total).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              )}

              {order && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-white rounded-2xl p-4 border border-[#E6DAC7] space-y-1.5">
                    <span className="text-[#8C7E6C] text-[10px] uppercase font-bold tracking-[0.14em] flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#9C6823]" />
                      Courier &amp; AWB
                    </span>
                    {realShipping(order).courier || realShipping(order).awb ? (
                      <>
                        <p className="font-semibold text-[#0D1B2A]">{realShipping(order).courier || 'Courier'}</p>
                        {realShipping(order).awb && (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-[#0D1B2A] bg-[#FAF0E2] border border-[#DFD1BC] px-2 py-0.5 rounded-md">
                              {realShipping(order).awb}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyAWB(realShipping(order).awb)}
                              className="text-[#6C6052] hover:text-[#0D1B2A] p-0.5 cursor-pointer"
                              title="Copy AWB Tracking Number"
                            >
                              {copiedAWB ? <Check className="w-3.5 h-3.5 text-[#9C6823]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-[#5C5145] leading-relaxed">{COURIER_PENDING_TEXT}</p>
                    )}
                    <p className="text-[11px] text-[#6C6052] pt-1">
                      Location: <strong className="text-[#0D1B2A]">{realShipping(order).location || 'DeCorea Dispatch Atelier'}</strong>
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#E6DAC7] space-y-1">
                    <span className="text-[#8C7E6C] text-[10px] uppercase font-bold tracking-[0.14em] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#9C6823]" />
                      Shipping Address
                    </span>
                    <p className="font-semibold text-[#0D1B2A] pt-0.5">{order.shippingAddress.fullName}</p>
                    <p className="text-[#5C5145] text-[11px]">{order.shippingAddress.street}</p>
                    <p className="text-[#5C5145] text-[11px]">
                      {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
                    </p>
                    <p className="text-[#6C6052] text-[10.5px] pt-1 font-mono">
                      {getPaidViaLabel(order)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => navigate(`/track-order?id=${encodeURIComponent(orderNumber)}`)}
              className="w-full sm:w-auto px-6 h-11 rounded-full bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Truck className="w-4 h-4" />
              Full Tracking Page
            </button>

            <button
              type="button"
              onClick={handlePrintInvoice}
              className="w-full sm:w-auto px-6 h-11 rounded-full bg-white hover:bg-[#F2E5D2] text-[#0D1B2A] border border-[#DFD1BC] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Print / Save Invoice
            </button>

            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="w-full sm:w-auto px-6 h-11 rounded-full border border-[#DFD1BC] bg-transparent text-[#0D1B2A] hover:border-[#0D1B2A] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>

          {order && canCancelOrder(order) && (
            <p className="mt-5 text-center text-xs text-[#6C6052]">
              Ordered by mistake?{' '}
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="font-semibold text-[#B42318] underline underline-offset-2 cursor-pointer"
              >
                Cancel this order
              </button>
            </p>
          )}
          {order && cancelOpen && <CancelOrderModal order={order} onClose={() => setCancelOpen(false)} />}
        </div>
      </div>
    </div>
  );
};
