import React, { useState } from 'react';
import { Order } from '../../types';
import { cancelOrder } from '../../services/orderService';
import { cancelOnShiprocket } from '../../services/shiprocketService';
import { useBackClose } from '../../hooks/useBackClose';

/** Customers can cancel orders until they are packed/shipped. */
export const canCancelOrder = (o?: Order | null) =>
  !!o && ['Pending', 'Confirmed', 'Processing'].includes(o.orderStatus);

const REASONS = [
  'Ordered by mistake',
  'Want to change items or quantity',
  'Want to change delivery address or phone number',
  'Delivery timeline does not fit my schedule',
  'Found another piece I prefer',
  'No longer needed',
  'Other',
];

type Step = 'reason' | 'confirm' | 'done';

export const CancelOrderModal: React.FC<{
  order: Order;
  onClose: () => void;
  onCancelled?: () => void;
}> = ({ order, onClose, onCancelled }) => {
  const [step, setStep] = useState<Step>('reason');
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useBackClose(true, onClose);

  const paidOnline = order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid';
  const needDetails = reason === 'Other';
  const canContinue = !!reason && (!needDetails || details.trim().length >= 5);
  const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const sr = await cancelOnShiprocket(order);
      if (!sr.ok && /shipped/i.test(sr.error || '')) {
        setError(
          'This order has already been dispatched, so it cannot be cancelled online. Please contact DeCorea concierge on WhatsApp (+91 87004 58551).'
        );
        setBusy(false);
        return;
      }
      const full = details.trim() ? `${reason} - ${details.trim()}` : reason;
      const res = await cancelOrder(order.id, full.slice(0, 400));
      if (!res.success) {
        setError(res.error || 'Could not cancel this order. Please try again.');
        setBusy(false);
        return;
      }
      setStep('done');
      onCancelled?.();
    } catch {
      setError('Something went wrong while cancelling. Please try again.');
    }
    setBusy(false);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cancel order"
    >
      <div className="absolute inset-0 bg-[#0D1B2A]/65 backdrop-blur-xs" onClick={busy ? undefined : onClose} />
      <div className="relative bg-[#FDF7EE] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#DFD1BC] shadow-2xl max-h-[92vh] overflow-y-auto font-sans text-[#0D1B2A]">
        {/* Header */}
        <div className="sticky top-0 bg-[#FDF7EE] flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#DFD1BC] rounded-t-3xl z-10">
          <div>
            <h3 className="font-serif font-bold text-lg leading-tight text-[#0D1B2A]">
              {step === 'done' ? 'Order Cancelled' : 'Cancel Order'}
            </h3>
            <p className="text-xs text-[#6C6052] font-mono mt-0.5">#{order.orderNumber}</p>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full hover:bg-[#F2E5D2] flex items-center justify-center text-[#5C5145] cursor-pointer"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="px-5 sm:px-7 py-5 space-y-5 text-sm">
          {/* Two-step progress indicator */}
          {step !== 'done' && (
            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                    step === 'reason'
                      ? 'bg-[#0D1B2A] text-[#FAF0E2]'
                      : 'bg-[#9C6823] text-white'
                  }`}
                >
                  {step === 'confirm' ? '✓' : '1'}
                </span>
                <span className={step === 'reason' ? 'text-[#0D1B2A]' : 'text-[#9C6823]'}>
                  Step 1: Reason
                </span>
              </div>
              <span className={`h-0.5 flex-1 ${step === 'confirm' ? 'bg-[#9C6823]' : 'bg-[#DFD1BC]'}`} />
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                    step === 'confirm'
                      ? 'bg-[#0D1B2A] text-[#FAF0E2]'
                      : 'bg-[#E6DAC7] text-[#6C6052]'
                  }`}
                >
                  2
                </span>
                <span className={step === 'confirm' ? 'text-[#0D1B2A]' : 'text-[#8C7E6C]'}>
                  Step 2: Confirm
                </span>
              </div>
            </div>
          )}

          {/* Items summary */}
          {step !== 'done' && (
            <div className="rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] p-3.5 space-y-2.5">
              {order.items.slice(0, 3).map((it, i) => (
                <div key={i} className="flex items-center gap-3">
                  <img
                    src={it.image}
                    alt={it.name}
                    className="w-11 h-11 rounded-xl object-contain bg-white p-1 border border-[#E6DAC7]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold truncate text-[#0D1B2A]">{it.name}</p>
                    <p className="text-xs text-[#6C6052]">Qty {it.quantity}</p>
                  </div>
                  <p className="text-[13px] font-semibold text-[#0D1B2A]">
                    {money(it.price * it.quantity)}
                  </p>
                </div>
              ))}
              {order.items.length > 3 && (
                <p className="text-xs text-[#6C6052]">+ {order.items.length - 3} more item(s)</p>
              )}
              <div className="flex justify-between pt-2.5 border-t border-[#DFD1BC] text-[13px]">
                <span className="text-[#5C5145]">
                  Order total ({paidOnline ? 'paid online' : 'Cash on Delivery'})
                </span>
                <span className="font-bold text-[#0D1B2A]">{money(order.total)}</span>
              </div>
            </div>
          )}

          {/* STEP 1: Select Reason */}
          {step === 'reason' && (
            <>
              <fieldset className="space-y-2">
                <legend className="font-semibold mb-2 text-[#0D1B2A]">Why are you cancelling? *</legend>
                {REASONS.map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer transition-colors ${
                      reason === r
                        ? 'border-[#0D1B2A] bg-[#F2E5D2]'
                        : 'border-[#DFD1BC] bg-white hover:border-[#9C6823]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancel-reason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="accent-[#0D1B2A] w-4 h-4"
                    />
                    <span className="text-[13px] text-[#0D1B2A]">{r}</span>
                  </label>
                ))}
              </fieldset>
              <label className="block">
                <span className="font-semibold block mb-1.5 text-[#0D1B2A]">
                  {needDetails ? 'Please tell us more *' : 'Additional note (optional)'}
                </span>
                <textarea
                  rows={3}
                  value={details}
                  maxLength={300}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share any short note for our concierge team"
                  className="w-full px-3.5 py-3 rounded-xl border border-[#DFD1BC] bg-white text-[13px] outline-none focus:border-[#9C6823]"
                />
              </label>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-full border border-[#DFD1BC] bg-white font-semibold text-[#0D1B2A] hover:bg-[#F2E5D2] cursor-pointer"
                >
                  Keep My Order
                </button>
                <button
                  type="button"
                  disabled={!canContinue}
                  onClick={() => setStep('confirm')}
                  className="px-6 py-3 rounded-full bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  Continue to Confirm &rarr;
                </button>
              </div>
            </>
          )}

          {/* STEP 2: Confirm Cancellation + Policy */}
          {step === 'confirm' && (
            <>
              <div className="rounded-2xl bg-white border border-[#DFD1BC] p-4 space-y-3 text-[13px]">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold text-[#8C7E6C]">
                    Selected Reason
                  </p>
                  <p className="font-semibold text-[#0D1B2A] mt-0.5">{reason}</p>
                  {details.trim() && <p className="text-[#5C5145] mt-0.5">{details.trim()}</p>}
                </div>
                <div className="pt-3 border-t border-[#E6DAC7]">
                  <p className="text-[11px] uppercase tracking-wider font-bold text-[#8C7E6C]">
                    Refund Information
                  </p>
                  {paidOnline ? (
                    <p className="text-[#3F372E] mt-0.5 leading-relaxed">
                      <span className="font-semibold">{money(order.total)}</span> will be processed
                      back to your original payment method within 5–7 business days per bank timelines.
                    </p>
                  ) : (
                    <p className="text-[#3F372E] mt-0.5">
                      This is a Cash on Delivery order — nothing has been charged.
                    </p>
                  )}
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4A4035] bg-[#FAF0E2] border border-[#DFD1BC] rounded-xl p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="accent-[#0D1B2A] mt-0.5 w-4 h-4 shrink-0"
                />
                <span>
                  I understand cancellation is permanent and have reviewed DeCorea&apos;s{' '}
                  <a
                    href="/refund-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-[#9C6823]"
                  >
                    Cancellation &amp; Refund Policy
                  </a>{' '}
                  and{' '}
                  <a
                    href="/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-[#9C6823]"
                  >
                    Terms &amp; Conditions
                  </a>
                  .
                </span>
              </label>

              {error && (
                <p className="text-[13px] font-semibold text-neutral-900 bg-neutral-100 border border-neutral-300 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setStep('reason')}
                  className="px-5 py-3 rounded-full border border-[#DFD1BC] bg-white font-semibold text-[#0D1B2A] disabled:opacity-50 cursor-pointer"
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  disabled={busy || !agreedTerms}
                  onClick={submit}
                  className="px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-700 text-white font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {busy ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </>
          )}

          {/* DONE (Monochrome confirmation) */}
          {step === 'done' && (
            <div className="grayscale text-center py-4 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-neutral-900 flex items-center justify-center text-white text-xl">
                <i className="fa-solid fa-check" aria-hidden="true" />
              </div>
              <p className="font-serif font-bold text-xl text-neutral-900">
                Your order has been cancelled
              </p>
              <p className="text-[13px] text-neutral-600 max-w-sm mx-auto leading-relaxed">
                {paidOnline
                  ? `Our team will initiate a refund of ${money(order.total)} to your original payment method.`
                  : 'Nothing was charged for this Cash on Delivery order.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-7 py-3 rounded-full bg-neutral-900 text-white font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
