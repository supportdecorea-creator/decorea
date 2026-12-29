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
 * Clean luxury white rounded card matching reference layout:
 * - Crisp white rounded-2xl card container with subtle hairline border & lift shadow
 * - Pure white studio image area (no hover swap) with "Ready to Ship" pill bottom-right
 * - Subcategory label + Wishlist heart row
 * - Bold dark title, inline price + strikethrough MRP + soft "% OFF" pill
 * - Sleek full-width midnight-navy "Add to cart" pill button
 */
const ProductCardInner: React.FC<ProductCardProps> = ({ product, navigate }) => {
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
    product.images[0]?.startsWith('/textiles/') ||
    product.images[0]?.startsWith('/wallart/')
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

  return (
    <article
      id={`product-card-${product.id}`}
      className="group flex flex-col h-full rounded-2xl bg-white border border-[#E6DAC7] overflow-hidden shadow-[0_6px_20px_-14px_rgba(13,27,42,0.16)] hover:shadow-[0_20px_40px_-18px_rgba(13,27,42,0.28)] hover:-translate-y-1 transition-all duration-500 ease-out"
    >
      {/* Rounded Photo Frame (no hover image swap) */}
      <div
        onClick={open}
        className={`relative aspect-[4/3.6] w-full overflow-hidden cursor-pointer border-b border-[#EFE6D8] ${
          isStudioPhoto ? 'bg-white' : 'bg-[#F3ECE0]'
        }`}
      >
        <PlantImage
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
            isStudioPhoto ? 'object-contain p-3' : 'object-cover'
          }`}
        />

        {/* Ready to Ship pill bottom-right */}
        {!isOutOfStock ? (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-xs border border-[#E6DAC7] px-2.5 py-1 text-[10px] font-semibold text-[#0D1B2A] shadow-xs">
            <i className="fa-solid fa-bolt text-[#9C6823] text-[9px]" aria-hidden="true" />
            <span>Ready to Ship</span>
          </span>
        ) : (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center rounded-full bg-[#0D1B2A] px-2.5 py-1 text-[10px] font-semibold text-[#FAF0E2]">
            Sold Out
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 text-left">
        {/* Subcategory + Heart */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#6C6052] truncate">
            {product.subCategory || 'DeCorea'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isLiked ? 'Remove from saved' : 'Save item'}
            className="text-[#0D1B2A] hover:text-[#9C6823] transition-transform active:scale-90 p-0.5 cursor-pointer shrink-0"
          >
            <i
              className={`${isLiked ? 'fa-solid fa-heart text-[#9C6823]' : 'fa-regular fa-heart'} text-[14.5px]`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Crisp 2-line Title */}
        <h3
          onClick={open}
          className="mt-1 cursor-pointer text-[13.5px] sm:text-[14px] font-semibold leading-snug text-[#0D1B2A] group-hover:text-[#9C6823] line-clamp-2 min-h-[2.6em] transition-colors"
        >
          {product.name}
        </h3>

        {/* Inline Price + Strikethrough MRP + Discount Pill */}
        <div className="mt-2 flex items-center flex-wrap gap-1.5">
          <span className="text-[15px] font-bold text-[#0D1B2A]">
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-[12px] text-[#8E8170] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
          {discountPct && (
            <span className="inline-block rounded-full bg-[#F5E6D3] px-2 py-0.5 text-[10px] font-bold text-[#7A4F16]">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Full-Width Rounded Navy Add to Cart Pill */}
        <div className="mt-auto pt-3.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToBag}
            className="w-full h-10 rounded-full bg-[#0D1B2A] hover:bg-[#1E3349] hover:shadow-[0_10px_20px_-10px_rgba(13,27,42,0.5)] active:scale-[0.98] disabled:opacity-45 text-white text-[12.5px] font-semibold tracking-[0.01em] transition-all duration-350 cursor-pointer"
          >
            {isOutOfStock ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductCard = React.memo(ProductCardInner);
