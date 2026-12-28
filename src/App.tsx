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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const renderCurrentView = () => {
    const path = currentPath;

    // Private Admin Control Panel — ONLY accessible at /decoreapanel (requires ID & Password)
    if (path === '/decoreapanel' || path.startsWith('/decoreapanel/')) {
      return <DeCoreaPanelPage navigate={navigate} />;
    }

    if (path === '/' || path === '') {
      return <HomePage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/collections' || path === '/collections/' || path.startsWith('/collections?') || path === '/plants' || path.startsWith('/plants/')) {
      const slug = path.startsWith('/plants/')
        ? path.replace('/plants/', '').split('/')[0].split('?')[0]
        : 'all';
      return (
        <ProductListingPage
          initialCategorySlug={slug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path.startsWith('/collections/')) {
      const categorySlug = path.replace('/collections/', '').split('/')[0].split('?')[0];
      return (
        <ProductListingPage
          initialCategorySlug={categorySlug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path === '/gifting' || path.startsWith('/gifting/')) {
      const sub = path.replace('/gifting', '').replace(/^\//, '').split('/')[0].split('?')[0];
      return (
        <ProductListingPage
          initialCategorySlug={sub ? `${sub}-gifting` : 'gifting'}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path.startsWith('/product/')) {
      const productSlug = path.replace('/product/', '').split('/')[0].split('?')[0];
      return (
        <ProductDetailPage
          slug={productSlug}
          navigate={navigate}
          onQuickView={setQuickViewProduct}
        />
      );
    }

    if (path === '/checkout' || path.startsWith('/checkout')) {
      return <CheckoutPage navigate={navigate} />;
    }

    if (path.startsWith('/order-success/')) {
      const orderNumber = path.replace('/order-success/', '').split('/')[0];
      return <OrderSuccess orderNumber={orderNumber} navigate={navigate} />;
    }

    if (path.startsWith('/track-order') || path.startsWith('/orders') || path.startsWith('/account/orders')) {
      return <UserProfilePage initialTab="track-order" navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/profile' || path.startsWith('/profile') || path === '/account' || path.startsWith('/account')) {
      return <UserProfilePage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/wishlist' || path.startsWith('/wishlist')) {
      return <WishlistPage navigate={navigate} onQuickView={setQuickViewProduct} />;
    }

    if (path === '/blog' || path.startsWith('/blog')) {
      return <BlogPage navigate={navigate} />;
    }

    if (path === '/projects' || path.startsWith('/projects')) {
      return <ProjectsPage navigate={navigate} />;
    }

    if (path === '/store-locator' || path === '/locate-store') {
      return <StoreLocatorPage navigate={navigate} />;
    }

    if (path === '/about') return <AboutUsPage />;
    if (path === '/contact') return <ContactUsPage />;
    if (path === '/reviews') return <ReviewsPage navigate={navigate} />;
    if (path === '/shipping-policy' || path === '/shipping') return <ShippingPolicyPage navigate={navigate} />;
    if (path === '/terms' || path === '/terms-and-conditions') return <TermsAndConditionsPage navigate={navigate} />;
    if (path === '/privacy' || path === '/privacy-policy') return <PrivacyPolicyPage navigate={navigate} />;
    if (path === '/refund-policy' || path === '/returns') return <RefundPolicyPage navigate={navigate} />;

    return <HomePage navigate={navigate} onQuickView={setQuickViewProduct} />;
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
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.36, ease: DECOREA_EASE }}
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
