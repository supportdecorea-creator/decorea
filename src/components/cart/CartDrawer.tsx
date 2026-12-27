import { useBackClose } from '../../hooks/useBackClose';
import React, { useState } from 'react';
import { X, ShoppingBag, Trash2, ArrowRight, Truck, Tag, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { PlantImage } from '../../utils/imageFallback';

interface CartDrawerProps {
  navigate: (path: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ navigate }) => {
  const {
    items,
    itemCount,
    subtotal,
    discount,
    shippingCharge,
    total,
    appliedCoupon,
    couponMessage,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    removeFromCart,
    updateQuantity,
    applyCouponCode,
    removeCoupon,
  } = useCart();

  const { formatPrice } = useCurrency();
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useBackClose(isCartDrawerOpen, () => setIsCartDrawerOpen(false));

  if (!isCartDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    await applyCouponCode(couponInput);
    setCouponLoading(false);
    setCouponInput('');
  };

  const close = () => setIsCartDrawerOpen(false);
  const go = (path: string) => {
    close();
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-[#141D28]/45 backdrop-blur-[2px]" onClick={close} />

      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-[#FBF9F5] shadow-2xl animate-[b4pSlideIn_.3s_cubic-bezier(.22,1,.36,1)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E0D6] bg-white">
          <div>
            <h2 className="font-serif text-2xl text-[#1E2B3A]">Your Bag</h2>
            <p className="text-[11px] tracking-[0.1em] uppercase text-[#726A60]">
              {itemCount} {itemCount === 1 ? 'Piece' : 'Pieces'}
            </p>
          </div>
          <button
            onClick={close}
            className="p-2 text-[#5C554B] hover:text-[#1E2B3A] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Complimentary Shipping Note */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F3EFE8] border-b border-[#E6E0D6] flex items-center gap-2 text-[11px] tracking-[0.06em] text-[#3B352E]">
            <Truck className="w-4 h-4 text-[#B08956] shrink-0" />
            <span>Complimentary insured white-glove delivery across India.</span>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="w-9 h-9 text-[#B08956] stroke-[1.2]" />
              <h3 className="mt-5 font-serif text-2xl text-[#1E2B3A]">Your bag is empty</h3>
              <p className="mt-2 max-w-xs text-xs text-[#726A60] leading-relaxed">
                Explore curated wall art, sculptural lighting, ceramic vessels, and fine dining pieces.
              </p>
              <button onClick={() => go('/collections')} className="pill-btn-dark mt-7 cursor-pointer">
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6E0D6]">
              {items.map((item) => {
                const unit = item.unitPrice ?? item.product.price;
                const opts = [item.selectedSize, item.selectedPotColor].filter(Boolean).join(' · ');
                return (
                  <li
                    key={`${item.product.id}_${item.selectedSize || ''}_${item.selectedPotColor || ''}`}
                    className="flex gap-4 py-4"
                  >
                    <button
                      onClick={() => go(`/product/${item.product.slug}`)}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#F5F2EC] cursor-pointer"
                    >
                      <PlantImage src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-cover" />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          onClick={() => go(`/product/${item.product.slug}`)}
                          className="text-left font-serif text-[17px] leading-snug text-[#1B1917] hover:text-[#B08956] cursor-pointer"
                        >
                          {item.product.name}
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedWeight)}
                          className="text-[#8E867B] hover:text-rose-700 p-1 cursor-pointer"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {opts && <p className="text-[11px] text-[#726A60] mt-0.5">{opts}</p>}
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="inline-flex items-center border border-[#D8D1C5] h-8 bg-white">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedSize, item.selectedWeight)}
                            className="px-2.5 text-[#1B1917] cursor-pointer"
                            aria-label="Decrease"
                          >
                            −
                          </button>
                          <span className="px-2 text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedSize, item.selectedWeight)}
                            className="px-2.5 text-[#1B1917] cursor-pointer"
                            aria-label="Increase"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm text-[#1E2B3A] font-medium">
                          {formatPrice(unit * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="border-t border-[#E6E0D6] bg-white px-6 py-5 space-y-4">
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-[#F3EFE8] px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 text-[#1E2B3A] font-medium">
                  <Tag className="w-3.5 h-3.5 text-[#B08956]" /> {appliedCoupon.code} · −{formatPrice(discount)}
                </span>
                <button onClick={removeCoupon} className="text-[11px] uppercase tracking-[0.1em] text-rose-700 hover:underline">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Privilege code (e.g. WELCOME10)"
                  className="flex-1 h-10 border border-[#D8D1C5] px-3 text-xs bg-[#FBF9F5] focus:outline-none focus:border-[#1E2B3A]"
                />
                <button
                  type="submit"
                  disabled={couponLoading || !couponInput.trim()}
                  className="px-4 h-10 border border-[#1E2B3A] text-[10px] tracking-[0.16em] uppercase text-[#1E2B3A] hover:bg-[#1E2B3A] hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}
            {couponMessage && <p className="text-[11px] text-rose-700">{couponMessage}</p>}

            <dl className="space-y-1.5 text-xs text-[#5C554B]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="text-[#1B1917]">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4F6378]">
                  <dt>Privilege Discount</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>White-Glove Shipping</dt>
                <dd>{shippingCharge === 0 ? 'Complimentary' : formatPrice(shippingCharge)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#ECE6DC] pt-3 text-sm font-medium text-[#1E2B3A]">
                <dt>Estimated Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              onClick={() => go('/checkout')}
              className="w-full h-12 bg-[#1E2B3A] hover:bg-[#141D28] text-white text-[11px] tracking-[0.2em] uppercase font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[10px] tracking-[0.06em] text-[#726A60]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B08956]" />
              <span>Inclusive of taxes · Insured pan-India delivery</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
