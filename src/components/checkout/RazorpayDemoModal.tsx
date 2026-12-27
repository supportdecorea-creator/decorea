import React, { useState } from 'react';
import { X, ShieldCheck, Smartphone, CreditCard, Building2, Wallet, Lock, CheckCircle2 } from 'lucide-react';

export interface RazorpayModalProps {
  open: boolean;
  amount: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  keyId?: string;
  onSuccess: (payment: { paymentId: string; orderId: string; method: string; amount: number }) => void;
  onDismiss: () => void;
}

type Method = 'upi' | 'card' | 'netbanking' | 'wallet';

export const RazorpayDemoModal: React.FC<RazorpayModalProps> = ({
  open,
  amount,
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  keyId,
  onSuccess,
  onDismiss,
}) => {
  const [method, setMethod] = useState<Method>('upi');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [cardNum, setCardNum] = useState('4242  4242  4242  4242');
  const [cardExp, setCardExp] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('424');
  const [bank, setBank] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setDone(true);
      const paymentId = `pay_DC${Date.now().toString(36).toUpperCase()}`;
      const orderId = `order_DC${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
      setTimeout(() => {
        setDone(false);
        onSuccess({ paymentId, orderId, method, amount });
      }, 900);
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-[#141D28]/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md shadow-2xl overflow-hidden animate-fadeIn">
        {/* Razorpay-style Brand Header */}
        <div className="bg-[#1E2B3A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white text-[#1E2B3A] font-serif font-semibold text-lg flex items-center justify-center">
              D
            </div>
            <div>
              <p className="text-sm font-medium leading-tight">DeCorea</p>
              <p className="text-[11px] text-[#D4BA92]">Order {orderNumber}</p>
            </div>
          </div>
          <div className="text-right flex items-center gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/60">Payable</p>
              <p className="text-base font-semibold">₹{amount.toLocaleString('en-IN')}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              disabled={processing}
              aria-label="Close payment window"
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Test mode banner */}
        <div className="bg-[#FBF3E4] border-b border-[#EED9B3] px-5 py-2 text-[11px] text-[#7A541C] flex items-center justify-between">
          <span><strong>Razorpay Checkout</strong> · {keyId || 'rzp_test_DeCorea'}</span>
          <span className="font-semibold uppercase tracking-wider text-[10px]">Test Mode</span>
        </div>

        {done ? (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-serif text-2xl text-[#1E2B3A]">Payment Verified</h3>
            <p className="text-xs text-[#6B655D]">Confirming your DeCorea order...</p>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Customer chip */}
            <div className="text-[11px] text-[#6B655D] flex items-center justify-between border-b border-[#EFEAE1] pb-3">
              <span className="truncate">{customerName || 'Guest'} · {customerPhone}</span>
              <span className="truncate ml-2">{customerEmail}</span>
            </div>

            {/* Method Selector */}
            <div className="grid grid-cols-4 gap-2 text-[11px]">
              {[
                { id: 'upi', label: 'UPI', icon: Smartphone },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'netbanking', label: 'Bank', icon: Building2 },
                { id: 'wallet', label: 'Wallet', icon: Wallet },
              ].map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id as Method)}
                    className={`py-2.5 px-1 border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1E2B3A] bg-[#F3EFE8] text-[#1E2B3A] font-medium'
                        : 'border-[#E6E0D6] text-[#6B655D] hover:border-[#B08956]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Method Inputs */}
            {method === 'upi' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-wider text-[#4A443D]">
                  {['GPay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                    <span key={app} className="px-2.5 py-1 bg-[#F5F2EC] border border-[#E6E0D6]">
                      {app}
                    </span>
                  ))}
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C554B] mb-1">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full h-11 px-3.5 border border-[#D8D1C5] text-sm focus:outline-none focus:border-[#1E2B3A]"
                  />
                </div>
              </div>
            )}

            {method === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C554B] mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNum}
                    onChange={(e) => setCardNum(e.target.value)}
                    className="w-full h-11 px-3.5 border border-[#D8D1C5] text-sm focus:outline-none focus:border-[#1E2B3A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C554B] mb-1">Expiry</label>
                    <input
                      type="text"
                      value={cardExp}
                      onChange={(e) => setCardExp(e.target.value)}
                      className="w-full h-11 px-3.5 border border-[#D8D1C5] text-sm focus:outline-none focus:border-[#1E2B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C554B] mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full h-11 px-3.5 border border-[#D8D1C5] text-sm focus:outline-none focus:border-[#1E2B3A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C554B] mb-1">Select Bank</label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full h-11 px-3.5 border border-[#D8D1C5] text-sm bg-white focus:outline-none focus:border-[#1E2B3A]"
                >
                  {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'].map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            )}

            {method === 'wallet' && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                {['Paytm Wallet', 'Amazon Pay', 'Mobikwik', 'Freecharge'].map((w) => (
                  <div key={w} className="border border-[#E6E0D6] p-3 text-center bg-[#FBF9F5]">
                    {w}
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handlePay}
              disabled={processing}
              className="w-full h-12 bg-[#1E2B3A] hover:bg-[#141D28] text-white text-xs font-medium tracking-[0.18em] uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {processing ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Verifying with Razorpay...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#D4BA92]" />
                  <span>Pay ₹{amount.toLocaleString('en-IN')} Now</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#8E867B]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B08956]" />
              <span>256-bit SSL encrypted · Secured by Razorpay</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
