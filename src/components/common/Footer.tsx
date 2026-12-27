import React, { useState } from 'react';
import { useCurrency, CURRENCIES, CurrencyCode } from '../../context/CurrencyContext';
import { DeCoreaFooterArt } from './DeCoreaFooterArt';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { currency, setCurrency } = useCurrency();
  const [cityQuery, setCityQuery] = useState('');

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocator = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/store-locator');
  };

  const countryLabel: Record<CurrencyCode, string> = {
    INR: 'India',
    USD: 'United States',
    GBP: 'United Kingdom',
    EUR: 'Europe',
  };

  return (
    <footer className="relative bg-[#0D1B2A] text-[#FAF0E2] overflow-hidden border-t border-[#9C6823]/40">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-16 sm:pt-20 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Col 1 */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-4">
                Find Us On
              </h4>
              <div className="flex items-center gap-4 text-[#FAF0E2]/85">
                {[
                  ['https://facebook.com/decoreaa', 'fa-brands fa-facebook-f', 'Facebook'],
                  ['https://instagram.com/decoreaa', 'fa-brands fa-instagram', 'Instagram'],
                  ['https://pinterest.com/decoreaa', 'fa-brands fa-pinterest-p', 'Pinterest'],
                  ['https://youtube.com/@decoreaa', 'fa-brands fa-youtube', 'YouTube'],
                ].map(([href, icon, label]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center hover:border-[#C49652] hover:bg-[#9C6823] hover:text-white transition-all duration-300"
                  >
                    <i className={`${icon} text-xs`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#FAF0E2]/90">
              <i className="fa-solid fa-globe text-[#C49652]" aria-hidden="true" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Select region and currency"
                className="bg-transparent text-[#FAF0E2] text-xs focus:outline-none cursor-pointer pr-1"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code} className="text-[#0D1B2A] bg-[#FAF0E2]">
                    {countryLabel[code]} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-3">
                Showroom Locator
              </h4>
              <form onSubmit={handleLocator} className="flex items-center bg-[#FAF0E2] text-[#0D1B2A] max-w-[260px] transition-shadow focus-within:shadow-[0_0_0_2px_#9C6823]">
                <span className="pl-3.5 text-[#9C6823]">
                  <i className="fa-solid fa-location-dot text-xs" aria-hidden="true" />
                </span>
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="City, Country"
                  className="w-full h-11 px-2.5 text-xs text-[#0D1B2A] placeholder-[#7C6F5E] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Find showroom"
                  className="px-3.5 h-11 text-[#0D1B2A] hover:text-[#9C6823] transition-colors cursor-pointer"
                >
                  <i className="fa-solid fa-chevron-right text-xs" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-4">About Us</h4>
            <ul className="space-y-3 text-[13px] text-[#FAF0E2]/80">
              <li><a href="/about" onClick={go('/about')} className="hover:text-[#E5CAA0] transition-colors">Our Story</a></li>
              <li><a href="/projects" onClick={go('/projects')} className="hover:text-[#E5CAA0] transition-colors">Interior Projects</a></li>
              <li><a href="/blog" onClick={go('/blog')} className="hover:text-[#E5CAA0] transition-colors">The Journal</a></li>
              <li><a href="/contact" onClick={go('/contact')} className="hover:text-[#E5CAA0] transition-colors">Careers</a></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-4">Collections</h4>
            <ul className="space-y-3 text-[13px] text-[#FAF0E2]/80">
              <li><a href="/collections/home-decor" onClick={go('/collections/home-decor')} className="hover:text-[#E5CAA0] transition-colors">Home Decor</a></li>
              <li><a href="/collections/wall-art" onClick={go('/collections/wall-art')} className="hover:text-[#E5CAA0] transition-colors">Wall Art &amp; Mirrors</a></li>
              <li><a href="/collections/genz-edit" onClick={go('/collections/genz-edit')} className="hover:text-[#E5CAA0] transition-colors">Gen-Z Edit</a></li>
              <li><a href="/gifting" onClick={go('/gifting')} className="hover:text-[#E5CAA0] transition-colors">Bespoke Gifting</a></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-4">Help</h4>
            <ul className="space-y-3 text-[13px] text-[#FAF0E2]/80">
              <li><a href="/shipping-policy" onClick={go('/shipping-policy')} className="hover:text-[#E5CAA0] transition-colors">Shipping &amp; Payment</a></li>
              <li><a href="/track-order" onClick={go('/track-order')} className="hover:text-[#E5CAA0] transition-colors">Track Order</a></li>
              <li><a href="/refund-policy" onClick={go('/refund-policy')} className="hover:text-[#E5CAA0] transition-colors">Returns &amp; Exchanges</a></li>
              <li><a href="/terms-and-conditions" onClick={go('/terms-and-conditions')} className="hover:text-[#E5CAA0] transition-colors">Terms of Use</a></li>
              <li><a href="/privacy-policy" onClick={go('/privacy-policy')} className="hover:text-[#E5CAA0] transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CAA0] mb-4">Connect</h4>
            <ul className="space-y-3 text-[13px] text-[#FAF0E2]/80">
              <li>
                <a href="mailto:support.decorea@gmail.com" className="inline-flex items-center gap-2.5 hover:text-[#E5CAA0] transition-colors">
                  <i className="fa-regular fa-envelope text-[#C49652]" aria-hidden="true" />
                  <span>support.decorea@gmail.com</span>
                </a>
              </li>
              <li>
                <a href="https://wa.me/918700458551" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-[#E5CAA0] transition-colors">
                  <i className="fa-brands fa-whatsapp text-[#C49652]" aria-hidden="true" />
                  <span>+91 87004 58551</span>
                </a>
              </li>
              <li>
                <a href="tel:+918700458551" className="inline-flex items-center gap-2.5 text-[#FAF0E2]/70 hover:text-[#E5CAA0] transition-colors">
                  <i className="fa-solid fa-phone text-[#C49652] text-xs" aria-hidden="true" />
                  <span>+91 87004 58551</span>
                </a>
              </li>
              <li className="text-[#FAF0E2]/65 pt-1 text-xs flex items-start gap-2.5">
                <i className="fa-regular fa-clock text-[#C49652] mt-0.5" aria-hidden="true" />
                <span>Monday – Saturday<br />10:00 am – 7:00 pm IST</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <DeCoreaFooterArt />

      <div className="border-t border-[#9C6823]/30 bg-[#070D15] py-3">
        <div className="flex items-center justify-center gap-6 text-[9.5px] sm:text-[10px] tracking-[0.26em] uppercase text-[#E5CAA0]/85 px-4">
          <span>Est. 2026</span>
          <i className="fa-solid fa-diamond text-[5px] text-[#9C6823]" aria-hidden="true" />
          <span>DeCorea Maison &amp; Atelier</span>
          <i className="fa-solid fa-diamond text-[5px] text-[#9C6823] hidden sm:inline" aria-hidden="true" />
          <span className="hidden sm:inline">&copy; {new Date().getFullYear()} All Rights Reserved</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
