import React, { useState, useEffect, useMemo } from 'react';
import { Product } from '../../types';
import { getProducts, getCachedProducts } from '../../services/productService';
import { HeroBanner } from './HeroBanner';
import { ProductCard } from '../common/ProductCard';
import { ScrollReveal, ScrollCardItem } from '../common/ScrollReveal';
import { setSeo, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from '../../utils/seo';
import { IMG } from '../../data/decoreaCatalogue';

interface HomePageProps {
  navigate: (path: string) => void;
  onQuickView: (product: Product) => void;
}

const DINING_STRIP = [
  { label: 'BROWSE GLASSWARE', sub: 'Crystal Coupes', img: IMG.glassCoupe, link: '/collections/glassware' },
  { label: 'EXPLORE TEA & COFFEE', sub: 'Fine Porcelain', img: IMG.teaCup, link: '/collections/tea-coffee' },
  { label: 'SHOP TABLE LINEN', sub: 'Loomed Flax', img: IMG.linenBed, link: '/collections/table-linen' },
  { label: 'EXPLORE SERVEWARE', sub: '24K Gold Rims', img: IMG.plateCeramic, link: '/collections/dining' },
];

const OVAL_CATEGORIES = [
  { title: 'Stoneware Vases', by: 'Atelier', img: IMG.vaseCeramic, link: '/collections/vases' },
  { title: 'Lanterns & Glow', by: 'DeCorea', img: '/decor/img-18.jpg', link: '/collections/lanterns' },
  { title: 'Botanical Candles', by: 'Maison', img: '/decor/img-08.jpg', link: '/collections/candles' },
  { title: 'Centerpieces', by: 'Studio', img: '/decor/img-24.jpg', link: '/collections/sculptures' },
  { title: 'Sculptural Lamps', by: 'Atelier', img: '/lighting/dc-lt-01-1.jpg', link: '/collections/lighting' },
  { title: 'Plush Cushions', by: 'DeCorea', img: IMG.linenCushion, link: '/collections/textiles' },
];

const GENZ_AND_MIRRORS_STRIP = [
  { label: 'MUSHROOM LAMPS', sub: 'Ambient Opal', img: '/lighting/dc-lt-05-2.jpg', link: '/collections/genz-edit' },
  { label: 'FLOOR MIRRORS', sub: 'Aged Bronze', img: IMG.mirrorArch, link: '/collections/mirrors' },
  { label: 'BOUCLÉ CUSHIONS', sub: 'Soft Texture', img: IMG.cushionBold, link: '/collections/genz-edit' },
  { label: 'ROOM FRAGRANCE', sub: 'Amber Apothecary', img: IMG.fragrance, link: '/collections/rituals' },
];

const FILTER_TABS = [
  { id: 'all', label: 'All Curated' },
  { id: 'wall-art', label: 'Wall Art' },
  { id: 'mirrors', label: 'Mirrors' },
  { id: 'home-decor', label: 'Home Decor' },
  { id: 'genz-edit', label: 'Gen-Z Edit' },
  { id: 'dining', label: 'Dining & Bar' },
  { id: 'textiles', label: 'Textiles' },
];

export const HomePage: React.FC<HomePageProps> = ({ navigate, onQuickView }) => {
  const [products, setProducts] = useState<Product[]>(() => getCachedProducts());
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    setSeo({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: '/' });
    const load = () => getProducts().then((list) => setProducts(list));
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  const showcaseProducts = useMemo(() => {
    const active = products.filter((p) => p.active !== false);

    if (activeTab === 'all') return active.filter((p) => p.featured).slice(0, 8);
    if (activeTab === 'home-decor') {
      return active
        .filter((p) =>
          ['vases', 'lanterns', 'candles', 'sculptures', 'lighting', 'rituals', 'home-decor'].includes(p.category)
        )
        .slice(0, 8);
    }
    if (activeTab === 'dining') {
      return active
        .filter((p) =>
          ['dining', 'glassware', 'tea-coffee', 'table-linen'].includes(p.category)
        )
        .slice(0, 8);
    }
    if (activeTab === 'genz-edit') {
      return active
        .filter((p) => p.category === 'genz-edit' || p.tags?.includes('genz-edit'))
        .slice(0, 8);
    }
    return active.filter((p) => p.category === activeTab || p.tags?.includes(activeTab)).slice(0, 8);
  }, [products, activeTab]);

  const wallArtAndMirrors = useMemo(
    () => products.filter((p) => p.active !== false && ['wall-art', 'mirrors'].includes(p.category)).slice(0, 6),
    [products]
  );

  const diningSelection = useMemo(
    () => products.filter((p) => p.active !== false && ['dining', 'glassware', 'tea-coffee'].includes(p.category)).slice(0, 6),
    [products]
  );

  const furnitureSelection = useMemo(
    () => products.filter((p) => p.active !== false && p.category === 'furniture').slice(0, 6),
    [products]
  );

  const maisonSelection = useMemo(
    () =>
      products
        .filter((p) => p.active !== false && p.collections?.includes('maison-collection') && p.category !== 'furniture')
        .slice(0, 6),
    [products]
  );

  const heritageSelection = useMemo(
    () => products.filter((p) => p.active !== false && p.collections?.includes('heritage-edit')).slice(0, 6),
    [products]
  );

  const lightingSelection = useMemo(
    () => products.filter((p) => p.active !== false && p.category === 'lighting').slice(0, 6),
    [products]
  );

  const bedroomSelection = useMemo(
    () =>
      products
        .filter((p) => p.active !== false && p.collections?.includes('bedroom') && !['furniture', 'lighting'].includes(p.category))
        .slice(0, 6),
    [products]
  );

  const giftingSelection = useMemo(() => {
    const active = products.filter((p) => p.active !== false);
    const primary = active.filter((p) => ['gifting', 'corporate-gifting', 'festive-gifting'].includes(p.category));
    const seen = new Set(primary.map((x) => x.id));
    const tagged = active.filter((p) => !seen.has(p.id) && (p.tags?.includes('gifting') || p.collections?.includes('gifting')));
    const combined = [...primary, ...tagged];
    const combinedIds = new Set(combined.map((x) => x.id));
    if (combined.length < 4) {
      const extras = active.filter(
        (p) => !combinedIds.has(p.id) && ['candles', 'lanterns', 'tea-coffee', 'sculptures'].includes(p.category)
      );
      combined.push(...extras);
    }
    return combined.slice(0, 4);
  }, [products]);

  // Single-row curated showcase right under the hero slider (mix of real Home Decor, Lighting & Dining PDF products)
  const heroRowProducts = useMemo(() => {
    const active = products.filter((p) => p.active !== false);
    const pickIds = ['dc-hd-08', 'dc-lt-05', 'dc-dn-16', 'dc-dn-22'];
    const picked = pickIds
      .map((id) => active.find((p) => p.id === id))
      .filter((x): x is Product => Boolean(x));
    if (picked.length >= 4) return picked;
    const seen = new Set(picked.map((x) => x.id));
    for (const candidate of active) {
      if (picked.length >= 4) break;
      if (!seen.has(candidate.id)) {
        picked.push(candidate);
        seen.add(candidate.id);
      }
    }
    return picked.slice(0, 4);
  }, [products]);

  return (
    <div className="decorea-plaid-bg text-[#0D1B2A]">
      {/* 1. Full-Bleed Architectural Hero Carousel */}
      <HeroBanner navigate={navigate} />

      {/* 1b. Single-Line Featured Product Strip + Shop Now */}
      {heroRowProducts.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 pt-8 sm:pt-12 pb-6 sm:pb-10">
          <ScrollReveal className="text-center mb-6 sm:mb-8" y={14}>
            <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#7A4F16] font-bold">Bestsellers</p>
            <h2 className="text-2xl sm:text-4xl font-semibold text-[#0D1B2A] mt-1">
              Curated Favorites for Your Home
            </h2>
          </ScrollReveal>
          <ScrollReveal y={44}>
            <div className="decorea-h-scroll flex gap-3.5 sm:gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0">
              {heroRowProducts.map((p) => (
                <div key={p.id} className="shrink-0 w-[235px] sm:w-[260px] lg:w-auto h-full">
                  <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
                </div>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal className="mt-7 sm:mt-9 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {/* 2. Asymmetric Bento Category Showcase (Left Hero Card + 2 Stacked Right Cards) */}
      <ScrollReveal y={20}>
      <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 pt-2 sm:pt-4 pb-14 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Left Large Card: Showpieces & Vases */}
          <button
            type="button"
            onClick={() => navigate('/collections/vases')}
            className="decorea-card-elevate lg:col-span-7 relative min-h-[340px] sm:min-h-[460px] rounded-2xl sm:rounded-[24px] overflow-hidden bg-[#EFE3D2] border border-[#E2D3BC] grid grid-cols-12 text-left cursor-pointer group"
          >
            <div className="col-span-6 sm:col-span-5 p-5 sm:p-11 flex flex-col justify-between items-center sm:items-start text-center sm:text-left relative z-10">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9C6823] mb-2">
                  Atelier Objects
                </p>
                <h2 className="font-serif italic text-2xl sm:text-5xl font-medium text-[#0D1B2A] leading-[1.1]">
                  Showpieces &amp; <br />Vases
                </h2>
              </div>
              <span className="w-[126px] sm:w-[148px] h-[42px] sm:h-[46px] whitespace-nowrap inline-flex items-center justify-center rounded-xl bg-[#0D1B2A] group-hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase shadow-[0_8px_18px_-8px_rgba(13,27,42,0.35)] transition-all duration-250 group-hover:-translate-y-0.5">
                Shop Now
              </span>
            </div>
            <div className="col-span-6 sm:col-span-7 relative overflow-hidden bg-white">
              <img
                src="/decor/img-24.jpg"
                alt="Showpieces and Vases"
                className="w-full h-full object-contain p-4 object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>

          {/* Right Column: 2 Stacked Horizontal Cards */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
            {/* Top Right: Lamps & Lighting */}
            <button
              type="button"
              onClick={() => navigate('/collections/lighting')}
              className="decorea-card-elevate flex-1 min-h-[190px] sm:min-h-[220px] rounded-2xl sm:rounded-[24px] overflow-hidden bg-[#EDE5CF] border border-[#E0D5B8] grid grid-cols-12 text-left cursor-pointer group"
            >
              <div className="col-span-6 p-5 sm:p-8 flex flex-col justify-between items-center sm:items-start text-center sm:text-left relative z-10">
                <div>
                  <p className="text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#9C6823] mb-1.5">
                    Warm Glow
                  </p>
                  <h3 className="font-serif italic text-xl sm:text-[30px] font-medium text-[#0D1B2A] leading-tight">
                    Lamps &amp; Lighting
                  </h3>
                </div>
                <span className="w-[126px] sm:w-[148px] h-[42px] sm:h-[46px] whitespace-nowrap inline-flex items-center justify-center rounded-xl bg-[#0D1B2A] group-hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase shadow-[0_6px_14px_-6px_rgba(13,27,42,0.3)] transition-all duration-250 group-hover:-translate-y-0.5">
                  Shop Now
                </span>
              </div>
              <div className="col-span-6 relative overflow-hidden bg-white">
                <img
                  src="/lighting/dc-lt-05-1.jpg"
                  alt="Lamps and Lighting"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            {/* Bottom Right: Dining & Serveware */}
            <button
              type="button"
              onClick={() => navigate('/collections/dining')}
              className="decorea-card-elevate flex-1 min-h-[190px] sm:min-h-[220px] rounded-2xl sm:rounded-[24px] overflow-hidden bg-[#F1DFD2] border border-[#E3CFC0] grid grid-cols-12 text-left cursor-pointer group"
            >
              <div className="col-span-6 p-5 sm:p-8 flex flex-col justify-between items-center sm:items-start text-center sm:text-left relative z-10">
                <div>
                  <p className="text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#9C6823] mb-1.5">
                    Tableware
                  </p>
                  <h3 className="font-serif italic text-xl sm:text-[30px] font-medium text-[#0D1B2A] leading-tight">
                    Dining &amp; Cups
                  </h3>
                </div>
                <span className="w-[126px] sm:w-[148px] h-[42px] sm:h-[46px] whitespace-nowrap inline-flex items-center justify-center rounded-xl bg-[#0D1B2A] group-hover:bg-[#9C6823] text-[#FAF0E2] text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase shadow-[0_6px_14px_-6px_rgba(13,27,42,0.3)] transition-all duration-250 group-hover:-translate-y-0.5">
                  Shop Now
                </span>
              </div>
              <div className="col-span-6 relative overflow-hidden bg-white">
                <img
                  src="/dining/dc-dn-16-1.jpg"
                  alt="Dining and Cups"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 4. Dramatic Midnight Navy Wall Art & Mirrors Feature Band (Rounded Container) */}
      <ScrollReveal y={22}>
      <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 pb-10 sm:pb-16">
        <div className="rounded-3xl overflow-hidden bg-[#0D1B2A] text-[#FAF0E2] grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_24px_50px_-24px_rgba(13,27,42,0.35)]">
          <div className="lg:col-span-6 p-8 sm:p-14 lg:p-16 space-y-5">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#E5CAA0] font-semibold">
              Wall Art &amp; Mirrors
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold leading-[1.1] text-[#FAF0E2]">
              Art for Living Walls
            </h2>
            <p className="text-[15px] text-[#FAF0E2] leading-relaxed max-w-md">
              Framed wall art sets, textured 3D canvases, sculpted figurines, and brass mirrors — built to bring real character to bare walls.
            </p>
            <div className="pt-3 flex flex-wrap justify-center lg:justify-start gap-3">
              <button type="button" onClick={() => navigate('/collections/wall-art')} className="w-[180px] h-[46px] whitespace-nowrap pill-btn-brass cursor-pointer">
                Discover Wall Art
              </button>
              <button
                type="button"
                onClick={() => navigate('/collections/mirrors')}
                className="w-[180px] h-[46px] whitespace-nowrap rounded-xl border border-[#E5CAA0]/60 hover:border-[#E5CAA0] text-[#FAF0E2] text-[12px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                Explore Mirrors
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 relative h-[360px] lg:h-[480px] p-4 sm:p-6">
            <div className="w-full h-full rounded-2xl overflow-hidden">
              <img src={IMG.artPainting} alt="Wall Art Gallery" loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* 5. Wall Art & Mirrors 3-Column Product Showcase */}
      {wallArtAndMirrors.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-22">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12" y={14}>
            <div>
              <p className="text-[10.5px] tracking-[0.24em] uppercase text-[#7A4F16] font-bold">Framed Art &amp; Reflections</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#0D1B2A] font-semibold mt-1.5">
                Wall Art &amp; <span className="italic">Mirrors</span>
              </h2>
            </div>
            <button type="button" onClick={() => navigate('/collections/wall-art')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
              View All Wall Art
            </button>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {wallArtAndMirrors.map((p, idx) => (
              <ScrollCardItem key={p.id} index={idx}>
                <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
              </ScrollCardItem>
            ))}
          </div>
          <ScrollReveal className="mt-10 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/collections/wall-art')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {/* 6. Architectural Craftsmanship Pull-Quote Band (Woven Jute Texture) */}
      <section className="decorea-jute-band border-y border-[#B89B74] py-14 sm:py-20 px-4 sm:px-6">
        <ScrollReveal y={18} className="max-w-3xl mx-auto text-center bg-[#FAF0E2]/95 backdrop-blur-xs rounded-3xl px-6 sm:px-12 py-10 sm:py-14 border border-[#DFD1BC]/90 shadow-[0_24px_50px_-24px_rgba(13,27,42,0.45)]">
          <p className="text-[10.5px] tracking-[0.28em] uppercase text-[#7A4F16] font-bold mb-4">
            Why DeCorea
          </p>
          <blockquote className="font-serif italic font-medium text-2xl sm:text-[34px] text-[#0D1B2A] leading-snug">
            &ldquo;A good room doesn&rsquo;t need more things — just honest materials, warm light, and pieces you love living with.&rdquo;
          </blockquote>
          <div className="decorea-rule mt-6 text-[10.5px] tracking-[0.24em] uppercase text-[#3F362C] font-semibold">
            Pan-India Delivery · Handpicked Collections
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Oval / Pill-Shaped Category Strip (matching user's reference image!) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <ScrollReveal className="text-center mb-10 sm:mb-12" y={14}>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#0D1B2A]">
            Shop by Category
          </h2>
          <p className="text-sm text-[#3F362C] font-medium mt-2">Explore curated decor, lighting, dining, and wall accents</p>
        </ScrollReveal>
        <ScrollReveal y={40}>
          <div className="decorea-h-scroll flex gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:pb-0">
            {OVAL_CATEGORIES.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => navigate(item.link)}
                className="group shrink-0 w-[160px] sm:w-[190px] lg:w-auto flex flex-col items-center text-center cursor-pointer focus:outline-none"
              >
                <div className="w-full aspect-[3/3.65] overflow-hidden rounded-full bg-[#EDE0CC] shadow-[0_10px_24px_-16px_rgba(13,27,42,0.28)] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_18px_36px_-18px_rgba(13,27,42,0.34)]">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <span className="mt-3.5 text-[14px] sm:text-[15px] font-medium text-[#0D1B2A] group-hover:text-[#9C6823] transition-colors">
                  {item.title}
                </span>
                <span className="text-[12.5px] text-[#6C6052]">
                  <span className="italic">by</span>{' '}
                  <span className="font-semibold text-[#0D1B2A]">{item.by}</span>
                </span>
              </button>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 8. Gen-Z Edit — Architectural Arched Portrait Cards */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-22">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12" y={14}>
          <div>
            <p className="text-[10.5px] tracking-[0.24em] uppercase text-[#7A4F16] font-bold">Trending Now</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0D1B2A] font-semibold mt-1.5">
              The <span className="italic">Gen-Z Edit</span> &amp; Modern Picks
            </h2>
          </div>
          <button type="button" onClick={() => navigate('/collections/genz-edit')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
            Shop Gen-Z Edit
          </button>
        </ScrollReveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {GENZ_AND_MIRRORS_STRIP.map((item, idx) => (
            <ScrollCardItem key={item.label} index={idx}>
            <button
              type="button"
              onClick={() => navigate(item.link)}
              className="group w-full text-center cursor-pointer focus:outline-none"
            >
              <div className="aspect-[3/3.8] w-full overflow-hidden rounded-t-full border border-[#D4BA92]/70 p-2 bg-[#FAF7F1] transition-all duration-500 group-hover:border-[#1C2A3A] group-hover:shadow-[0_22px_40px_-22px_rgba(28,42,58,0.28)]">
                <div className="w-full h-full overflow-hidden rounded-t-full bg-[#E8E0D1]">
                  <img src={item.img} alt={item.label} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]" />
                </div>
              </div>
              <p className="font-serif italic text-[15px] text-[#A67C46] mt-4">{item.sub}</p>
              <span className="decorea-link-underline mt-1">{item.label}</span>
            </button>
            </ScrollCardItem>
          ))}
        </div>
      </section>

      {/* 9. Tabbed Master Collection Showcase (Soft Translucent Cream Band over Plaid) */}
      <section className="bg-[#F2E5D2]/82 backdrop-blur-[1px] border-y border-[#DFD1BC] py-16 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12">
          <ScrollReveal className="text-center max-w-2xl mx-auto" y={14}>
            <div className="decorea-rule text-[10.5px] tracking-[0.26em] uppercase text-[#7A4F16] font-bold">
              Featured Picks
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0D1B2A] font-semibold mt-2.5">
              Best of <span className="italic">DeCorea</span>
            </h2>
          </ScrollReveal>

          <div className="mt-9 mb-12 flex flex-wrap items-center justify-center gap-5 sm:gap-8 border-b border-[#CFC4B0] pb-3">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-3 -mb-[13px] text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                    active ? 'text-[#1C2A3A] border-b-2 border-[#A67C46]' : 'text-[#5C5145] hover:text-[#1C2A3A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {showcaseProducts.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-3xl border border-[#DFD1BC] bg-[#FDF7EE]">
              <p className="font-serif text-2xl text-[#0D1B2A]">No products here</p>
              <p className="text-xs text-[#6C6052] mt-2">
                New DeCorea pieces for this category are coming soon.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold transition-colors cursor-pointer"
              >
                View Available Products
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 gap-3.5 sm:gap-5 ${
                showcaseProducts.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {showcaseProducts.map((p, idx) => (
                <ScrollCardItem key={`${activeTab}-${p.id}`} index={idx}>
                  <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
                </ScrollCardItem>
              ))}
            </div>
          )}

          <ScrollReveal className="mt-12 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate(activeTab === 'all' ? '/collections' : `/collections/${activeTab}`)}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* 10. Dining & Bar Highlights */}
      <section className="cv-auto max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 py-16 sm:py-22">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12" y={14}>
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Heirloom Tableware</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
              Dining &amp; Bar <span className="italic">Highlights</span>
            </h2>
          </div>
          <button type="button" onClick={() => navigate('/collections/dining')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
            Explore Dining
          </button>
        </ScrollReveal>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {diningSelection.map((p, idx) => (
            <ScrollCardItem key={p.id} index={idx}>
              <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
            </ScrollCardItem>
          ))}
        </div>
        <ScrollReveal className="mt-10 text-center" y={10}>
          <button
            type="button"
            onClick={() => navigate('/collections/dining')}
            className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span>Shop Now</span>
            <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
          </button>
        </ScrollReveal>
      </section>

      {/* 10b. Furniture Collection (Extended Catalogue) */}
      {furnitureSelection.length > 0 && (
        <section className="cv-auto bg-[#F2E5D2]/82 backdrop-blur-[1px] border-y border-[#DFD1BC] py-16 sm:py-22">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12" y={14}>
              <div>
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Architectural Seating &amp; Beds</p>
                <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                  Furniture <span className="italic">Collection</span>
                </h2>
              </div>
              <button type="button" onClick={() => navigate('/collections/furniture')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
                Shop All Furniture
              </button>
            </ScrollReveal>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {furnitureSelection.map((p, idx) => (
                <ScrollCardItem key={p.id} index={idx}>
                  <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
                </ScrollCardItem>
              ))}
            </div>
            <ScrollReveal className="mt-10 text-center" y={10}>
              <button
                type="button"
                onClick={() => navigate('/collections/furniture')}
                className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Shop Now</span>
                <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
              </button>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 10c. The Maison Collection & The Heritage Edit */}
      {maisonSelection.length > 0 && (
        <section className="cv-auto max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 py-16 sm:py-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10" y={14}>
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Signature Edit</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                The <span className="italic">Maison</span> Collection
              </h2>
            </div>
            <button type="button" onClick={() => navigate('/collections/maison-collection')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
              Explore Maison
            </button>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {maisonSelection.map((p, idx) => (
              <ScrollCardItem key={p.id} index={idx}>
                <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
              </ScrollCardItem>
            ))}
          </div>
          <ScrollReveal className="mt-10 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/collections/maison-collection')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {heritageSelection.length > 0 && (
        <section className="cv-auto max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 pb-16 sm:pb-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10" y={14}>
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Indian Craftsmanship</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                The <span className="italic">Heritage</span> Edit
              </h2>
            </div>
            <button type="button" onClick={() => navigate('/collections/heritage-edit')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
              Explore Heritage
            </button>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {heritageSelection.map((p, idx) => (
              <ScrollCardItem key={p.id} index={idx}>
                <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
              </ScrollCardItem>
            ))}
          </div>
          <ScrollReveal className="mt-10 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/collections/heritage-edit')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {/* 10d. Lighting Collection */}
      {lightingSelection.length > 0 && (
        <section className="cv-auto bg-[#F2E5D2]/82 backdrop-blur-[1px] border-y border-[#DFD1BC] py-16 sm:py-22">
          <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12" y={14}>
              <div>
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Ambient Architecture</p>
                <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                  Lighting <span className="italic">Collection</span>
                </h2>
              </div>
              <button type="button" onClick={() => navigate('/collections/lighting')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
                Shop Lighting
              </button>
            </ScrollReveal>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {lightingSelection.map((p, idx) => (
                <ScrollCardItem key={p.id} index={idx}>
                  <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
                </ScrollCardItem>
              ))}
            </div>
            <ScrollReveal className="mt-10 text-center" y={10}>
              <button
                type="button"
                onClick={() => navigate('/collections/lighting')}
                className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Shop Now</span>
                <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
              </button>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 10e. Bedroom Essentials & Curated Gifting */}
      {bedroomSelection.length > 0 && (
        <section className="cv-auto max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 py-16 sm:py-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10" y={14}>
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Rest &amp; Sanctuary</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                Bedroom <span className="italic">Essentials</span>
              </h2>
            </div>
            <button type="button" onClick={() => navigate('/collections/bedroom')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
              Shop Bedroom
            </button>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {bedroomSelection.map((p, idx) => (
              <ScrollCardItem key={p.id} index={idx}>
                <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
              </ScrollCardItem>
            ))}
          </div>
          <ScrollReveal className="mt-10 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/collections/bedroom')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {giftingSelection.length > 0 && (
        <section className="cv-auto max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 pb-16 sm:pb-20">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10" y={14}>
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#A67C46] font-medium">Bespoke Presentation</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#1C2A3A] mt-1.5">
                Curated <span className="italic">Gifting</span>
              </h2>
            </div>
            <button type="button" onClick={() => navigate('/gifting')} className="decorea-link-underline self-start sm:self-auto cursor-pointer">
              Explore Gifting
            </button>
          </ScrollReveal>
          <div
            className={`grid grid-cols-2 gap-3.5 sm:gap-5 ${
              giftingSelection.length >= 4
                ? 'lg:grid-cols-4'
                : giftingSelection.length === 3
                ? 'lg:grid-cols-3'
                : 'lg:grid-cols-2'
            }`}
          >
            {giftingSelection.map((p, idx) => (
              <ScrollCardItem key={p.id} index={idx}>
                <ProductCard product={p} navigate={navigate} onQuickView={onQuickView} />
              </ScrollCardItem>
            ))}
          </div>
          <ScrollReveal className="mt-10 text-center" y={10}>
            <button
              type="button"
              onClick={() => navigate('/gifting')}
              className="pill-btn-dark !rounded-full min-w-[180px] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Shop Now</span>
              <i className="fa-solid fa-arrow-right text-[11px]" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </section>
      )}

      {/* 11. Split Editorial Banner: Living Sanctuary (Rounded Container) */}
      <ScrollReveal y={22}>
      <section className="cv-auto max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 pb-16 sm:pb-24">
        <div className="rounded-3xl overflow-hidden bg-[#0D1B2A] shadow-[0_24px_50px_-24px_rgba(13,27,42,0.35)] grid grid-cols-1 lg:grid-cols-2 min-h-[440px]">
          <div className="relative h-[340px] lg:h-auto overflow-hidden">
            <img src={IMG.linenCushion} alt="Belgian linen cushions" loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col justify-center px-8 sm:px-14 lg:px-16 py-12 text-[#FAF0E2]">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#E5CAA0] font-semibold">Home Textiles</p>
            <h2 className="text-3xl sm:text-5xl font-semibold leading-[1.12] mt-3 text-[#FAF0E2]">
              Soft Layers for Everyday Living
            </h2>
            <p className="text-[15px] text-[#FAF0E2] mt-5 max-w-md leading-relaxed">
              Blackout &amp; sheer curtains, handwoven jute rugs, printed table runners, and embroidered cushion covers ready to refresh any room.
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3 items-center">
              <button type="button" onClick={() => navigate('/collections/textiles')} className="w-[180px] h-[46px] whitespace-nowrap pill-btn-brass cursor-pointer">
                Explore Textiles
              </button>
              <button type="button" onClick={() => navigate('/collections/rugs')} className="w-[180px] h-[46px] whitespace-nowrap rounded-xl border border-[#E5CAA0]/60 hover:border-[#E5CAA0] text-[#FAF0E2] text-[12px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer">
                Shop Rugs
              </button>
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
};
