import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IMG } from '../../data/decoreaCatalogue';

interface HeroBannerProps {
  navigate: (path: string) => void;
}

interface Slide {
  src: string;
  eyebrow: string;
  italicTitle: string;
  capsTitle: string;
  subtitle: string;
  cta: string;
  link: string;
}

const SLIDES: Slide[] = [
  {
    src: IMG.heroDining,
    eyebrow: 'Dining & Tableware',
    italicTitle: 'Set the',
    capsTitle: 'TABLE RIGHT',
    subtitle: 'Dinner sets, serving platters, glassware, and table runners built for everyday meals and dinner hosting.',
    cta: 'EXPLORE DINING',
    link: '/collections/dining',
  },
  {
    src: IMG.artGallery,
    eyebrow: 'Wall Art, Sculptures & Mirrors',
    italicTitle: 'Curated',
    capsTitle: 'WALL ART',
    subtitle: 'Framed art sets, textured 3D canvases, sculpted figurines, and brass mirrors ready to hang.',
    cta: 'DISCOVER GALLERY',
    link: '/collections/wall-art',
  },
  {
    src: IMG.heroLiving,
    eyebrow: 'DeCorea Home Collection',
    italicTitle: 'Calm,',
    capsTitle: 'MODERN LIVING',
    subtitle: 'Warm lighting, home decor accents, curtains, rugs, and cushions chosen to fit real Indian homes.',
    cta: 'SHOP HOME DECOR',
    link: '/collections/home-decor',
  },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({ navigate }) => {
  const [index, setIndex] = useState(0);
  const count = SLIDES.length;
  const touchStartX = React.useRef<number | null>(null);

  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (!document.hidden) next();
    }, 7500);
    return () => window.clearInterval(t);
  }, [next]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) next();
      else prev();
    }
  };

  return (
    <section
      className="bg-[#FAF0E2] px-2.5 sm:px-5 lg:px-8 pt-2.5 sm:pt-3 pb-4 sm:pb-7"
      aria-roledescription="carousel"
      aria-label="Featured Collections"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mx-auto max-w-[1400px] h-[60vh] min-h-[420px] sm:h-[66vh] sm:min-h-[500px] max-h-[700px] overflow-hidden rounded-2xl sm:rounded-[28px] bg-[#0D1B2A] shadow-[0_24px_52px_-26px_rgba(13,27,42,0.4)] group touch-pan-y"
      >
        {SLIDES.map((slide, i) => (
          <div
            key={slide.capsTitle}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              i === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.src}
              alt={`${slide.italicTitle} ${slide.capsTitle}`}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding={i === 0 ? 'sync' : 'async'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#070D15]/55 via-[#070D15]/48 to-[#070D15]/70" />

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#F5DFB8] mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                {slide.eyebrow}
              </p>
              <h1 className="text-white drop-shadow-[0_6px_26px_rgba(0,0,0,0.65)]">
                <span className="block font-serif italic font-normal text-4xl sm:text-6xl lg:text-[68px] leading-none text-[#F7E5C4]">
                  {slide.italicTitle}
                </span>
                <span className="block font-display font-semibold text-3xl sm:text-5xl lg:text-[58px] tracking-[0.2em] uppercase mt-2 text-white">
                  {slide.capsTitle}
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-sm sm:text-[15.5px] text-[#FAF0E2] font-normal leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                {slide.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate(slide.link)}
                  className="w-[162px] sm:w-[200px] h-[46px] sm:h-[50px] whitespace-nowrap rounded-xl bg-[#FAF0E2] hover:bg-[#9C6823] text-[#0D1B2A] hover:text-[#FAF0E2] text-[11px] sm:text-[12px] font-semibold tracking-[0.08em] uppercase shadow-[0_12px_28px_-8px_rgba(7,13,21,0.45)] transition-all duration-250 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{slide.cta}</span>
                  <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/collections')}
                  className="w-[162px] sm:w-[200px] h-[46px] sm:h-[50px] whitespace-nowrap rounded-xl bg-[#0D1B2A]/60 backdrop-blur-xs hover:bg-[#0D1B2A] border border-[#E5CAA0]/80 text-[#FAF0E2] text-[11px] sm:text-[12px] font-semibold tracking-[0.08em] uppercase transition-all duration-250 hover:-translate-y-0.5 inline-flex items-center justify-center cursor-pointer"
                >
                  <span>View Catalog</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#1C2A3A]/45 backdrop-blur-xs text-white opacity-0 group-hover:opacity-100 hover:bg-[#A67C46] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2]" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#1C2A3A]/45 backdrop-blur-xs text-white opacity-0 group-hover:opacity-100 hover:bg-[#A67C46] transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 stroke-[2]" />
        </button>

        {/* Bottom Progress Bars */}
        <div className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
          {SLIDES.map((s, i) => (
            <button
              key={s.capsTitle}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-[3px] transition-all duration-500 cursor-pointer ${
                i === index ? 'w-12 bg-[#D4BA92]' : 'w-6 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
