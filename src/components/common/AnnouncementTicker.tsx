import React, { useState } from 'react';
import { useStoreSettings } from '../../context/StoreSettingsContext';

interface AnnouncementTickerProps {
  navigate?: (path: string) => void;
}

/**
 * Smooth moving announcement bar in deep wordmark navy (#0D1B2A) & temple brass (#E5CAA0).
 * Uses Font Awesome icons exclusively.
 */
export const AnnouncementTicker: React.FC<AnnouncementTickerProps> = ({ navigate }) => {
  const { settings, homepageCMS } = useStoreSettings();
  const [paused, setPaused] = useState(false);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  if (settings.announcementBarActive === false) return null;

  const customLine = homepageCMS.announcementText || settings.announcementBarText;

  const ITEMS = [
    { icon: 'fa-solid fa-truck-fast', text: customLine || 'Complimentary insured shipping across India on all orders.', cta: 'Shop Now', link: '/collections' },
    { icon: 'fa-regular fa-image', text: 'New Wall Art & Mirrors Edit — Framed triptychs & aged brass mirrors.', cta: 'Explore Wall Art', link: '/collections/wall-art' },
    { icon: 'fa-solid fa-wand-magic-sparkles', text: 'Gen-Z Edit — Opal mushroom lamps, bouclé cushions & aesthetic barware.', cta: 'Shop Gen-Z Edit', link: '/collections/genz-edit' },
    { icon: 'fa-solid fa-tag', text: 'Use code WELCOME10 for 10% off your first DeCorea order.', cta: 'Explore Dining', link: '/collections/dining' },
    { icon: 'fa-solid fa-gift', text: 'Bespoke Housewarming Trunks & Corporate Gifting now open.', cta: 'Discover Gifting', link: '/gifting' },
  ];

  const handleLink = (e: React.MouseEvent, link: string) => {
    e.preventDefault();
    if (navigate) navigate(link);
    else {
      window.history.pushState({}, '', link);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const saved = JSON.parse(localStorage.getItem('decorea_newsletter') || '[]');
      saved.unshift({ email: email.trim(), ts: Date.now() });
      localStorage.setItem('decorea_newsletter', JSON.stringify(saved));
    } catch {
      /* ignore */
    }
    setSubscribed(true);
    setTimeout(() => {
      setNewsletterOpen(false);
      setSubscribed(false);
      setEmail('');
    }, 1600);
  };

  const loop = [...ITEMS, ...ITEMS];

  return (
    <>
      <div className="bg-[#0D1B2A] text-[#FAF0E2] h-8 sm:h-10 flex items-center text-[10.5px] sm:text-xs tracking-[0.04em] sm:tracking-[0.05em] relative z-40 overflow-hidden">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume announcements' : 'Pause announcements'}
          className="h-full px-2.5 sm:px-3.5 bg-[#0D1B2A] border-r border-white/10 text-[#E5CAA0] hover:text-white transition-colors shrink-0 z-10 cursor-pointer"
        >
          <i className={`fa-solid ${paused ? 'fa-play' : 'fa-pause'} text-[10px] sm:text-[11px]`} aria-hidden="true" />
        </button>

        <div className="flex-1 overflow-hidden relative">
          <div
            className="flex w-max items-center whitespace-nowrap will-change-transform"
            style={{
              animation: 'marquee 48s linear infinite',
              animationPlayState: paused ? 'paused' : 'running',
            }}
          >
            {loop.map((item, i) => (
              <div key={i} className="inline-flex items-center px-5 sm:px-8">
                <i className={`${item.icon} text-[#C49652] mr-2 sm:mr-2.5 text-[10px] sm:text-[11px]`} aria-hidden="true" />
                <span className="text-[#FAF0E2]/95 font-medium">{item.text}</span>
                <a
                  href={item.link}
                  onClick={(e) => handleLink(e, item.link)}
                  className="ml-2 underline underline-offset-4 text-[#E5CAA0] hover:text-white font-semibold transition-colors"
                >
                  {item.cta}
                </a>
                <i className="fa-solid fa-diamond text-[4px] sm:text-[5px] text-[#9C6823] ml-5 sm:ml-8" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNewsletterOpen(true)}
          className="hidden sm:inline-flex items-center gap-2 h-full px-5 bg-[#0D1B2A] border-l border-white/10 text-[10px] tracking-[0.18em] uppercase text-[#FAF0E2]/90 hover:text-[#E5CAA0] transition-colors shrink-0 font-semibold z-10 cursor-pointer"
        >
          <i className="fa-regular fa-envelope text-xs text-[#C49652]" aria-hidden="true" />
          <span>Be in the Know</span>
        </button>
      </div>

      {newsletterOpen && (
        <div
          className="fixed inset-0 z-[130] bg-[#070D15]/68 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNewsletterOpen(false)}
        >
          <div
            className="bg-[#FAF0E2] border border-[#DFD1BC] max-w-md w-full p-8 sm:p-10 relative shadow-2xl animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setNewsletterOpen(false)}
              aria-label="Close newsletter modal"
              className="absolute right-4 top-4 text-[#6C6052] hover:text-[#0D1B2A] p-1 cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-lg" aria-hidden="true" />
            </button>

            <p className="text-[10px] tracking-[0.26em] uppercase text-[#9C6823] text-center font-semibold">
              DeCorea Journal
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#0D1B2A] text-center mt-2">
              Be in the Know
            </h3>
            <p className="text-xs text-[#5C5246] text-center mt-3 leading-relaxed">
              Receive private invitations to seasonal collection launches, limited-edition wall art releases, and curated interior stories.
            </p>

            {subscribed ? (
              <div className="mt-7 py-4 px-4 bg-[#0D1B2A] text-[#FAF0E2] text-center text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2">
                <i className="fa-solid fa-circle-check text-[#C49652]" aria-hidden="true" />
                <span>Welcome to DeCorea</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-7 space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full h-11 px-4 bg-[#FDF7EE] border border-[#D4C3AA] text-sm text-[#0D1B2A] placeholder-[#8E8170] focus:outline-none focus:border-[#0D1B2A]"
                />
                <button type="submit" className="w-full btn-primary">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
