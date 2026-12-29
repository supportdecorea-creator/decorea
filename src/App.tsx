import React, { useState, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { StoreSettingsProvider } from './context/StoreSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CurrencyProvider } from './context/CurrencyContext';

import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { WhatsAppFloat } from './components/common/WhatsAppFloat';
import { CartDrawer } from './components/cart/CartDrawer';
import { useBackClose } from './hooks/useBackClose';
import { AuthModal } from './components/common/AuthModal';
import { QuickViewModal } from './components/common/QuickViewModal';
import { ScrollProgressBar, DECOREA_EASE } from './components/common/ScrollReveal';

import { HomePage } from './components/storefront/HomePage';
import { Product } from './types';

const StoreLocatorPage = lazy(() => import('./components/pages/StoreLocatorPage').then((m) => ({ default: m.StoreLocatorPage })));
const ProductListingPage = lazy(() => import('./components/catalogue/ProductListingPage').then((m) => ({ default: m.ProductListingPage })));
const ProductDetailPage = lazy(() => import('./components/product/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const CheckoutPage = lazy(() => import('./components/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrderSuccess = lazy(() => import('./components/order/OrderSuccess').then((m) => ({ default: m.OrderSuccess })));
const UserProfilePage = lazy(() => import('./components/account/UserProfilePage').then((m) => ({ default: m.UserProfilePage })));
const WishlistPage = lazy(() => import('./components/pages/WishlistPage').then((m) => ({ default: m.WishlistPage })));
const ProjectsPage = lazy(() => import('./components/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const BlogPage = lazy(() => import('./components/pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const DeCoreaPanelPage = lazy(() => import('./components/admin/DeCoreaPanelPage').then((m) => ({ default: m.DeCoreaPanelPage })));
const AboutUsPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.AboutUsPage })));
const ContactUsPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.ContactUsPage })));
const ReviewsPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.ReviewsPage })));
const CareGuidePage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.CareGuidePage })));
const ShippingPolicyPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.ShippingPolicyPage })));
const TermsAndConditionsPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.TermsAndConditionsPage })));
const PrivacyPolicyPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.PrivacyPolicyPage })));
const RefundPolicyPage = lazy(() => import('./components/pages/StaticPages').then((m) => ({ default: m.RefundPolicyPage })));

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  useBackClose(!!quickViewProduct, () => setQuickViewProduct(null));

  const navigate = (path: string) => {
    if (window.history.state?.b4pOverlay) window.history.replaceState({}, '', path);
    else window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Prefetch the two most-visited storefront routes during browser idle time for instant clicks
  useEffect(() => {
    const idle = (window as any).requestIdleCallback || ((cb: () => void) => window.setTimeout(cb, 1800));
    const handle = idle(() => {
      void import('./components/catalogue/ProductListingPage');
      void import('./components/product/ProductDetailPage');
    });
    return () => {
      if ((window as any).cancelIdleCallback) (window as any).cancelIdleCallback(handle);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const renderCurrentView = () => {
    // Normalize path: strip query/hash and trailing slash (except root '/')
    const rawPath = (currentPath || '/').split('?')[0].split('#')[0];
    const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, '').toLowerCase() : '/';

    // Private Admin Control Panel — ONLY accessible at /decoreapanel (requires ID & Password)
    if (path === '/decoreapanel' || path.startsWith('/decoreapanel/')) {
      return <DeCoreaPanelPage navigate={navigate} />;
    }

    if (path === '/' || path === '') {
      return <HomePage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    // Care guide & legacy care routes
    if (path === '/care-guide' || path === '/plants/plant-care' || path === '/faqs' || path === '/faq') {
      return <CareGuidePage navigate={navigate} />;
    }

    // Shop / Collections (including safe redirects from legacy /plants paths)
    if (path === '/collections' || path === '/shop' || path === '/plants' || path === '/plants/combos') {
      return (
        <ProductListingPage
          initialCategorySlug="all"
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path.startsWith('/plants/')) {
      const slug = path.replace('/plants/', '').split('/')[0];
      return (
        <ProductListingPage
          initialCategorySlug={slug === 'combos' ? 'all' : slug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path.startsWith('/collections/')) {
      const categorySlug = path.replace('/collections/', '').split('/')[0];
      return (
        <ProductListingPage
          initialCategorySlug={categorySlug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path === '/gifting' || path.startsWith('/gifting/')) {
      const sub = path.replace('/gifting', '').replace(/^\//, '').split('/')[0];
      return (
        <ProductListingPage
          initialCategorySlug={sub ? `${sub}-gifting` : 'gifting'}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path.startsWith('/product/')) {
      const productSlug = rawPath.replace(/^\/product\//i, '').split('/')[0];
      return (
        <ProductDetailPage
          slug={productSlug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path === '/checkout' || path.startsWith('/checkout/')) {
      return <CheckoutPage navigate={navigate} />;
    }

    if (path.startsWith('/order-success/')) {
      const orderNumber = rawPath.replace(/^\/order-success\//i, '').split('/')[0];
      return <OrderSuccess orderNumber={orderNumber} navigate={navigate} />;
    }

    if (path === '/track' || path.startsWith('/track-order') || path.startsWith('/orders') || path.startsWith('/account/orders')) {
      return <UserProfilePage initialTab="track-order" navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/wishlist' || path === '/saved' || path === '/account/wishlist') {
      return <WishlistPage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/profile' || path.startsWith('/profile/') || path === '/account' || path.startsWith('/account/')) {
      return <UserProfilePage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/blog' || path.startsWith('/blog/') || path === '/journal' || path.startsWith('/journal/')) {
      return <BlogPage navigate={navigate} />;
    }

    if (path === '/projects' || path.startsWith('/projects/')) {
      return <ProjectsPage navigate={navigate} />;
    }

    if (path === '/store-locator' || path === '/locate-store' || path === '/showrooms' || path === '/locations') {
      return <StoreLocatorPage navigate={navigate} />;
    }

    if (path === '/about' || path === '/about-us') return <AboutUsPage />;
    if (path === '/contact' || path === '/contact-us') return <ContactUsPage />;
    if (path === '/reviews') return <ReviewsPage navigate={navigate} />;
    if (path === '/shipping-policy' || path === '/shipping') return <ShippingPolicyPage navigate={navigate} />;
    if (path === '/terms' || path === '/terms-and-conditions' || path === '/terms-of-service') return <TermsAndConditionsPage navigate={navigate} />;
    if (path === '/privacy' || path === '/privacy-policy') return <PrivacyPolicyPage navigate={navigate} />;
    if (path === '/refund-policy' || path === '/returns' || path === '/returns-and-refunds' || path === '/warranty') return <RefundPolicyPage navigate={navigate} />;

    // Clean 404 Page (never exposes private routes or silently fails)
    return (
      <section className="min-h-[65vh] bg-[#FAF0E2] flex flex-col items-center justify-center text-center px-6 py-20">
        <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#9C6823]">404 · Page Not Found</p>
        <h1 className="text-3xl sm:text-5xl font-semibold text-[#0D1B2A] mt-3">
          We couldn&rsquo;t find that page
        </h1>
        <p className="text-sm text-[#5C5145] max-w-md mt-3 leading-relaxed">
          The link you followed may be broken or moved. Explore our curated collections below.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="pill-btn-dark !rounded-full min-w-[160px] cursor-pointer"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="pill-btn-light !rounded-full min-w-[160px] cursor-pointer"
          >
            Browse Collections
          </button>
        </div>
      </section>
    );
  };

  const isPanelRoute = currentPath === '/decoreapanel' || currentPath.startsWith('/decoreapanel/');

  return (
    <MotionConfig reducedMotion="user">
    <StoreSettingsProvider>
      <CurrencyProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <div className="min-h-screen flex flex-col bg-[#FAF0E2] text-[#0D1B2A] font-sans selection:bg-[#0D1B2A] selection:text-[#FAF0E2]">
                {!isPanelRoute && <ScrollProgressBar />}
                {!isPanelRoute && <Navbar currentPath={currentPath} navigate={navigate} />}

                <main className="flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPath}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: DECOREA_EASE }}
                    >
                      <Suspense
                        fallback={
                          <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF0E2]" aria-busy="true">
                            <span className="w-7 h-7 rounded-full border-2 border-[#0D1B2A]/20 border-t-[#0D1B2A] animate-spin" />
                          </div>
                        }
                      >
                        {renderCurrentView()}
                      </Suspense>
                    </motion.div>
                  </AnimatePresence>
                </main>

                {!isPanelRoute && <Footer navigate={navigate} />}
                {!isPanelRoute && <WhatsAppFloat />}
                {!isPanelRoute && <CartDrawer navigate={navigate} />}
                <AuthModal />
                <QuickViewModal
                  product={quickViewProduct}
                  onClose={() => setQuickViewProduct(null)}
                  navigate={navigate}
                />
              </div>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </CurrencyProvider>
    </StoreSettingsProvider>
    </MotionConfig>
  );
}
