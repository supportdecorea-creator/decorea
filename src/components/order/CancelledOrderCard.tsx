import React from 'react';
import { Order } from '../../types';

export const isOrderCancelled = (o?: Order | null) =>
  !!o && (o.orderStatus === 'Cancelled' || o.orderStatus === 'Refunded');

/**
 * Monochrome (black & white) cancelled order view shown consistently everywhere:
 * Order Tracking, Profile Orders, and Your Orders page.
 */
export const CancelledOrderCard: React.FC<{ order: Order; navigate: (path: string) => void }> = ({
  order,
  navigate,
}) => {
  const when =
    [...(order.statusHistory || [])].reverse().find((h) => h.status === 'Cancelled')?.timestamp ||
    order.updatedAt;
  const paidOnline =
    order.paymentMethod === 'razorpay' &&
    (order.paymentStatus === 'paid' || order.paymentStatus === 'refunded');
  const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  return (
    <div className="grayscale bg-white border border-neutral-300 rounded-3xl p-6 sm:p-10 text-center font-sans text-neutral-900 shadow-sm">
      <div className="w-14 h-14 mx-auto rounded-full bg-neutral-100 border border-neutral-400 flex items-center justify-center text-neutral-900 text-xl">
        <i className="fa-solid fa-xmark" aria-hidden="true" />
      </div>

      <span className="inline-block mt-4 px-3 py-1 rounded-full bg-neutral-900 text-white text-[10px] font-bold uppercase tracking-[0.2em]">
        {order.orderStatus === 'Refunded' ? 'Cancelled · Refunded' : 'Cancelled'}
      </span>

      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 mt-3">
        Order Cancelled
      </h2>
      <p className="text-sm text-neutral-600 mt-1.5">
        Order <strong className="text-neutral-900 font-mono">#{order.orderNumber}</strong>
        {when
          ? ` · cancelled on ${new Date(when).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}`
          : ''}
      </p>

      <div className="mt-6 text-left rounded-2xl bg-neutral-50 border border-neutral-200 p-4 sm:p-5 space-y-3 text-sm">
        {order.items.map((it, i) => (
          <div key={i} className="flex items-center gap-3 opacity-80">
            <img
              src={it.image}
              alt={it.name}
              className="w-12 h-12 rounded-xl object-contain bg-white border border-neutral-200 p-1 grayscale"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-neutral-900 truncate line-through decoration-neutral-400">
                {it.name}
              </p>
              <p className="text-xs text-neutral-500">
                Qty {it.quantity}
                {it.sku ? ` · SKU: ${it.sku}` : ''}
              </p>
            </div>
            <p className="text-[13px] font-semibold text-neutral-700">
              {money(it.price * it.quantity)}
            </p>
          </div>
        ))}

        <div className="flex justify-between pt-3 border-t border-neutral-200 text-[13px]">
          <span className="text-neutral-600">Order total</span>
          <span className="font-bold text-neutral-900">{money(order.total)}</span>
        </div>

        <div className="flex justify-between text-[13px]">
          <span className="text-neutral-600">Payment</span>
          <span className="font-medium text-neutral-900 uppercase">
            {order.paymentMethod === 'cod' ? 'Cash on Delivery' : `Online (${order.paymentStatus})`}
          </span>
        </div>

        {order.cancelReason && (
          <div className="pt-3 border-t border-neutral-200 text-[13px]">
            <span className="text-neutral-500 font-medium">Reason: </span>
            <span className="text-neutral-900">{order.cancelReason}</span>
          </div>
        )}
      </div>

      <p className="mt-5 text-[13px] text-neutral-600 max-w-md mx-auto leading-relaxed">
        {order.paymentStatus === 'refunded'
          ? `${money(order.total)} has been refunded to your original payment method.`
          : paidOnline
          ? `Our team will initiate a refund of ${money(order.total)} to your original payment method (typically 5–7 business days per bank timelines).`
          : 'No amount was charged for this Cash on Delivery order.'}{' '}
        This order will not be dispatched.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row justify-center gap-2.5 text-sm">
        <button
          type="button"
          onClick={() => navigate('/collections')}
          className="px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-700 text-white font-semibold transition-colors cursor-pointer"
        >
          Continue Shopping
        </button>
        <a
          href={`https://wa.me/918700458551?text=${encodeURIComponent(
            `Hi DeCorea Concierge, I need help with my cancelled order #${order.orderNumber}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-full border border-neutral-400 hover:bg-neutral-100 font-semibold text-neutral-900 transition-colors"
        >
          Contact Support
        </a>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-4 text-[11px] text-neutral-500">
        <button
          type="button"
          onClick={() => navigate('/refund-policy')}
          className="underline hover:text-neutral-900 cursor-pointer"
        >
          Cancellation &amp; Refund Policy
        </button>
        <button
          type="button"
          onClick={() => navigate('/terms-and-conditions')}
          className="underline hover:text-neutral-900 cursor-pointer"
        >
          Terms &amp; Conditions
        </button>
      </div>
    </div>
  );
};
