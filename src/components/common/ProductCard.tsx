import React from 'react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCurrency } from '../../context/CurrencyContext';
import { PlantImage } from '../../utils/imageFallback';

interface ProductCardProps {
  product: Product;
  navigate: (path: string) => void;
  onQuickView?: (product: Product) => void;
}

/**
 * Clean modern rounded shopping card matching user's reference:
 * - Rounded photo frame (no image swap on hover, soft zoom + minimal shadow)
 * - Row 1: Brand/Category label + Wishlist heart
 * - Row 2: Crisp 2-line product title
 * - Row 3: Bold price + strikethrough MRP
 * - Row 4: Rounded discount / status pill
 * - Row 5: Rounded "Add to cart" + "Buy now" buttons
 */
export const ProductCard: React.FC<ProductCardProps> = ({ product, navigate }) => {
  const { addToCart, setIsCartDrawerOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const isLiked = isInWishlist(product.id);
  const isOutOfStock = product.stock <= 0;
  const open = () => navigate(`/product/${product.slug}`);
  const isStudioPhoto = Boolean(
    product.images[0]?.startsWith('/dining/') ||
    product.images[0]?.startsWith('/lighting/') ||
    product.images[0]?.startsWith('/decor/') ||
    product.images[0]?.startsWith('/mirrors/') ||
    product.images[0]?.startsWith('/textiles/')
  );

  const sizeLabel =
    product.variants && product.variants.length > 0
      ? product.variants[0].size
      : product.plantSize || '';

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const handleAddToBag = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, undefined, sizeLabel || undefined, undefined, product.price);
    setIsCartDrawerOpen(true);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, undefined, sizeLabel || undefined, undefined, product.price);
    setIsCartDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <article
      id={`product-card-${product.id}`}
      className="group flex flex-col rounded-2xl transition-all duration-300"
    >
      {/* Rounded Intact Photo Container (NO hover swap) */}
      <div
        onClick={open}
        className={`relative aspect-[1/1.05] w-full overflow-hidden rounded-2xl cursor-pointer shadow-[0_6px_18px_-14px_rgba(13,27,42,0.2)] transition-shadow duration-300 group-hover:shadow-[0_18px_36px_-18px_rgba(13,27,42,0.28)] ${
          isStudioPhoto ? 'bg-white border border-[#E6DAC7]' : 'bg-[#EDE0CC]'
        }`}
      >
        <PlantImage
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            isStudioPhoto ? 'object-contain p-2.5' : 'object-cover'
          }`}
        />

        {/* Subtle Fast Delivery pill bottom-right */}
        {!isOutOfStock && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-[#FDF7EE]/95 px-2.5 py-1 text-[10px] font-semibold text-[#0D1B2A] shadow-xs">
            <i className="fa-solid fa-bolt text-[#9C6823] text-[9px]" aria-hidden="true" />
            <span>Fast Delivery</span>
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute left-3 top-3 rounded-lg bg-[#0D1B2A]/88 px-2.5 py-1 text-[10px] font-semibold text-[#FAF0E2]">
            Sold Out
          </span>
        )}
      </div>

      {/* Clean Left-Aligned Shopping Card Body */}
      <div className="pt-3 flex flex-col flex-1 text-left px-0.5">
        {/* Category + Heart Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#0D1B2A] truncate">
            {product.subCategory || 'DeCorea'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isLiked ? 'Remove from saved' : 'Save item'}
            className="text-[#0D1B2A] hover:text-[#9C6823] transition-colors p-0.5 cursor-pointer shrink-0"
          >
            <i
              className={`${isLiked ? 'fa-solid fa-heart text-[#9C6823]' : 'fa-regular fa-heart'} text-[15px]`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Title */}
        <h3
          onClick={open}
          className="mt-1 cursor-pointer text-[14px] sm:text-[14.5px] font-normal leading-snug text-[#2B2621] group-hover:text-[#0D1B2A] line-clamp-2 min-h-[2.6em] transition-colors"
        >
          {product.name}
        </h3>

        {/* Price Row */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[15.5px] font-bold text-[#0D1B2A]">
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-[12.5px] text-[#8E8170] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Discount / Status Pill */}
        <div className="mt-1.5 min-h-[22px] flex items-center gap-1.5">
          {discountPct ? (
            <span className="inline-block rounded-full bg-[#E8DCC8] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0D1B2A]">
              {discountPct}% OFF
            </span>
          ) : product.bestseller ? (
            <span className="inline-block rounded-full bg-[#0D1B2A]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0D1B2A]">
              Bestseller
            </span>
          ) : product.newArrival ? (
            <span className="inline-block rounded-full bg-[#9C6823]/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#7A511B]">
              New Arrival
            </span>
          ) : null}
        </div>

        {/* Rounded Buttons Row */}
        <div className="mt-auto pt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToBag}
            className="h-10 rounded-xl border border-[#C9BDAA] bg-[#FDF7EE] hover:border-[#0D1B2A] hover:bg-[#F2E5D2] hover:shadow-[0_6px_14px_-8px_rgba(13,27,42,0.25)] disabled:opacity-45 text-[#0D1B2A] text-[12px] font-semibold transition-all duration-200 cursor-pointer"
          >
            Add to cart
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="h-10 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] hover:shadow-[0_8px_18px_-8px_rgba(13,27,42,0.35)] disabled:opacity-45 text-[#FAF0E2] text-[12px] font-semibold transition-all duration-200 cursor-pointer"
          >
            Buy now
          </button>
        </div>
      </div>
    </article>
  );
};
