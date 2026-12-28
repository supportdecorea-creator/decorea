import React, { useState, useEffect, useMemo } from 'react';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { Product } from '../../types';
import { getProducts } from '../../services/productService';
import { ProductCard } from '../common/ProductCard';
import { ScrollReveal, ScrollCardItem } from '../common/ScrollReveal';
import { setSeo } from '../../utils/seo';

interface ProductListingPageProps {
  initialCategorySlug?: string;
  navigate: (path: string) => void;
  onQuickView: (product: Product) => void;
}

const COLLECTION_TABS = [
  { label: 'All', slug: 'all' },
  { label: 'Furniture', slug: 'furniture' },
  { label: 'Wall Art', slug: 'wall-art' },
  { label: 'Mirrors', slug: 'mirrors' },
  { label: 'Home Decor', slug: 'home-decor' },
  { label: 'Lighting', slug: 'lighting' },
  { label: 'Home Textiles', slug: 'textiles' },
  { label: 'Dining & Tableware', slug: 'dining' },
  { label: 'Fragrance & Rituals', slug: 'rituals' },
  { label: 'Gifting', slug: 'gifting' },
  { label: 'Maison Collection', slug: 'maison-collection' },
  { label: 'Heritage Edit', slug: 'heritage-edit' },
  { label: 'Gen-Z Edit', slug: 'genz-edit' },
  { label: 'Living Room', slug: 'living-room' },
  { label: 'Bedroom', slug: 'bedroom' },
  { label: 'Dining Room', slug: 'dining-room' },
  { label: 'New Arrivals', slug: 'new-arrivals' },
  { label: 'Bestsellers', slug: 'bestsellers' },
];

const HOME_DECOR_GROUP = ['home-decor', 'vases', 'lanterns', 'candles', 'sculptures', 'lighting', 'mirrors', 'rituals'];
const DINING_GROUP = ['dining', 'glassware', 'tea-coffee'];
const GIFTING_GROUP = ['gifting', 'corporate-gifting', 'festive-gifting'];
const FURNITURE_GROUP = ['furniture', 'sofas', 'chairs', 'tables', 'beds', 'consoles', 'benches'];
const TEXTILE_GROUP = ['textiles', 'table-linen', 'rugs', 'cushions', 'curtains'];
const RITUAL_GROUP = ['rituals', 'candles', 'fragrance'];

const TITLES: Record<string, { title: string; subtitle: string }> = {
  all: {
    title: 'All Collections',
    subtitle: 'Curated furniture, wall art, mirrors, lighting, home decor, textiles, fine dining, fragrance & gifting.',
  },
  'shop-all': {
    title: 'Shop All',
    subtitle: 'Explore the complete DeCorea collection across Home Decor, Lighting, and Dining & Tableware.',
  },
  furniture: {
    title: 'Furniture Collection',
    subtitle: 'Sculptural curved sofas, bouclé chairs, organic coffee tables, upholstered beds, headboards & consoles.',
  },
  'wall-art': {
    title: 'Wall Art & Gallery Prints',
    subtitle: 'Framed canvases, original oil studies, botanical plates, gallery wall sets & brass wall reliefs.',
  },
  mirrors: {
    title: 'Mirrors & Brass Reflections',
    subtitle: 'Jharokha arched brass mirrors, full-length floor mirrors & scalloped statement silhouettes.',
  },
  'home-decor': {
    title: 'Home Decor & Objects',
    subtitle: 'Ceramic vases, brass sculptures, marble decorative bowls, trays, candle holders, lanterns & bookends.',
  },
  lighting: {
    title: 'Lighting Collection',
    subtitle: 'Opal mushroom lamps, sculptural table & floor lamps, brass pendants, wall sconces & portable glows.',
  },
  textiles: {
    title: 'Home Textiles',
    subtitle: 'Bouclé cushions, textured throws, hand-knotted rugs, linen table runners, bed linen & drapery.',
  },
  dining: {
    title: 'Dining & Tableware',
    subtitle: 'Ceramic dinnerware, handmade platters, tea & coffee sets, crystal glassware & brass table accents.',
  },
  rituals: {
    title: 'Fragrance & Rituals',
    subtitle: 'Amber scented candles, reed diffusers, brass incense & dhoop sets, and botanical room sprays.',
  },
  gifting: {
    title: 'Curated Gifting',
    subtitle: 'Housewarming gift boxes, wedding gift sets, luxury decor hampers & corporate gift collections.',
  },
  'maison-collection': {
    title: 'The Maison Collection',
    subtitle: 'Quiet luxury sofas, neutral furniture, sculptural tables, brass mirrors, vessels & serene lamps.',
  },
  'heritage-edit': {
    title: 'The Heritage Edit',
    subtitle: 'Indian-inspired artworks, brass decor, handmade ceramics, lanterns, carved furniture & artisan craft.',
  },
  'genz-edit': {
    title: 'The Gen-Z Edit',
    subtitle: 'Opal mushroom lamps, sculptural lighting, colourful glassware, bouclé seating & playful statement decor.',
  },
  'living-room': {
    title: 'Living Room',
    subtitle: 'Sofas, accent chairs, coffee & side tables, rugs, cushions, throws, floor lamps, mirrors & wall art.',
  },
  bedroom: {
    title: 'Bedroom Essentials',
    subtitle: 'Upholstered beds, channel-tufted headboards, benches, bed linen, table lamps, rugs & floor mirrors.',
  },
  'dining-room': {
    title: 'Dining Room',
    subtitle: 'Dinnerware, serveware, glassware, table runners, trays, pendant lighting & hosting essentials.',
  },
  'new-arrivals': {
    title: 'New Arrivals',
    subtitle: 'The newest additions curated across furniture, lighting, textiles, wall art & decorative objects.',
  },
  bestsellers: {
    title: 'Bestsellers',
    subtitle: 'Most-saved and sought-after DeCorea pieces across living, bedroom, dining & gifting.',
  },
};

type PriceRange = 'all' | 'under-5000' | '5000-15000' | '15000-40000' | 'over-40000';

export const ProductListingPage: React.FC<ProductListingPageProps> = ({
  initialCategorySlug = 'all',
  navigate,
  onQuickView,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlug, setActiveSlug] = useState(initialCategorySlug);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'bestselling' | 'price-asc' | 'price-desc'>('featured');
  const [showFilters, setShowFilters] = useState(false);

  // Multi-facet filters
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [selectedMaterial, setSelectedMaterial] = useState('all');
  const [selectedColor, setSelectedColor] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [availability, setAvailability] = useState<'all' | 'in-stock' | 'made-to-order'>('all');
  const [visibleCount, setVisibleCount] = useState(12);

  const tabsRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(12);
  }, [activeSlug, sortBy, searchQuery, priceRange, selectedMaterial, selectedColor, selectedSize, selectedType, selectedStyle, availability]);

  useEffect(() => {
    setActiveSlug(initialCategorySlug === 'shop-all' ? 'all' : initialCategorySlug || 'all');
  }, [initialCategorySlug]);

  useEffect(() => {
    const load = () => {
      getProducts().then((list) => {
        setProducts(list.filter((p) => p.active !== false));
        setLoading(false);
      });
    };
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  useEffect(() => {
    const meta = TITLES[activeSlug] || {
      title: activeSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      subtitle: 'Curated luxury home decor from DeCorea Atelier.',
    };
    setSeo({ title: `${meta.title} — DeCorea`, description: meta.subtitle, path: window.location.pathname });
  }, [activeSlug]);

  // Extract unique facet options from loaded products
  const facetOptions = useMemo(() => {
    const materials = new Set<string>();
    const colors = new Set<string>();
    const sizes = new Set<string>();
    const types = new Set<string>();
    products.forEach((p) => {
      if (p.material) {
        p.material.split(/[,&/]/).forEach((m) => {
          const clean = m.trim();
          if (clean.length > 2 && clean.length < 28) materials.add(clean);
        });
      }
      (p.colorOptions || []).forEach((c) => {
        if (c.trim()) colors.add(c.trim());
      });
      if (p.plantSize) sizes.add(p.plantSize.trim());
      (p.variants || []).forEach((v) => {
        if (v.size?.trim()) sizes.add(v.size.trim());
      });
      if (p.subCategory?.trim()) types.add(p.subCategory.trim());
    });
    return {
      materials: Array.from(materials).sort(),
      colors: Array.from(colors).sort(),
      sizes: Array.from(sizes).sort(),
      types: Array.from(types).sort(),
    };
  }, [products]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (selectedMaterial !== 'all' ? 1 : 0) +
    (selectedColor !== 'all' ? 1 : 0) +
    (selectedSize !== 'all' ? 1 : 0) +
    (selectedType !== 'all' ? 1 : 0) +
    (selectedStyle !== 'all' ? 1 : 0) +
    (availability !== 'all' ? 1 : 0);

  const clearFilters = () => {
    setSearchQuery('');
    setPriceRange('all');
    setSelectedMaterial('all');
    setSelectedColor('all');
    setSelectedSize('all');
    setSelectedType('all');
    setSelectedStyle('all');
    setAvailability('all');
  };

  const filtered = useMemo(() => {
    let list = products;
    const slug = activeSlug.toLowerCase();

    if (slug !== 'all' && slug !== 'collections' && slug !== 'shop-all') {
      if (slug === 'furniture') {
        list = products.filter((p) => FURNITURE_GROUP.includes(p.category) || p.tags?.includes('furniture') || p.collections?.includes('furniture'));
      } else if (slug === 'home-decor') {
        list = products.filter((p) => HOME_DECOR_GROUP.includes(p.category) || p.tags?.includes('home-decor'));
      } else if (slug === 'dining') {
        list = products.filter((p) => DINING_GROUP.includes(p.category) || p.tags?.includes('dining'));
      } else if (slug === 'textiles') {
        list = products.filter((p) => TEXTILE_GROUP.includes(p.category) || p.tags?.includes('textiles'));
      } else if (slug === 'rituals') {
        list = products.filter((p) => RITUAL_GROUP.includes(p.category) || p.tags?.includes('rituals') || p.tags?.includes('fragrance'));
      } else if (slug === 'gifting') {
        list = products.filter((p) => GIFTING_GROUP.includes(p.category) || p.tags?.includes('gifting'));
      } else if (slug === 'new-arrivals') {
        list = products.filter((p) => p.newArrival);
      } else if (slug === 'bestsellers') {
        list = products.filter((p) => p.bestseller);
      } else {
        list = products.filter(
          (p) =>
            p.category === slug ||
            p.tags?.some((t) => t.toLowerCase() === slug) ||
            p.collections?.some((c) => c.toLowerCase() === slug)
        );
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q) ||
          (p.material || '').toLowerCase().includes(q) ||
          (p.plantType || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q)) ||
          (p.shortDescription || '').toLowerCase().includes(q)
      );
    }

    if (priceRange !== 'all') {
      list = list.filter((p) => {
        if (priceRange === 'under-5000') return p.price < 5000;
        if (priceRange === '5000-15000') return p.price >= 5000 && p.price <= 15000;
        if (priceRange === '15000-40000') return p.price > 15000 && p.price <= 40000;
        return p.price > 40000;
      });
    }

    if (selectedMaterial !== 'all') {
      const mat = selectedMaterial.toLowerCase();
      list = list.filter((p) => (p.material || '').toLowerCase().includes(mat));
    }

    if (selectedColor !== 'all') {
      const col = selectedColor.toLowerCase();
      list = list.filter((p) => (p.colorOptions || []).some((c) => c.toLowerCase() === col));
    }

    if (selectedSize !== 'all') {
      const sz = selectedSize.toLowerCase();
      list = list.filter(
        (p) =>
          (p.plantSize || '').toLowerCase() === sz ||
          (p.variants || []).some((v) => v.size.toLowerCase() === sz)
      );
    }

    if (selectedType !== 'all') {
      list = list.filter((p) => (p.subCategory || '').toLowerCase() === selectedType.toLowerCase());
    }

    if (selectedStyle !== 'all') {
      list = list.filter((p) => (p.collections || []).includes(selectedStyle));
    }

    if (availability === 'in-stock') {
      list = list.filter((p) => p.stock > 0 && !p.madeToOrder);
    } else if (availability === 'made-to-order') {
      list = list.filter((p) => Boolean(p.madeToOrder));
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'bestselling') return Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) || b.rating - a.rating;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [products, activeSlug, sortBy, searchQuery, priceRange, selectedMaterial, selectedColor, selectedSize, selectedType, selectedStyle, availability]);

  const header = TITLES[activeSlug] || {
    title: activeSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    subtitle: 'Curated objects shaped by artisanal craft and quiet architectural proportion.',
  };

  return (
    <div className="decorea-plaid-bg min-h-screen text-[#0D1B2A] pb-24">
      {/* Centered Editorial Collection Header */}
      <section className="bg-[#F2E5D2]/88 backdrop-blur-[1px] border-b border-[#DFD1BC] py-14 sm:py-18 px-4 text-center">
        <ScrollReveal y={12}>
          <div className="decorea-rule text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">
            DeCorea Collection
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#1C2A3A] font-normal mt-2">
            {header.title}
          </h1>
          <p className="text-sm text-[#6B655D] max-w-xl mx-auto mt-3 leading-relaxed">
            {header.subtitle}
          </p>
        </ScrollReveal>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8">
        {/* Clean Category Strip with Visible Scrollbar & Arrow Controls */}
        <div className="relative flex items-center gap-2 border-b border-[#DFD1BC] pb-3">
          <button
            type="button"
            onClick={() => tabsRef.current?.scrollBy({ left: -260, behavior: 'smooth' })}
            aria-label="Scroll categories left"
            className="hidden sm:flex shrink-0 w-8 h-8 items-center justify-center rounded-full border border-[#DFD1BC] bg-[#FDF7EE] text-[#0D1B2A] hover:border-[#9C6823] hover:text-[#9C6823] hover:shadow-xs transition-all cursor-pointer"
          >
            <i className="fa-solid fa-chevron-left text-[11px]" aria-hidden="true" />
          </button>

          <div
            ref={tabsRef}
            className="decorea-h-scroll flex-1 flex items-center gap-6 overflow-x-auto pb-2.5 pt-1"
          >
            {COLLECTION_TABS.map((tab) => {
              const active = activeSlug === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => {
                    setActiveSlug(tab.slug);
                    navigate(tab.slug === 'all' ? '/collections' : `/collections/${tab.slug}`);
                  }}
                  className={`shrink-0 text-[11px] tracking-[0.16em] uppercase pb-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0D1B2A] font-semibold border-b-2 border-[#9C6823]'
                      : 'text-[#6C6052] hover:text-[#0D1B2A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => tabsRef.current?.scrollBy({ left: 260, behavior: 'smooth' })}
            aria-label="Scroll categories right"
            className="hidden sm:flex shrink-0 w-8 h-8 items-center justify-center rounded-full border border-[#DFD1BC] bg-[#FDF7EE] text-[#0D1B2A] hover:border-[#9C6823] hover:text-[#9C6823] hover:shadow-xs transition-all cursor-pointer"
          >
            <i className="fa-solid fa-chevron-right text-[11px]" aria-hidden="true" />
          </button>
        </div>

        {/* Search, Filters Toggle, Count & Sort Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 text-xs text-[#6B655D]">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Search by Name, Category, SKU, Type, Material */}
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-[#726A60] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, SKU, material..."
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-xs text-[#0D1B2A] placeholder-[#8E8170] focus:outline-none focus:border-[#9C6823]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#726A60] hover:text-[#0D1B2A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-10 px-4 rounded-xl border text-[11px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-2 transition-colors cursor-pointer ${
                showFilters || activeFilterCount > 0
                  ? 'bg-[#0D1B2A] text-[#FAF0E2] border-[#0D1B2A]'
                  : 'bg-[#FDF7EE] text-[#0D1B2A] border-[#DFD1BC] hover:border-[#9C6823]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[11px] underline underline-offset-4 text-[#9C6823] hover:text-[#0D1B2A] cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <span>
              {filtered.length} {filtered.length === 1 ? 'Piece' : 'Pieces'}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-10 px-3 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-xs text-[#1B1917] tracking-[0.06em] uppercase focus:outline-none focus:border-[#9C6823] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="bestselling">Bestselling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Collapsible Multi-Facet Filter Bar */}
        {showFilters && (
          <div className="mb-8 rounded-2xl bg-[#FDF7EE] border border-[#DFD1BC] p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 animate-fadeIn">
            <select value={priceRange} onChange={(e) => setPriceRange(e.target.value as PriceRange)} aria-label="Filter by price range" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Prices</option>
              <option value="under-5000">Under ₹5,000</option>
              <option value="5000-15000">₹5,000 – ₹15,000</option>
              <option value="15000-40000">₹15,000 – ₹40,000</option>
              <option value="over-40000">Above ₹40,000</option>
            </select>

            <select value={selectedStyle} onChange={(e) => setSelectedStyle(e.target.value)} aria-label="Filter by style or collection" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Styles / Edits</option>
              <option value="maison-collection">The Maison Collection</option>
              <option value="heritage-edit">The Heritage Edit</option>
              <option value="genz-edit">The Gen-Z Edit</option>
              <option value="living-room">Living Room</option>
              <option value="bedroom">Bedroom</option>
              <option value="dining-room">Dining Room</option>
            </select>

            <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} aria-label="Filter by product type" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Product Types</option>
              {facetOptions.types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select value={selectedMaterial} onChange={(e) => setSelectedMaterial(e.target.value)} aria-label="Filter by material" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Materials</option>
              {facetOptions.materials.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select value={selectedColor} onChange={(e) => setSelectedColor(e.target.value)} aria-label="Filter by colour" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Colours</option>
              {facetOptions.colors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} aria-label="Filter by size" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Sizes</option>
              {facetOptions.sizes.slice(0, 24).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select value={availability} onChange={(e) => setAvailability(e.target.value as any)} aria-label="Filter by availability" className="h-10 px-3 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-xs text-[#0D1B2A] focus:outline-none focus:border-[#9C6823]">
              <option value="all">All Availability</option>
              <option value="in-stock">Ready to Ship</option>
              <option value="made-to-order">Made to Order</option>
            </select>
          </div>
        )}

        {/* Spacious 3-Column Editorial Product Grid */}
        {loading ? (
          <div className="py-24 flex justify-center">
            <span className="w-7 h-7 rounded-full border border-[#1E2B3A]/20 border-t-[#1E2B3A] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center rounded-3xl border border-[#DFD1BC] bg-[#FDF7EE]">
            <h3 className="font-serif text-2xl text-[#0D1B2A]">No products here</h3>
            <p className="text-xs text-[#6C6052] mt-2">
              {activeFilterCount > 0
                ? 'No products match your current search or filters.'
                : 'New DeCorea pieces will be listed in this collection soon.'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-4">
              {activeFilterCount > 0 && (
                <button type="button" onClick={clearFilters} className="pill-btn-light cursor-pointer">
                  Clear Filters
                </button>
              )}
              <button type="button" onClick={() => { clearFilters(); navigate('/collections'); }} className="pill-btn-dark cursor-pointer">
                Explore All Collections
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {filtered.slice(0, visibleCount).map((p, idx) => (
                <ScrollCardItem key={p.id} index={idx}>
                  <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
                </ScrollCardItem>
              ))}
            </div>

            {/* Pagination Progress & View More */}
            <ScrollReveal className="mt-12 flex flex-col items-center gap-4 text-center" y={12}>
              <p className="text-xs font-medium text-[#5C5145]">
                Showing <span className="font-semibold text-[#0D1B2A]">{Math.min(visibleCount, filtered.length)}</span> of{' '}
                <span className="font-semibold text-[#0D1B2A]">{filtered.length}</span> pieces
              </p>
              <div className="w-44 h-[3px] rounded-full bg-[#DFD1BC] overflow-hidden">
                <div
                  className="h-full bg-[#0D1B2A] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${Math.min(100, Math.round((Math.min(visibleCount, filtered.length) / filtered.length) * 100))}%` }}
                />
              </div>
              {visibleCount < filtered.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="mt-1 min-w-[200px] h-11 px-8 rounded-full bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold tracking-[0.06em] uppercase shadow-[0_12px_24px_-12px_rgba(13,27,42,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>View More</span>
                  <i className="fa-solid fa-chevron-down text-[10px]" aria-hidden="true" />
                </button>
              )}
            </ScrollReveal>
          </>
        )}
      </div>
    </div>
  );
};
