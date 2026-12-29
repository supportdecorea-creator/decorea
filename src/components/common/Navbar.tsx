import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  User as UserIcon,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DECOREA_EASE } from './ScrollReveal';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useCurrency, CURRENCIES, CurrencyCode } from '../../context/CurrencyContext';
import { Product } from '../../types';
import { getAllProducts } from '../../services/productService';
import { PlantImage } from '../../utils/imageFallback';
import { DeCoreaLogo } from './DeCoreaLogo';
import { AnnouncementTicker } from './AnnouncementTicker';
import { IMG } from '../../data/decoreaCatalogue';

interface NavbarProps {
  currentPath?: string;
  navigate: (path: string) => void;
}

type MegaId = 'home' | 'wall-art' | 'genz' | 'gifting' | 'world' | null;

const TOP_LINKS: { id: Exclude<MegaId, null>; label: string; href: string; accent?: boolean }[] = [
  { id: 'home', label: 'HOME', href: '/collections/home-decor' },
  { id: 'wall-art', label: 'WALL ART & MIRRORS', href: '/collections/wall-art' },
  { id: 'genz', label: 'GEN-Z EDIT', href: '/collections/genz-edit' },
  { id: 'gifting', label: 'GIFTING', href: '/gifting' },
  { id: 'world', label: 'OUR WORLD', href: '/about', accent: true },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPath = '/', navigate }) => {
  const { itemCount, setIsCartDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, openAuthModal, promptSignOut } = useAuth();
  const { currency, setCurrency, formatPrice } = useCurrency();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMobileSection, setOpenMobileSection] = useState<string>('Featured Edits');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [openMega, setOpenMega] = useState<MegaId>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const load = () => getAllProducts().then(setAllProducts);
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setIsAccountOpen(false);
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) setIsCurrencyOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenMega(null), 160);
  };

  const suggestions =
    searchQuery.trim().length > 1
      ? allProducts
          .filter((p) => {
            const q = searchQuery.toLowerCase();
            return (
              p.name.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              (p.subCategory || '').toLowerCase().includes(q) ||
              (p.sku || '').toLowerCase().includes(q) ||
              (p.material || '').toLowerCase().includes(q) ||
              (p.plantType || '').toLowerCase().includes(q)
            );
          })
          .slice(0, 6)
      : [];

  const go = (path: string) => {
    cancelClose();
    setOpenMega(null);
    setIsMobileOpen(false);
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    navigate(path);
  };

  const renderMegaContent = (id: Exclude<MegaId, null>) => {
    if (id === 'home') {
      return (
        <div className="max-w-[1440px] mx-auto px-8 xl:px-12 py-10 grid grid-cols-12 gap-7">
          {/* Col 1: Featured Tall Collection Card + Featured Links */}
          <div className="col-span-2 space-y-5 border-r border-[#ECE6DC] pr-5">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-3">
                Featured
              </h4>
              <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/new-arrivals')} className="hover:text-[#B08956] cursor-pointer">New Arrivals</button></li>
                <li><button type="button" onClick={() => go('/collections/bestsellers')} className="hover:text-[#B08956] cursor-pointer">Bestsellers</button></li>
                <li><button type="button" onClick={() => go('/collections/shop-all')} className="hover:text-[#B08956] cursor-pointer">Shop All</button></li>
                <li><button type="button" onClick={() => go('/collections/maison-collection')} className="hover:text-[#B08956] cursor-pointer">The Maison Collection</button></li>
                <li><button type="button" onClick={() => go('/collections/heritage-edit')} className="hover:text-[#B08956] cursor-pointer">The Heritage Edit</button></li>
              </ul>
            </div>
            <button type="button" onClick={() => go('/collections/maison-collection')} className="group block text-left cursor-pointer w-full">
              <div className="aspect-[3/2.6] overflow-hidden bg-[#F5F2EC]">
                <img src={IMG.sofaCurved} alt="The Maison Collection" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <span className="block mt-2 text-xs text-[#4A443D] group-hover:text-[#B08956]">Discover Maison</span>
            </button>
          </div>

          {/* Col 2: Furniture */}
          <div className="col-span-2 space-y-2">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-3">
              Furniture
            </h4>
            <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer font-medium">All Furniture</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">Sofas &amp; Curved Sofas</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">2 &amp; 3-Seater Sofas</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">Accent &amp; Lounge Chairs</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">Coffee &amp; Side Tables</button></li>
              <li><button type="button" onClick={() => go('/collections/bedroom')} className="hover:text-[#B08956] cursor-pointer">Beds &amp; King-Size Beds</button></li>
              <li><button type="button" onClick={() => go('/collections/bedroom')} className="hover:text-[#B08956] cursor-pointer">Headboards &amp; Benches</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">Console Tables</button></li>
              <li><button type="button" onClick={() => go('/collections/dining-room')} className="hover:text-[#B08956] cursor-pointer">Dining Tables &amp; Chairs</button></li>
              <li><button type="button" onClick={() => go('/collections/living-room')} className="hover:text-[#B08956] cursor-pointer">Living Room Edit</button></li>
            </ul>
          </div>

          {/* Col 3: Dining + Lighting */}
          <div className="col-span-2 space-y-5">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">Dining</h4>
              <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/dining')} className="hover:text-[#B08956] cursor-pointer">Dinnerware &amp; Serveware</button></li>
                <li><button type="button" onClick={() => go('/collections/dining')} className="hover:text-[#B08956] cursor-pointer">Serving Platters &amp; Boards</button></li>
                <li><button type="button" onClick={() => go('/collections/tea-coffee')} className="hover:text-[#B08956] cursor-pointer">Tea &amp; Coffee Sets</button></li>
                <li><button type="button" onClick={() => go('/collections/glassware')} className="hover:text-[#B08956] cursor-pointer">Crystal Glassware &amp; Barware</button></li>
                <li><button type="button" onClick={() => go('/collections/dining')} className="hover:text-[#B08956] cursor-pointer">Cutlery &amp; Table Accessories</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">Lighting</h4>
              <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/genz-edit')} className="hover:text-[#B08956] cursor-pointer">Mushroom &amp; Opal Lamps</button></li>
                <li><button type="button" onClick={() => go('/collections/lighting')} className="hover:text-[#B08956] cursor-pointer">Table &amp; Floor Lamps</button></li>
                <li><button type="button" onClick={() => go('/collections/lighting')} className="hover:text-[#B08956] cursor-pointer">Pendant Lights &amp; Sconces</button></li>
                <li><button type="button" onClick={() => go('/collections/lighting')} className="hover:text-[#B08956] cursor-pointer">Portable Lamps</button></li>
              </ul>
            </div>
          </div>

          {/* Col 4: Home Decor + Home Textiles */}
          <div className="col-span-2 space-y-5">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">Home Decor</h4>
              <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/vases')} className="hover:text-[#B08956] cursor-pointer">Vases &amp; Vessels</button></li>
                <li><button type="button" onClick={() => go('/collections/sculptures')} className="hover:text-[#B08956] cursor-pointer">Sculptures &amp; Figurines</button></li>
                <li><button type="button" onClick={() => go('/collections/home-decor')} className="hover:text-[#B08956] cursor-pointer">Decorative Bowls &amp; Trays</button></li>
                <li><button type="button" onClick={() => go('/collections/candles')} className="hover:text-[#B08956] cursor-pointer">Candle Holders &amp; Stands</button></li>
                <li><button type="button" onClick={() => go('/collections/lanterns')} className="hover:text-[#B08956] cursor-pointer">Lanterns &amp; Votives</button></li>
                <li><button type="button" onClick={() => go('/collections/sculptures')} className="hover:text-[#B08956] cursor-pointer">Bookends &amp; Table Objects</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">Home Textiles</h4>
              <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/textiles')} className="hover:text-[#B08956] cursor-pointer">Cushion Covers &amp; Throws</button></li>
                <li><button type="button" onClick={() => go('/collections/textiles')} className="hover:text-[#B08956] cursor-pointer">Hand-Knotted Rugs</button></li>
                <li><button type="button" onClick={() => go('/collections/table-linen')} className="hover:text-[#B08956] cursor-pointer">Table &amp; Bed Linen</button></li>
                <li><button type="button" onClick={() => go('/collections/textiles')} className="hover:text-[#B08956] cursor-pointer">Linen Curtains</button></li>
              </ul>
            </div>
          </div>

          {/* Col 5: Room & Edit Photo Cards */}
          <div className="col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">
              Shop By Room
            </h4>
            {[
              { label: 'Living Room', img: IMG.livingWarm, href: '/collections/living-room' },
              { label: 'Bedroom Sanctuary', img: IMG.bedKing, href: '/collections/bedroom' },
              { label: 'Dining Room', img: '/dining/dc-dn-22-1.jpg', href: '/collections/dining-room' },
            ].map((card) => (
              <button key={card.label} type="button" onClick={() => go(card.href)} className="group block text-left w-full cursor-pointer">
                <div className="aspect-[16/9.5] overflow-hidden bg-[#F5F2EC]">
                  <img src={card.img} alt={card.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <span className="block mt-1 text-[12px] text-[#4A443D] group-hover:text-[#B08956]">{card.label}</span>
              </button>
            ))}
          </div>

          {/* Col 6: Fragrance & Rituals */}
          <div className="col-span-2 space-y-4">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2.5">
                Fragrance &amp; Rituals
              </h4>
              <button type="button" onClick={() => go('/collections/rituals')} className="group block w-full text-left cursor-pointer">
                <div className="aspect-[4/3.2] overflow-hidden bg-[#F5F2EC]">
                  <img src={IMG.incenseOil} alt="Fragrance and Rituals" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </button>
              <ul className="mt-3 space-y-1.5 text-[12.5px] text-[#4A443D]">
                <li><button type="button" onClick={() => go('/collections/rituals')} className="hover:text-[#B08956] cursor-pointer">Scented Candles</button></li>
                <li><button type="button" onClick={() => go('/collections/rituals')} className="hover:text-[#B08956] cursor-pointer">Reed Diffusers</button></li>
                <li><button type="button" onClick={() => go('/collections/rituals')} className="hover:text-[#B08956] cursor-pointer">Room Sprays</button></li>
                <li><button type="button" onClick={() => go('/collections/rituals')} className="hover:text-[#B08956] cursor-pointer">Incense &amp; Dhoop</button></li>
                <li><button type="button" onClick={() => go('/collections/rituals')} className="hover:text-[#B08956] cursor-pointer">Aromatherapy</button></li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    if (id === 'wall-art') {
      return (
        <div className="max-w-[1440px] mx-auto px-8 xl:px-12 py-10 grid grid-cols-12 gap-8">
          <div className="col-span-3 space-y-3">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-3">Wall Art</h4>
            <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">All Wall Art</button></li>
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">Framed Art Prints &amp; Triptychs</button></li>
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">Original Oil Paintings</button></li>
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">Gallery Wall Sets</button></li>
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">Botanical &amp; Indian-Inspired Art</button></li>
              <li><button type="button" onClick={() => go('/collections/wall-art')} className="hover:text-[#B08956] cursor-pointer">Abstract &amp; Sculptural Wall Art</button></li>
            </ul>
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] pt-3 mb-2">Mirrors</h4>
            <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
              <li><button type="button" onClick={() => go('/collections/mirrors')} className="hover:text-[#B08956] cursor-pointer">Arched Brass Mirrors</button></li>
              <li><button type="button" onClick={() => go('/collections/mirrors')} className="hover:text-[#B08956] cursor-pointer">Full-Length Floor Mirrors</button></li>
              <li><button type="button" onClick={() => go('/collections/mirrors')} className="hover:text-[#B08956] cursor-pointer">Round &amp; Scalloped Mirrors</button></li>
            </ul>
          </div>
          {[
            { label: 'Framed Triptychs', img: IMG.artGallery, href: '/collections/wall-art' },
            { label: 'Oil Studies on Linen', img: IMG.artPainting, href: '/collections/wall-art' },
            { label: 'Arched Brass Mirrors', img: IMG.mirrorCorner, href: '/collections/mirrors' },
          ].map((c) => (
            <button key={c.label} type="button" onClick={() => go(c.href)} className="col-span-3 group text-left cursor-pointer">
              <div className="aspect-[4/3.2] overflow-hidden bg-[#F5F2EC]">
                <img src={c.img} alt={c.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <span className="block mt-2.5 text-sm font-serif text-[#1E2B3A] group-hover:text-[#B08956]">{c.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (id === 'genz') {
      return (
        <div className="max-w-[1440px] mx-auto px-8 xl:px-12 py-10 grid grid-cols-12 gap-8">
          <div className="col-span-3 space-y-2.5">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-2">Gen-Z Edit</h4>
            <p className="text-xs text-[#726A60] leading-relaxed">Sculptural lighting, bouclé seating, colourful glassware &amp; playful statement objects for modern spaces.</p>
            <ul className="space-y-1.5 pt-1 text-[12.5px] text-[#4A443D]">
              <li><button type="button" onClick={() => go('/collections/genz-edit')} className="hover:text-[#B08956] cursor-pointer">Mushroom &amp; Opal Lamps</button></li>
              <li><button type="button" onClick={() => go('/collections/genz-edit')} className="hover:text-[#B08956] cursor-pointer">Sculptural Lighting</button></li>
              <li><button type="button" onClick={() => go('/collections/furniture')} className="hover:text-[#B08956] cursor-pointer">Bouclé Furniture</button></li>
              <li><button type="button" onClick={() => go('/collections/textiles')} className="hover:text-[#B08956] cursor-pointer">Statement Cushions</button></li>
              <li><button type="button" onClick={() => go('/collections/vases')} className="hover:text-[#B08956] cursor-pointer">Quirky Vases &amp; Sculptures</button></li>
              <li><button type="button" onClick={() => go('/collections/glassware')} className="hover:text-[#B08956] cursor-pointer">Colourful Glassware</button></li>
              <li><button type="button" onClick={() => go('/collections/mirrors')} className="hover:text-[#B08956] cursor-pointer">Statement Mirrors</button></li>
            </ul>
          </div>
          {[
            { label: 'Opal Mushroom Lamps', img: '/lighting/dc-lt-05-1.jpg', href: '/collections/lighting' },
            { label: 'Bouclé Sculptural Seating', img: IMG.chairBoucle, href: '/collections/furniture' },
            { label: 'Full-Length Floor Mirrors', img: IMG.mirrorArch, href: '/collections/mirrors' },
          ].map((c) => (
            <button key={c.label} type="button" onClick={() => go(c.href)} className="col-span-3 group text-left cursor-pointer">
              <div className="aspect-[4/3.2] overflow-hidden bg-[#F5F2EC]">
                <img src={c.img} alt={c.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <span className="block mt-2.5 text-sm font-serif text-[#1E2B3A] group-hover:text-[#B08956]">{c.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (id === 'gifting') {
      return (
        <div className="max-w-[1440px] mx-auto px-8 xl:px-12 py-10 grid grid-cols-12 gap-8">
          <div className="col-span-3 space-y-2">
            <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#1E2B3A] mb-3">Bespoke Gifting</h4>
            <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
              <li><button type="button" onClick={() => go('/gifting')} className="hover:text-[#B08956] cursor-pointer">Housewarming Gifts</button></li>
              <li><button type="button" onClick={() => go('/gifting')} className="hover:text-[#B08956] cursor-pointer">Wedding &amp; Anniversary Gifts</button></li>
              <li><button type="button" onClick={() => go('/gifting')} className="hover:text-[#B08956] cursor-pointer">Luxury Gift Sets &amp; Boxes</button></li>
              <li><button type="button" onClick={() => go('/gifting')} className="hover:text-[#B08956] cursor-pointer">Curated Gift Hampers</button></li>
              <li><button type="button" onClick={() => go('/gifting')} className="hover:text-[#B08956] cursor-pointer">Festive &amp; Personalised Gifts</button></li>
              <li><button type="button" onClick={() => go('/collections/corporate-gifting')} className="hover:text-[#B08956] cursor-pointer">Corporate Gifting</button></li>
            </ul>
          </div>
          {[
            { label: 'Housewarming Gift Boxes', img: IMG.giftBox, href: '/gifting' },
            { label: 'Corporate Gift Collections', img: IMG.giftRibbon, href: '/collections/corporate-gifting' },
            { label: 'Home Decor Hampers', img: IMG.giftHamper, href: '/gifting' },
          ].map((c) => (
            <button key={c.label} type="button" onClick={() => go(c.href)} className="col-span-3 group text-left cursor-pointer">
              <div className="aspect-[4/3.2] overflow-hidden bg-[#F5F2EC]">
                <img src={c.img} alt={c.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <span className="block mt-2.5 text-sm font-serif text-[#1E2B3A] group-hover:text-[#B08956]">{c.label}</span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="max-w-[1440px] mx-auto px-8 xl:px-12 py-10 grid grid-cols-12 gap-8">
        <div className="col-span-3 space-y-2">
          <h4 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08956] mb-3">Our World</h4>
          <ul className="space-y-1.5 text-[12.5px] text-[#4A443D]">
            <li><button type="button" onClick={() => go('/about')} className="hover:text-[#B08956] cursor-pointer">About DeCorea &amp; Our Story</button></li>
            <li><button type="button" onClick={() => go('/about')} className="hover:text-[#B08956] cursor-pointer">Indian Craftsmanship</button></li>
            <li><button type="button" onClick={() => go('/collections/shop-all')} className="hover:text-[#B08956] cursor-pointer">Our Collections</button></li>
            <li><button type="button" onClick={() => go('/projects')} className="hover:text-[#B08956] cursor-pointer">Interior Inspiration</button></li>
            <li><button type="button" onClick={() => go('/blog')} className="hover:text-[#B08956] cursor-pointer">The Journal</button></li>
            <li><button type="button" onClick={() => go('/contact')} className="hover:text-[#B08956] cursor-pointer">Contact Us</button></li>
            <li><button type="button" onClick={() => go('/track-order')} className="hover:text-[#B08956] cursor-pointer">Track Your Order</button></li>
          </ul>
        </div>
        {[
          { label: 'Atelier & Support', img: IMG.decorA, href: '/store-locator' },
          { label: 'Interior Inspiration', img: IMG.decorD, href: '/projects' },
          { label: 'Craft & Materials', img: IMG.vasePottery, href: '/about' },
        ].map((c) => (
          <button key={c.label} type="button" onClick={() => go(c.href)} className="col-span-3 group text-left cursor-pointer">
            <div className="aspect-[4/3.2] overflow-hidden bg-[#F5F2EC]">
              <img src={c.img} alt={c.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <span className="block mt-2.5 text-sm font-serif text-[#1E2B3A] group-hover:text-[#B08956]">{c.label}</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 bg-[#FAF0E2]/98 backdrop-blur-md border-b border-[#DFD1BC]"
        onMouseLeave={scheduleClose}
      >
        <AnnouncementTicker navigate={navigate} />

        {/* Main Header Bar — Mobile: sleek frosted floating-pill app bar | Desktop (lg+): 100% untouched */}
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-12 h-[60px] lg:h-[90px] flex items-center justify-between gap-2 lg:gap-4 relative z-20 bg-[#FAF0E2]/90 backdrop-blur-md shadow-[0_8px_22px_-16px_rgba(13,27,42,0.3)] lg:bg-[#FAF0E2] lg:backdrop-blur-none lg:shadow-none">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen((v) => !v)}
              aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileOpen}
              className="lg:hidden w-9 h-9 rounded-full bg-[#0D1B2A] text-[#FAF0E2] shadow-xs active:scale-90 flex items-center justify-center transition-all duration-300 cursor-pointer"
            >
              <motion.span
                key={isMobileOpen ? 'close' : 'open'}
                initial={{ rotate: -90, opacity: 0.4, scale: 0.8 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: DECOREA_EASE }}
                className="flex items-center justify-center"
              >
                {isMobileOpen ? <X className="w-4 h-4 stroke-[2]" /> : <Menu className="w-4 h-4 stroke-[2]" />}
              </motion.span>
            </button>
            {/* Desktop logo (unchanged position) */}
            <div className="hidden lg:flex">
              <DeCoreaLogo size={68} onClick={() => go('/')} />
            </div>
          </div>

          {/* Mobile strictly centered compact logo */}
          <div className="lg:hidden absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center">
            <DeCoreaLogo size={48} onClick={() => go('/')} />
          </div>

          {/* Centered Uppercase Nav */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-9 h-full" aria-label="Primary Navigation">
            {TOP_LINKS.map((item) => {
              const isOpen = openMega === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenMega(item.id);
                  }}
                  onClick={() => go(item.href)}
                  className={`relative h-full inline-flex items-center text-[11.5px] font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer ${
                    item.accent
                      ? 'text-[#9C6823] hover:text-[#0D1B2A]'
                      : isOpen
                      ? 'text-[#9C6823]'
                      : 'text-[#0D1B2A] hover:text-[#9C6823]'
                  }`}
                >
                  {item.label}
                  {isOpen && <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#9C6823]" />}
                </button>
              );
            })}
          </nav>

          {/* Right Utilities — Compact matched icon buttons on mobile | Full original layout on desktop (lg+) */}
          <div className="flex items-center gap-1.5 lg:gap-5">
            <button
              type="button"
              onClick={() => {
                setOpenMega(null);
                setIsSearchOpen((v) => !v);
                setTimeout(() => searchInputRef.current?.focus(), 80);
              }}
              className="w-9 h-9 rounded-full bg-white/90 border border-[#DFD1BC] shadow-xs active:scale-90 lg:w-auto lg:h-auto lg:rounded-none lg:bg-transparent lg:border-0 lg:shadow-none flex items-center justify-center lg:gap-1.5 text-[#0D1B2A] hover:text-[#9C6823] text-[12px] lg:p-0 transition-all cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-[16px] h-[16px] lg:w-[17px] lg:h-[17px] stroke-[1.75] lg:stroke-[1.5]" />
              <span className="hidden xl:inline text-[#6B655D]">Search</span>
            </button>

            <div className="relative hidden lg:block" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setIsCurrencyOpen((v) => !v)}
                className="flex items-center gap-1 text-[12px] text-[#2B2621] hover:text-[#B08956] cursor-pointer"
              >
                <span>{CURRENCIES[currency].label}</span>
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
              {isCurrencyOpen && (
                <div className="absolute right-0 top-full mt-3 w-32 bg-white border border-[#E6E0D6] shadow-lg py-1.5 z-50">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCurrency(code);
                        setIsCurrencyOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-[#F8F5EF] cursor-pointer ${
                        currency === code ? 'text-[#1E2B3A] font-semibold' : 'text-[#5C554B]'
                      }`}
                    >
                      {CURRENCIES[code].label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative hidden lg:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setIsAccountOpen((v) => !v)}
                className="text-[#2B2621] hover:text-[#B08956] p-1 cursor-pointer"
                aria-label="Account"
              >
                <UserIcon className="w-[18px] h-[18px] stroke-[1.5]" />
              </button>
              {isAccountOpen && (
                <div className="absolute right-0 top-full mt-3 w-52 bg-white border border-[#E6E0D6] shadow-xl py-2 z-50 animate-fadeIn">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-[#EFEAE1]">
                        <p className="text-xs font-medium text-[#1B1917] truncate">{user.displayName}</p>
                        <p className="text-[11px] text-[#726A60] truncate">{user.email}</p>
                      </div>
                      <button type="button" onClick={() => go('/profile')} className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F8F5EF] cursor-pointer">My Profile</button>
                      <button type="button" onClick={() => go('/orders')} className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F8F5EF] cursor-pointer">My Orders</button>
                      <button type="button" onClick={() => go('/track-order')} className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F8F5EF] cursor-pointer">Track Order</button>
                      <div className="border-t border-[#EFEAE1] my-1" />
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          promptSignOut();
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          openAuthModal('login');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#1E2B3A] hover:bg-[#F8F5EF] cursor-pointer"
                      >
                        Sign In / Register
                      </button>
                      <button type="button" onClick={() => go('/track-order')} className="w-full text-left px-4 py-2.5 text-xs text-[#5C554B] hover:bg-[#F8F5EF] cursor-pointer">Track Order</button>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go('/wishlist')}
              className="hidden lg:inline-flex relative text-[#2B2621] hover:text-[#B08956] p-1 cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1.5 text-[10px] font-medium text-[#1E2B3A] leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative w-9 h-9 rounded-full bg-white/90 border border-[#DFD1BC] shadow-xs active:scale-90 lg:w-auto lg:h-auto lg:rounded-none lg:bg-transparent lg:border-0 lg:shadow-none lg:p-1 text-[#0D1B2A] lg:text-[#2B2621] hover:text-[#9C6823] lg:hover:text-[#B08956] cursor-pointer flex items-center justify-center transition-all"
              aria-label="Bag"
            >
              <ShoppingBag className="w-[16px] h-[16px] lg:w-[18px] lg:h-[18px] stroke-[1.75] lg:stroke-[1.5]" />
              <span className={`lg:hidden absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0D1B2A] text-[#FAF0E2] text-[9px] font-bold flex items-center justify-center leading-none ${itemCount > 0 ? '' : 'opacity-0'}`}>
                {itemCount}
              </span>
              <span className="hidden lg:block absolute -top-1.5 -right-2 text-[10px] font-medium text-[#1B1917] leading-none min-w-[12px] text-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Full-Width Luxury Mega-Menu Dropdown */}
        {openMega && (
          <div
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[#FDF7EE] border-t border-[#DFD1BC] border-b border-b-[#CBB89A] shadow-[0_32px_64px_-22px_rgba(13,27,42,0.22)] z-50 animate-fadeIn"
          >
            {renderMegaContent(openMega)}
          </div>
        )}

        {/* Search Drawer (smooth slide-down transition) */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              key="search-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: DECOREA_EASE }}
              className="border-t border-[#ECE6DC] bg-[#FBF9F5] py-5 px-4 sm:px-8 overflow-hidden"
            >
              <div className="max-w-3xl mx-auto">
                <div className="relative flex items-center border-b border-[#1E2B3A]/40 pb-2">
                  <Search className="w-4 h-4 text-[#726A60] mr-3 shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search wall art, mirrors, mushroom lamps, ceramic vases, dinnerware..."
                    className="w-full bg-transparent text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="text-[#726A60] p-1 cursor-pointer active:scale-90 transition-transform"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {suggestions.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestions.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          go(`/product/${p.slug}`);
                        }}
                        className="flex items-center gap-3 p-2.5 bg-white border border-[#ECE6DC] hover:border-[#B08956] rounded-xl text-left cursor-pointer transition-all duration-200"
                      >
                        <span className="w-14 h-14 bg-white border border-[#EDE0CC] rounded-lg shrink-0 overflow-hidden">
                          <PlantImage src={p.images[0]} alt={p.name} className="w-full h-full object-contain p-1" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-serif text-[#1B1917] truncate">{p.name}</span>
                          <span className="block text-[10px] uppercase tracking-[0.12em] text-[#726A60]">
                            {p.subCategory || p.category.replace('-', ' ')}
                          </span>
                          <span className="block text-xs text-[#1E2B3A] mt-0.5">{formatPrice(p.price)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer — Animated modern luxury #FAF0E2 app drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
            {/* Soft blurred fading backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: DECOREA_EASE }}
              className="fixed inset-0 bg-[#0D1B2A]/55 backdrop-blur-xs"
              onClick={() => setIsMobileOpen(false)}
            />

            {/* Sliding rounded drawer sheet */}
            <motion.div
              key="mobile-sheet"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.42, ease: DECOREA_EASE }}
              drag="x"
              dragConstraints={{ left: -320, right: 0 }}
              dragElastic={0.08}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80 || info.velocity.x < -400) {
                  setIsMobileOpen(false);
                }
              }}
              className="relative z-10 w-[86vw] max-w-[340px] bg-[#FAF0E2] h-full flex flex-col rounded-r-3xl shadow-[16px_0_48px_-12px_rgba(13,27,42,0.45)] border-r border-[#DFD1BC] overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="px-5 py-3.5 border-b border-[#DFD1BC] flex items-center justify-between bg-[#FAF0E2]/95">
                <DeCoreaLogo size={46} onClick={() => go('/')} />
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-full bg-[#0D1B2A] text-[#FAF0E2] flex items-center justify-center active:scale-90 transition-transform cursor-pointer shadow-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {/* Quick mobile Account / Wishlist / Track pills */}
                <motion.div
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.36, delay: 0.08, ease: DECOREA_EASE }}
                  className="grid grid-cols-3 gap-2 pb-3 border-b border-[#DFD1BC] text-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileOpen(false);
                      if (user) go('/profile');
                      else openAuthModal('login');
                    }}
                    className="py-3 rounded-2xl bg-white border border-[#E6DAC7] shadow-[0_4px_12px_-8px_rgba(13,27,42,0.18)] active:scale-95 text-[10px] font-semibold tracking-[0.06em] uppercase text-[#0D1B2A] flex flex-col items-center gap-1.5 transition-transform cursor-pointer"
                  >
                    <i className="fa-regular fa-user text-sm text-[#9C6823]" aria-hidden="true" />
                    <span>{user ? 'Profile' : 'Sign In'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => go('/wishlist')}
                    className="py-3 rounded-2xl bg-white border border-[#E6DAC7] shadow-[0_4px_12px_-8px_rgba(13,27,42,0.18)] active:scale-95 text-[10px] font-semibold tracking-[0.06em] uppercase text-[#0D1B2A] flex flex-col items-center gap-1.5 transition-transform cursor-pointer"
                  >
                    <i className="fa-regular fa-heart text-sm text-[#9C6823]" aria-hidden="true" />
                    <span>Saved ({wishlistCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => go('/track-order')}
                    className="py-3 rounded-2xl bg-white border border-[#E6DAC7] shadow-[0_4px_12px_-8px_rgba(13,27,42,0.18)] active:scale-95 text-[10px] font-semibold tracking-[0.06em] uppercase text-[#0D1B2A] flex flex-col items-center gap-1.5 transition-transform cursor-pointer"
                  >
                    <i className="fa-solid fa-truck-fast text-sm text-[#9C6823]" aria-hidden="true" />
                    <span>Track</span>
                  </button>
                </motion.div>

                {/* Animated Collapsible Category Accordions */}
                {[
                  {
                    title: 'Featured Edits',
                    icon: 'fa-solid fa-sparkles',
                    links: [
                      ['Shop All', '/collections'],
                      ['The Maison Collection', '/collections/maison-collection'],
                      ['The Heritage Edit', '/collections/heritage-edit'],
                      ['The Gen-Z Edit', '/collections/genz-edit'],
                      ['Bestsellers', '/collections/bestsellers'],
                    ],
                  },
                  {
                    title: 'Wall Art & Mirrors',
                    icon: 'fa-regular fa-image',
                    links: [
                      ['All Wall Art', '/collections/wall-art'],
                      ['Sculptures & Figurines', '/collections/sculptures'],
                      ['All Mirrors', '/collections/mirrors'],
                    ],
                  },
                  {
                    title: 'Home Decor',
                    icon: 'fa-solid fa-vase',
                    links: [
                      ['All Home Decor', '/collections/home-decor'],
                      ['Vases & Vessels', '/collections/vases'],
                      ['Lanterns & Votives', '/collections/lanterns'],
                      ['Candle Holders', '/collections/candles'],
                    ],
                  },
                  {
                    title: 'Lighting',
                    icon: 'fa-regular fa-lightbulb',
                    links: [
                      ['All Lighting', '/collections/lighting'],
                      ['Table & Mushroom Lamps', '/collections/lighting'],
                      ['Pendant & Floor Lamps', '/collections/lighting'],
                    ],
                  },
                  {
                    title: 'Dining & Tableware',
                    icon: 'fa-solid fa-utensils',
                    links: [
                      ['All Dining', '/collections/dining'],
                      ['Tea & Coffee Sets', '/collections/tea-coffee'],
                      ['Glassware & Bar', '/collections/glassware'],
                    ],
                  },
                  {
                    title: 'Home Textiles',
                    icon: 'fa-solid fa-layer-group',
                    links: [
                      ['All Textiles', '/collections/textiles'],
                      ['Cushions & Throws', '/collections/textiles'],
                      ['Rugs & Runners', '/collections/rugs'],
                    ],
                  },
                  {
                    title: 'Our World',
                    icon: 'fa-solid fa-compass',
                    links: [
                      ['About Us', '/about'],
                      ['Showrooms', '/store-locator'],
                      ['Journal', '/blog'],
                      ['Contact Us', '/contact'],
                    ],
                  },
                ].map((sec, sIdx) => {
                  const isExpanded = openMobileSection === sec.title;
                  return (
                    <motion.div
                      key={sec.title}
                      initial={{ y: 16, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.34, delay: 0.1 + sIdx * 0.035, ease: DECOREA_EASE }}
                      className="bg-white/90 rounded-2xl border border-[#E6DAC7] overflow-hidden shadow-[0_4px_14px_-10px_rgba(13,27,42,0.14)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenMobileSection(isExpanded ? '' : sec.title)}
                        aria-expanded={isExpanded}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer active:bg-[#F7EFE3] transition-colors"
                      >
                        <span className="text-[12px] tracking-[0.1em] uppercase font-bold text-[#0D1B2A]">
                          {sec.title}
                        </span>
                        <motion.span
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.28, ease: DECOREA_EASE }}
                          className="w-6 h-6 rounded-full bg-[#F5ECDF] text-[#9C6823] flex items-center justify-center shrink-0"
                        >
                          <ChevronDown className="w-3.5 h-3.5 stroke-[2.2]" />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key={`${sec.title}-panel`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: DECOREA_EASE }}
                            className="overflow-hidden border-t border-[#F0E6D7]"
                          >
                            <div className="px-4 py-1.5 divide-y divide-[#F3ECE0]">
                              {sec.links.map(([label, href]) => (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => go(href)}
                                  className="w-full py-2.5 flex items-center justify-between text-[13.5px] font-medium text-[#0D1B2A] hover:text-[#9C6823] active:translate-x-1 transition-all duration-200 cursor-pointer"
                                >
                                  <span>{label}</span>
                                  <i className="fa-solid fa-arrow-right text-[9.5px] text-[#9C6823]/75" aria-hidden="true" />
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

              {/* Drawer Footer Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.25 }}
                className="px-5 py-3.5 border-t border-[#DFD1BC] bg-[#F2E5D2]/85 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 text-xs text-[#0D1B2A]">
                  <i className="fa-solid fa-globe text-[#9C6823]" aria-hidden="true" />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    aria-label="Select currency"
                    className="bg-transparent font-semibold text-xs text-[#0D1B2A] focus:outline-none cursor-pointer"
                  >
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                      <option key={code} value={code} className="bg-[#FAF0E2]">
                        {CURRENCIES[code].label} ({CURRENCIES[code].symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="https://instagram.com/indian.decorea"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-8 h-8 rounded-full bg-white border border-[#E6DAC7] text-[#0D1B2A] flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <i className="fa-brands fa-instagram text-xs" aria-hidden="true" />
                  </a>
                  <a
                    href="https://wa.me/918700458551"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="w-8 h-8 rounded-full bg-[#0D1B2A] text-[#FAF0E2] flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <i className="fa-brands fa-whatsapp text-xs" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
