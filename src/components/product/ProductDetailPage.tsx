import React, { useState, useEffect } from 'react';
import { Heart, ChevronRight, Store, RotateCcw, Plus, Minus, Check, X } from 'lucide-react';
import { Product, ProductVariant, Review } from '../../types';
import { getProductBySlug, getProducts } from '../../services/productService';
import { getProductReviews } from '../../services/reviewService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCurrency } from '../../context/CurrencyContext';
import { PlantImage } from '../../utils/imageFallback';
import { ProductCard } from '../common/ProductCard';
import { estimateDelivery } from '../../utils/shipping';
import { setSeo, productLd, breadcrumbLd } from '../../utils/seo';

interface ProductDetailPageProps {
  slug: string;
  navigate: (path: string) => void;
  onQuickView: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  navigate,
  onQuickView,
}) => {
  const { addToCart, setIsCartDrawerOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [checkedPincode, setCheckedPincode] = useState<string | null>(null);
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>('details');
  const [activePhoto, setActivePhoto] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  useEffect(() => {
    setLoading(true);
    getProductBySlug(slug).then((p) => {
      setProduct(p);
      setActivePhoto(0);
      setLoading(false);
      if (p) {
        const firstVariant =
          p.variants && p.variants.length > 0
            ? p.variants[0]
            : { size: p.plantSize || 'Standard', price: p.price, compareAtPrice: p.compareAtPrice };
        setSelectedVariant(firstVariant);
        setSelectedColor(p.colorOptions?.[0] || '');
        setSeo({
          title: `${p.name} — DeCorea`,
          description: p.shortDescription || p.description,
          path: `/product/${p.slug}`,
          image: p.images?.[0],
          type: 'product',
          jsonLd: [
            productLd(p),
            breadcrumbLd([
              { name: 'Home', path: '/' },
              { name: p.category.replace('-', ' '), path: `/collections/${p.category}` },
              { name: p.name, path: `/product/${p.slug}` },
            ]),
          ],
        });
        getProducts().then((all) => {
          setRelatedProducts(
            all
              .filter((item) => item.id !== p.id && item.active !== false)
              .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
              .slice(0, 3)
          );
          try {
            const RV_KEY = 'decorea_recently_viewed';
            const prev: string[] = JSON.parse(localStorage.getItem(RV_KEY) || '[]');
            const next = [p.slug, ...prev.filter((s) => s !== p.slug)].slice(0, 8);
            localStorage.setItem(RV_KEY, JSON.stringify(next));
            const others = next
              .filter((s) => s !== p.slug)
              .map((s) => all.find((x) => x.slug === s))
              .filter((x): x is Product => Boolean(x))
              .slice(0, 3);
            setRecentlyViewed(others);
          } catch {
            /* ignore */
          }
        });
        getProductReviews(p.id, p.slug, p.name)
          .then(setReviews)
          .catch(() => setReviews([]));
      }
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <span className="w-7 h-7 rounded-full border border-[#1E2B3A]/20 border-t-[#1E2B3A] animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white px-6 text-center">
        <h2 className="font-serif text-3xl text-[#1E2B3A]">Piece Not Found</h2>
        <p className="text-sm text-[#726A60] mt-2">This object may have moved or sold out from our current edit.</p>
        <button type="button" onClick={() => navigate('/collections')} className="pill-btn-dark mt-6">
          Explore Collection
        </button>
      </div>
    );
  }

  const variants: ProductVariant[] =
    product.variants && product.variants.length > 0
      ? product.variants
      : [{ size: product.plantSize || 'Standard', price: product.price, compareAtPrice: product.compareAtPrice }];

  const activeVariant = selectedVariant || variants[0];
  const isLiked = isInWishlist(product.id);
  const deliveryEstimate = checkedPincode ? estimateDelivery(checkedPincode) : null;
  // Ensure every product has a rich 6-photo interactive e-commerce gallery
  const GALLERY_POOL: Record<string, string[]> = {
    'wall-art': [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1200&q=85',
    ],
    mirrors: [
      'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
    ],
    dining: [
      'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1595348020949-87cdfbb44174?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1617104551722-3b2d51366400?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=85',
    ],
    lighting: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
    ],
    default: [
      'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1654465094975-f0c8ed85589a?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1631701601945-414a32dbef47?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
    ],
  };
  const baseImgs = product.images?.length ? product.images : [];
  const isPdfProduct =
    ['dining', 'tea-coffee', 'glassware', 'lighting', 'home-decor', 'sculptures', 'lanterns', 'vases'].includes(product.category) ||
    baseImgs.some((u) => u.startsWith('/dining/') || u.startsWith('/lighting/') || u.startsWith('/decor/'));
  const poolKey =
    product.category === 'wall-art' ? 'wall-art'
    : product.category === 'mirrors' ? 'mirrors'
    : ['lanterns', 'genz-edit'].includes(product.category) ? 'lighting'
    : 'default';
  const galleryImages = isPdfProduct
    ? Array.from(new Set(baseImgs))
    : Array.from(new Set([...baseImgs, ...GALLERY_POOL[poolKey]])).slice(0, 6);
  const safeIdx = Math.min(activePhoto, galleryImages.length - 1);

  const handleAddToBag = () => {
    addToCart(
      product,
      quantity,
      selectedColor || undefined,
      activeVariant.size,
      undefined,
      activeVariant.price
    );
    setIsCartDrawerOpen(true);
  };

  const handleBuyNow = () => {
    addToCart(
      product,
      quantity,
      selectedColor || undefined,
      activeVariant.size,
      undefined,
      activeVariant.price
    );
    setIsCartDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="bg-[#FAF0E2] text-[#0D1B2A] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-24">
        {/* Clean Minimalist Breadcrumb */}
        <nav className="text-[11px] tracking-[0.06em] text-[#8E867B] mb-6 flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => navigate('/')} className="hover:text-[#1E2B3A] cursor-pointer">
            Home
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(`/collections/${product.category}`)}
            className="capitalize hover:text-[#1E2B3A] cursor-pointer"
          >
            {product.category.replace('-', ' ')}
          </button>
          {product.subCategory && (
            <>
              <span>&gt;</span>
              <span>{product.subCategory}</span>
            </>
          )}
          <span>&gt;</span>
          <span className="text-[#1B1917]">{product.name}</span>
        </nav>

        {/* Main 2-Column Editorial Product View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Interactive 6-Photo E-Commerce Gallery Slider + Full Editorial Dossier */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              {/* Main Large Rounded Photo (Click to Zoom) */}
              <div
                className={`relative aspect-[4/3.6] sm:aspect-[4/3.3] rounded-3xl overflow-hidden shadow-[0_12px_30px_-20px_rgba(13,27,42,0.25)] group ${
                  isPdfProduct ? 'bg-white border border-[#E6DAC7]' : 'bg-[#EDE0CC]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="block w-full h-full cursor-zoom-in focus:outline-none"
                >
                  <PlantImage
                    key={safeIdx}
                    src={galleryImages[safeIdx]}
                    alt={`${product.name} photo ${safeIdx + 1}`}
                    className={`w-full h-full animate-fadeIn transition-transform duration-500 group-hover:scale-[1.03] ${
                      isPdfProduct ? 'object-contain p-4' : 'object-cover'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Open full-screen zoom"
                  className="absolute top-3 right-3 h-9 px-3 rounded-full bg-[#FAF0E2]/90 hover:bg-[#0D1B2A] text-[#0D1B2A] hover:text-[#FAF0E2] text-[10px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <i className="fa-solid fa-magnifying-glass-plus text-[11px]" aria-hidden="true" />
                  <span className="hidden sm:inline">Zoom</span>
                </button>
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActivePhoto((i) => (i - 1 + galleryImages.length) % galleryImages.length)}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF0E2]/92 hover:bg-[#0D1B2A] text-[#0D1B2A] hover:text-[#FAF0E2] flex items-center justify-center shadow-md transition-all cursor-pointer"
                    >
                      <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhoto((i) => (i + 1) % galleryImages.length)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF0E2]/92 hover:bg-[#0D1B2A] text-[#0D1B2A] hover:text-[#FAF0E2] flex items-center justify-center shadow-md transition-all cursor-pointer"
                    >
                      <i className="fa-solid fa-chevron-right text-xs" aria-hidden="true" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-[#0D1B2A]/80 px-3 py-1 text-[11px] font-semibold text-[#FAF0E2]">
                      {safeIdx + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </div>

              {/* Thumbnail Strip (5-6 selectable photos) */}
              <div className="decorea-h-scroll flex gap-2.5 overflow-x-auto pb-1.5">
                {galleryImages.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActivePhoto(i)}
                    aria-label={`View photo ${i + 1}`}
                    className={`shrink-0 w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-xl overflow-hidden transition-all cursor-pointer ${
                      isPdfProduct ? 'bg-white border border-[#E6DAC7]' : 'bg-[#EDE0CC]'
                    } ${
                      i === safeIdx
                        ? 'ring-2 ring-[#9C6823] ring-offset-2 ring-offset-[#FAF0E2]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PlantImage src={img} alt="" className={`w-full h-full ${isPdfProduct ? 'object-contain p-1' : 'object-cover'}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Comprehensive Luxury Editorial Description & Specifications Dossier */}
            <div className="rounded-3xl bg-[#FDF7EE] border border-[#DFD1BC] p-6 sm:p-9 space-y-8 shadow-[0_12px_30px_-22px_rgba(13,27,42,0.16)]">
              {(() => {
                const cat = (product.category || '').toLowerCase();
                const isArt = ['wall-art', 'mirrors'].includes(cat);
                const isDining = ['dining', 'glassware', 'tea-coffee', 'table-linen'].includes(cat);
                const isLight = ['lighting', 'lanterns'].includes(cat);
                const isTextile = ['textiles', 'table-linen'].includes(cat);
                const isScent = ['candles', 'rituals'].includes(cat);
                const isGift = ['gifting', 'corporate-gifting'].includes(cat);

                const craftNote = isArt
                  ? `Finished with gallery-standard mounting hardware and archival surface protection, ${product.name} is conceived to command natural daylight while preserving tonal richness across decades. Each frame and reflective edge is hand-inspected in our New Delhi atelier for razor-clean joinery, balanced weight distribution, and effortless wall placement.`
                  : isDining
                  ? `Shaped for both unhurried weekday rituals and candlelit formal gatherings, ${product.name} pairs tactile artisanal character with durable tabletop engineering. Every rim, curve, and surface glaze is checked by hand for equilibrium, stack comfort, and luminous presence beside fine cutlery and crisp linen.`
                  : isLight
                  ? `Engineered to cast an enveloping, warm architectural glow, ${product.name} softens shadows and creates serene evening depth. Its balanced base, precision wiring, and hand-finished metallic patina transform consoles, bedside tables, and dining rooms into calm, intimate sanctuaries.`
                  : isTextile
                  ? `Woven from carefully graded natural fibers and pre-finished for relaxed drape and lasting softness, ${product.name} introduces quiet warmth and acoustic comfort to contemporary interiors. Fine mitered stitching and concealed closures reflect our commitment to heirloom home textiles.`
                  : isScent
                  ? `Formulated in small seasonal batches with pure botanical extracts and clean-burning natural waxes, ${product.name} unfolds in delicate layered notes—never overpowering, always restorative. Its reusable artisan vessel remains a timeless sculptural object long after the final burn.`
                  : isGift
                  ? `Presented in our signature linen-bound DeCorea keepsake packaging accented with antique brass foil detailing, ${product.name} is thoughtfully composed to arrive ready for presentation. Each box includes protective inner cradling and a blank cotton-rag note card for your personal message.`
                  : `Individually shaped and hand-finished by master craftspeople, ${product.name} brings quiet sculptural poise and tactile substance to coffee tables, sideboards, and entryway consoles. Subtle tonal variations across the surface are intentional hallmarks of small-batch atelier making rather than industrial molding.`;

                const highlights = isArt
                  ? [
                      `Crafted from ${product.material || 'museum-grade archival materials'} for lasting depth and tonal fidelity.`,
                      'Individually quality-inspected for joinery alignment, corner miters, and clean hanging balance.',
                      'Concealed rear mounting cleats included for crisp, flush architectural installation.',
                      'Designed to pair seamlessly with warm limestone, fluted oak, antique brass, and linen interiors.',
                      'Produced in small curated batches to preserve exclusivity across private residences.',
                    ]
                  : isDining
                  ? [
                      `Finished in ${product.material || 'high-fired artisanal porcelain and crystal'} for elevated tabletop ceremony.`,
                      'Balanced ergonomic proportions suited to layered place settings and centerpiece styling.',
                      'Hand-finished rim detailing inspected under gallery lighting for subtle lustre and smoothness.',
                      'Versatile silhouette transitions effortlessly from intimate morning teas to formal dinners.',
                      'Individually wrapped in custom shock-absorbing corrugated sleeves for zero-chip arrival.',
                    ]
                  : isLight
                  ? [
                      `Constructed with ${product.material || 'hand-finished brass and diffused glass/linen'} for warm 2700K ambience.`,
                      'Weighted base engineered for stability on marble, solid wood, and lacquered surfaces.',
                      'Diffuses glare-free light tailored for reading corners, bedrooms, dining rooms, and foyers.',
                      'Equipped with discreet braided cordage and tactile inline switch hardware.',
                      'Individually safety-checked and cushioned in multi-density foam prior to dispatch.',
                    ]
                  : [
                      `Made from ${product.material || 'natural stone, ceramic, brass, and fine textiles'} chosen to age with grace.`,
                      'Finished in DeCorea’s quiet signature palette to harmonize effortlessly across rooms.',
                      'Each edition bears subtle artisanal variations celebrating genuine hand-craft provenance.',
                      'Proportioned carefully to anchor vignettes solo or layered alongside stacked art monographs.',
                      'Packed inside bespoke transit-insured protective casing at our New Delhi atelier.',
                    ];

                const stylingTip = isArt
                  ? 'Hang the centre of the composition at approximately 57–60 inches from floor level, or 8–10 inches above a console or sofa back. Pair with directional warm sconce lighting or brushed brass tabletop accents to bring out the texture.'
                  : isDining
                  ? 'Layer over a washed flax linen runner in ivory or warm parchment. Complement with taper candles in aged brass holders, low architectural florals, and muted crystal glassware for an effortless magazine-worthy tablescape.'
                  : isLight
                  ? 'Style on a travertine or dark walnut side table paired with a single ceramic vessel and hardcover monograph. Dim ambient overhead lights after dusk to let its soft warm glow define the architecture of the room.'
                  : isTextile
                  ? 'Combine contrasting weaves—such as crisp stonewashed flax against textured bouclé or hand-knotted wool—keeping within a restrained tonal spectrum of ivory, warm sand, obsidian navy, and aged brass.'
                  : 'Allow generous breathing room around the silhouette so light can trace its contours. Group in odd numbers (single statement piece or trio of varying heights) beside a neutral wall or natural stone surface.';

                return (
                  <>
                    {/* Narrative Description */}
                    <div className="space-y-4">
                      <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#9C6823]">
                        About This Piece
                      </p>
                      <h2 className="font-display text-2xl sm:text-[26px] text-[#0D1B2A] leading-snug">
                        Design &amp; Craftsmanship
                      </h2>
                      <p className="text-[14.5px] leading-[1.8] text-[#2F2A24]">
                        {product.description || product.shortDescription}
                      </p>
                      <p className="text-[14px] leading-[1.8] text-[#4E463C]">
                        {craftNote}
                      </p>
                      {product.shortDescription && product.description !== product.shortDescription && (
                        <blockquote className="border-l-2 border-[#9C6823] pl-4 py-1 text-[14px] leading-relaxed text-[#5C5246] italic font-serif">
                          &ldquo;{product.shortDescription}&rdquo;
                        </blockquote>
                      )}
                    </div>

                    {/* Signature Highlights */}
                    <div className="pt-6 border-t border-[#E6DDD0]">
                      <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0D1B2A] mb-4 flex items-center gap-2">
                        <i className="fa-solid fa-wand-magic-sparkles text-[#9C6823] text-xs" aria-hidden="true" />
                        <span>Signature Highlights</span>
                      </h3>
                      <ul className="space-y-2.5 text-[13.5px] text-[#3A352E] leading-relaxed">
                        {highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <i className="fa-solid fa-diamond text-[5px] text-[#9C6823] mt-2 shrink-0" aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Full Specifications Table */}
                    <div className="pt-6 border-t border-[#E6DDD0]">
                      <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0D1B2A] mb-4 flex items-center gap-2">
                        <i className="fa-solid fa-list-check text-[#9C6823] text-xs" aria-hidden="true" />
                        <span>Specifications</span>
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-5 gap-x-4 text-xs">
                        {product.specs && product.specs.length > 0 ? (
                          product.specs.map((sp, i) => (
                            <div key={`${sp.label}-${i}`}>
                              <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">{sp.label}</span>
                              <span className="block font-semibold text-[#0D1B2A] mt-1">{sp.value}</span>
                            </div>
                          ))
                        ) : (
                          <>
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Material</span>
                              <span className="block font-semibold text-[#0D1B2A] mt-1">{product.material || 'Artisan Crafted'}</span>
                            </div>
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Collection</span>
                              <span className="block font-semibold text-[#0D1B2A] mt-1 capitalize">{product.subCategory || product.category.replace('-', ' ')}</span>
                            </div>
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Selected Size</span>
                              <span className="block font-semibold text-[#0D1B2A] mt-1">{activeVariant.size}</span>
                            </div>
                            <div>
                              <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Reference SKU</span>
                              <span className="block font-semibold text-[#0D1B2A] mt-1">{product.sku}</span>
                            </div>
                          </>
                        )}
                        {product.dimensions && (
                          <div>
                            <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Dimensions</span>
                            <span className="block font-semibold text-[#0D1B2A] mt-1">{product.dimensions}</span>
                          </div>
                        )}
                        {product.weight && (
                          <div>
                            <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Approx. Weight</span>
                            <span className="block font-semibold text-[#0D1B2A] mt-1">{product.weight}</span>
                          </div>
                        )}
                        <div>
                          <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Reference SKU</span>
                          <span className="block font-semibold text-[#0D1B2A] mt-1">{product.sku}</span>
                        </div>
                        <div>
                          <span className="block text-[9.5px] uppercase tracking-[0.18em] text-[#8E8170]">Availability</span>
                          <span className="block font-semibold text-[#0D1B2A] mt-1">
                            {product.madeToOrder ? `Made to Order${product.leadTime ? ` · ${product.leadTime}` : ''}` : product.stock > 0 ? 'Available' : 'Out of Stock'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Styling & Placement Guidance */}
                    <div className="pt-6 border-t border-[#E6DDD0]">
                      <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0D1B2A] mb-3 flex items-center gap-2">
                        <i className="fa-regular fa-compass text-[#9C6823] text-xs" aria-hidden="true" />
                        <span>Curator’s Styling Note</span>
                      </h3>
                      <p className="text-[13.5px] leading-[1.78] text-[#4E463C]">
                        {stylingTip}
                      </p>
                    </div>

                    {/* Care & Preservation */}
                    <div className="pt-6 border-t border-[#E6DDD0]">
                      <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0D1B2A] mb-3 flex items-center gap-2">
                        <i className="fa-regular fa-gem text-[#9C6823] text-xs" aria-hidden="true" />
                        <span>Care &amp; Longevity</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] text-[#4E463C] leading-relaxed">
                        <p>
                          <strong className="text-[#0D1B2A] font-semibold">Cleaning:</strong>{' '}
                          {product.careInstructions?.water || 'Dust softly with a clean, dry microfiber cloth. Avoid harsh chemical sprays or abrasive pads.'}
                        </p>
                        <p>
                          <strong className="text-[#0D1B2A] font-semibold">Preservation:</strong>{' '}
                          {product.careInstructions?.light || 'Keep away from prolonged harsh direct sunlight or excess dampness to protect natural finishes and patina.'}
                        </p>
                      </div>
                    </div>

                    {/* Packaging & Assurance Footer */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E6DDD0] text-[11.5px] text-[#3A352E]">
                      <div className="flex items-start gap-2.5 bg-[#FAF0E2] border border-[#E6DDD0] p-3.5">
                        <i className="fa-solid fa-shield-halved text-[#9C6823] mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="block font-semibold text-[#0D1B2A]">Transit Insured</span>
                          <span className="text-[11px] text-[#6C6052]">Multi-layer protective crating</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 bg-[#FAF0E2] border border-[#E6DDD0] p-3.5">
                        <i className="fa-solid fa-award text-[#9C6823] mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="block font-semibold text-[#0D1B2A]">Atelier Certified</span>
                          <span className="text-[11px] text-[#6C6052]">Hand-checked before dispatch</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 bg-[#FAF0E2] border border-[#E6DDD0] p-3.5">
                        <i className="fa-solid fa-rotate-left text-[#9C6823] mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="block font-semibold text-[#0D1B2A]">7-Day Guarantee</span>
                          <span className="text-[11px] text-[#6C6052]">Free replacement if damaged</span>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Right: Sticky Elevated Purchase Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 rounded-3xl bg-[#FDF7EE] border border-[#DFD1BC] p-6 sm:p-8 shadow-[0_20px_48px_-28px_rgba(13,27,42,0.2)]">
            <div>
              <p className="text-[12px] tracking-[0.1em] text-[#726A60] capitalize">
                {product.subCategory || product.category.replace('-', ' ')}
              </p>
              <h1 className="font-serif text-3xl sm:text-[40px] text-[#1C1916] font-bold leading-[1.12] mt-1.5">
                {product.name}
              </h1>

              {/* MRP */}
              <div className="mt-5 flex items-baseline gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C554B]">MRP.</span>
                <span className="text-2xl font-bold text-[#1C2A3A] tracking-[0.01em]">
                  {formatPrice(activeVariant.price)}
                </span>
                {activeVariant.compareAtPrice && activeVariant.compareAtPrice > activeVariant.price && (
                  <span className="text-sm text-[#9A9287] line-through">
                    {formatPrice(activeVariant.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#726A60] mt-0.5">(Incl. of all taxes)</p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="px-2.5 py-1 rounded-full bg-[#F2E5D2] border border-[#DFD1BC] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0D1B2A]">
                  SKU: {product.sku}
                </span>
                {product.madeToOrder && (
                  <span className="px-2.5 py-1 rounded-full bg-[#0D1B2A] text-[#FAF0E2] text-[10px] font-semibold uppercase tracking-[0.08em]">
                    Made to Order{product.leadTime ? ` · ${product.leadTime}` : ''}
                  </span>
                )}
              </div>
              {product.isDemo && (
                <p className="mt-3 text-[11px] leading-relaxed text-[#6C6052] bg-[#FAF0E2] border border-[#DFD1BC] rounded-xl px-3.5 py-2.5">
                  <strong className="text-[#0D1B2A]">Indicative Preview Listing:</strong> Reference pricing, lead time, imagery, and final specifications are pending supplier confirmation.
                </p>
              )}
            </div>

            {/* Size Selector Pills */}
            <div className="flex items-center gap-4 pt-2 flex-wrap">
              <span className="text-[11px] tracking-[0.16em] uppercase text-[#5C554B] min-w-[78px]">
                Size
              </span>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => {
                  const active = activeVariant.size === v.size;
                  return (
                    <button
                      key={v.size}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3.5 py-2 text-xs rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'border-[#4F6378] text-[#1E2B3A] bg-[#F5F2EC]/70 font-medium'
                          : 'border-[#D8D1C5] text-[#5C554B] hover:border-[#1E2B3A]'
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Finish / Colour Selector */}
            {product.showColourOptions && product.colorOptions && product.colorOptions.length > 0 && (
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-[11px] tracking-[0.16em] uppercase text-[#5C554B] min-w-[78px]">
                  Finish
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colorOptions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3.5 py-2 text-xs rounded-lg border transition-all cursor-pointer ${
                        selectedColor === c
                          ? 'border-[#4F6378] text-[#1E2B3A] bg-[#F5F2EC]/70 font-medium'
                          : 'border-[#D8D1C5] text-[#5C554B] hover:border-[#1E2B3A]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="flex items-center gap-4 pt-1">
              <span className="text-[11px] tracking-[0.16em] uppercase text-[#5C554B] min-w-[78px]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#D8D1C5] rounded-xl h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 h-full text-[#5C554B] hover:text-[#1B1917] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm text-[#1B1917]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="px-4 h-full text-[#5C554B] hover:text-[#1B1917] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Add to Bag + Buy Now + Save */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAddToBag}
                  className="flex-1 h-12 sm:h-[52px] rounded-xl border border-[#C9BDAA] bg-[#FAF0E2] hover:bg-[#F2E5D2] hover:border-[#0D1B2A] disabled:opacity-50 text-[#0D1B2A] text-[13px] font-semibold transition-all duration-200 cursor-pointer"
                >
                  {product.stock <= 0 ? 'Sold Out' : 'Add to bag'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save item"
                  className="h-12 sm:h-[52px] w-14 rounded-xl flex flex-col items-center justify-center border border-[#C9BDAA] bg-[#FAF0E2] text-[#5C554B] hover:border-[#9C6823] hover:text-[#9C6823] transition-colors cursor-pointer shrink-0"
                >
                  <Heart
                    className={`w-4 h-4 stroke-[1.5] ${
                      isLiked ? 'fill-[#A67C46] text-[#A67C46]' : ''
                    }`}
                  />
                  <span className="text-[9px] font-semibold mt-0.5">
                    {isLiked ? 'Saved' : 'Save'}
                  </span>
                </button>
              </div>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="w-full h-12 sm:h-[52px] rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] hover:shadow-[0_10px_22px_-10px_rgba(13,27,42,0.35)] disabled:bg-[#CFC8BC] text-[#FAF0E2] text-[13px] font-semibold transition-all duration-200 cursor-pointer"
              >
                {product.stock <= 0 ? 'Out of Stock' : 'Buy now'}
              </button>
            </div>

            {/* Check Delivery Date */}
            <div className="pt-4">
              <label className="block text-[11px] tracking-[0.16em] uppercase text-[#5C554B] mb-2.5">
                Check Delivery Date
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCheckedPincode(pincode.trim());
                }}
                className="flex items-center border border-[#DDD6CA] max-w-sm h-12"
              >
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Pin-code*"
                  inputMode="numeric"
                  className="flex-1 px-4 text-sm text-[#1B1917] placeholder-[#9B9388] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Check delivery date"
                  className="px-4 h-full text-[#1E2B3A] hover:text-[#B08956] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
              {checkedPincode && (
                <p className="text-xs mt-2 text-[#3B352E]">
                  {deliveryEstimate ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#4F6378]" />
                      Estimated white-glove delivery to {deliveryEstimate.zone}:{' '}
                      <strong>
                        {deliveryEstimate.from} – {deliveryEstimate.to}
                      </strong>
                    </span>
                  ) : (
                    <span className="text-rose-700">Please enter a valid 6-digit Indian pin-code.</span>
                  )}
                </p>
              )}
            </div>

            {/* Showroom Availability & Return Note */}
            <div className="space-y-3 pt-2 text-[13px] text-[#4A443D]">
              <button
                type="button"
                onClick={() => setStoreModalOpen(true)}
                className="inline-flex items-center gap-2.5 underline underline-offset-4 hover:text-[#B08956] cursor-pointer"
              >
                <Store className="w-4 h-4 stroke-[1.5]" />
                <span>Check in-showroom availability</span>
              </button>

              <p className="flex items-start gap-2.5 text-[12px] text-[#6B655D]">
                <RotateCcw className="w-4 h-4 stroke-[1.5] text-[#B08956] shrink-0 mt-0.5" />
                <span>
                  This piece is insured for 7-day transit replacement. Read{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/refund-policy')}
                    className="underline underline-offset-2 hover:text-[#1E2B3A]"
                  >
                    T&amp;C
                  </button>
                  .
                </span>
              </p>
            </div>

            {/* Subtle Craftsmanship & Care Accordions */}
            <div className="border-t border-[#E6E0D6] pt-2 divide-y divide-[#E6E0D6]">
              {[
                {
                  id: 'details',
                  title: 'Description & Craftsmanship',
                  content: (
                    <div className="space-y-2 text-[13px] leading-relaxed text-[#5C554B]">
                      <p>{product.description || product.shortDescription}</p>
                      {product.material && (
                        <p className="pt-1">
                          <span className="text-[#1B1917] font-medium">Material:</span> {product.material}
                        </p>
                      )}
                      <p>
                        <span className="text-[#1B1917] font-medium">SKU:</span> {product.sku}
                      </p>
                    </div>
                  ),
                },
                {
                  id: 'care',
                  title: 'Care & Preservation',
                  content: (
                    <p className="text-[13px] leading-relaxed text-[#5C554B]">
                      {product.careInstructions?.water || 'Dust softly with a dry microfiber cloth.'}{' '}
                      {product.careInstructions?.tips || ''}
                    </p>
                  ),
                },
                {
                  id: 'delivery',
                  title: 'Delivery & Installation',
                  content: (
                    <div className="space-y-2 text-[13px] leading-relaxed text-[#5C554B]">
                      <p>
                        {product.shippingInfo ||
                          (product.madeToOrder
                            ? `Crafted to order${product.leadTime ? ` (estimated lead time: ${product.leadTime})` : ''}. White-glove dispatch details are confirmed before shipping.`
                            : 'Insured dispatch across India. Final delivery timelines are confirmed at checkout based on your pin-code.')}
                      </p>
                      {product.installationInfo && (
                        <p>
                          <span className="text-[#1B1917] font-medium">Installation:</span> {product.installationInfo}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  id: 'warranty',
                  title: 'Returns & Warranty',
                  content: (
                    <p className="text-[13px] leading-relaxed text-[#5C554B]">
                      {product.warrantyInfo ||
                        'Eligible for inspection upon arrival and transit-damage replacement per our Returns & Refunds Policy. Please review our policy page for full terms.'}
                    </p>
                  ),
                },
                {
                  id: 'faqs',
                  title: 'Frequently Asked Questions',
                  content: (
                    <div className="space-y-3 text-[12.5px] leading-relaxed text-[#5C554B]">
                      <div>
                        <p className="font-semibold text-[#1B1917]">Are finish and colour variations possible?</p>
                        <p className="mt-0.5">Yes—handcrafted stone, ceramic, wood, and textile surfaces may exhibit subtle tonal variations inherent to natural materials.</p>
                      </div>
                      <div>
                        <p className="font-semibold text-[#1B1917]">Can I request custom dimensions or bulk orders?</p>
                        <p className="mt-0.5">Trade and custom enquiries can be submitted via our Contact Us page prior to placing an order.</p>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'reviews',
                  title: `Collector Notes (${reviews.length})`,
                  content:
                    reviews.length === 0 ? (
                      <p className="text-[13px] text-[#726A60]">
                        No collector notes yet for this piece.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {reviews.slice(0, 3).map((r) => (
                          <div key={r.id} className="text-[13px]">
                            <p className="font-medium text-[#1B1917]">{r.title}</p>
                            <p className="text-[#5C554B] mt-0.5">{r.comment}</p>
                            <p className="text-[11px] text-[#8E867B] mt-1">— {r.userName}</p>
                          </div>
                        ))}
                      </div>
                    ),
                },
              ].map((sec) => (
                <div key={sec.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === sec.id ? '' : sec.id)}
                    className="w-full flex items-center justify-between text-[11px] tracking-[0.18em] uppercase font-medium text-[#1E2B3A] cursor-pointer"
                  >
                    <span>{sec.title}</span>
                    {openAccordion === sec.id ? (
                      <Minus className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {openAccordion === sec.id && <div className="mt-3">{sec.content}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-16 border-t border-[#ECE6DC]">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1E2B3A] text-center mb-12">
              You May Also Appreciate
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  navigate={navigate}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed Products */}
        {recentlyViewed.length > 0 && (
          <section className="mt-16 pt-14 border-t border-[#DFD1BC]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1E2B3A] text-center mb-10">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {recentlyViewed.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  navigate={navigate}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Full-Screen Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[130] bg-[#0D1B2A]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#FAF0E2] text-[#0D1B2A] flex items-center justify-center shadow-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhoto((i) => (i - 1 + galleryImages.length) % galleryImages.length);
                }}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FAF0E2]/90 text-[#0D1B2A] flex items-center justify-center shadow-lg cursor-pointer"
              >
                <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhoto((i) => (i + 1) % galleryImages.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FAF0E2]/90 text-[#0D1B2A] flex items-center justify-center shadow-lg cursor-pointer"
              >
                <i className="fa-solid fa-chevron-right text-sm" aria-hidden="true" />
              </button>
            </>
          )}
          <div className="max-w-4xl max-h-[85vh] w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={galleryImages[safeIdx]}
              alt={`${product.name} zoomed photo ${safeIdx + 1}`}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <span className="mt-3 text-xs text-[#FAF0E2]/80">
              {product.name} · Photo {safeIdx + 1} of {galleryImages.length}
            </span>
          </div>
        </div>
      )}

      {/* Showroom Availability Modal */}
      {storeModalOpen && (
        <div
          className="fixed inset-0 z-[120] bg-[#141D28]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setStoreModalOpen(false)}
        >
          <div
            className="bg-[#FBF9F5] border border-[#E6E0D6] max-w-md w-full p-8 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setStoreModalOpen(false)}
              className="absolute right-4 top-4 text-[#726A60] hover:text-[#1B1917]"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#B08956]">In-Showroom</p>
            <h3 className="font-serif text-2xl text-[#1E2B3A] mt-1">{product.name}</h3>
            <div className="mt-5 space-y-4 text-xs text-[#4A443D] divide-y divide-[#ECE6DC]">
              <div className="pt-2">
                <p className="font-medium text-[#1E2B3A]">New Delhi — Mehrauli Flagship</p>
                <p className="mt-0.5 text-[#726A60]">One Style Mile, Kalka Das Marg · In Stock</p>
              </div>
              <div className="pt-3">
                <p className="font-medium text-[#1E2B3A]">Mumbai — Kala Ghoda Atelier</p>
                <p className="mt-0.5 text-[#726A60]">Rampart Row, Fort · In Stock</p>
              </div>
              <div className="pt-3">
                <p className="font-medium text-[#1E2B3A]">Bengaluru — Lavelle Road Salon</p>
                <p className="mt-0.5 text-[#726A60]">Vittal Mallya Rd · Available on Request</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
