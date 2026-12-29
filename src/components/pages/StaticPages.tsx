import React, { useState, useEffect } from 'react';
import { Mail, Phone, MessageCircle, ShieldCheck, Truck, CheckCircle2, Clock } from 'lucide-react';
import { getAllReviews } from '../../services/reviewService';
import { getProducts, getCachedProducts } from '../../services/productService';
import { INITIAL_REVIEWS } from '../../data/initialSettings';

const CONTACT_EMAIL = 'support.decorea@gmail.com';
const CONTACT_PHONE = '+91 87004 58551';
const WA_LINK = 'https://wa.me/918700458551';

export const AboutUsPage: React.FC = () => {
  const [productCount, setProductCount] = useState<number>(() => {
    const cached = getCachedProducts().filter((p) => p.active !== false);
    return cached.length || 110;
  });

  useEffect(() => {
    const sync = () => {
      getProducts().then((list) => setProductCount(list.filter((p) => p.active !== false).length));
    };
    sync();
    window.addEventListener('b4p_store_data_changed', sync);
    return () => window.removeEventListener('b4p_store_data_changed', sync);
  }, []);

  return (
  <div className="bg-[#FAF0E2] min-h-screen py-12 sm:py-16 text-[#0D1B2A]">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-[10.5px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] block mb-2">
          Our Story
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#0D1B2A]">
          DeCorea – Maison &amp; Atelier
        </h1>
        <p className="text-sm sm:text-[15px] text-[#5C5145] mt-3 leading-relaxed">
          A contemporary home decor and lifestyle brand curating timeless pieces for refined modern living across India.
        </p>
      </div>

      <div className="bg-[#FDF7EE] rounded-3xl p-8 sm:p-12 border border-[#DFD1BC] shadow-[0_14px_34px_-24px_rgba(13,27,42,0.2)] space-y-8 text-[#3D352B] text-sm leading-relaxed">
        <div className="space-y-4">
          <h2 className="font-serif font-semibold text-2xl text-[#0D1B2A]">
            Crafted for Calm, Enduring Homes
          </h2>
          <p>
            From sculptural home decor accents, brass lanterns, and wall art to ambient table lamps, framed mirrors, fine textiles, and thoughtfully crafted dinnerware, tea sets, and crystal glassware, every piece at DeCorea is selected to bring warmth, balance, and quiet elegance to everyday spaces.
          </p>
          <p>
            Blending Indian craft sensibilities with clean architectural minimalism, DeCorea helps homeowners and hosts style living rooms, bedrooms, and dining tables with enduring character, dependable quality, and effortless presentation—delivered safely across India.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[#DFD1BC]">
          {[
            { value: String(productCount), label: 'Curated Pieces', desc: 'Across Home Decor, Lighting, Dining, Mirrors, Textiles & Wall Art.' },
            { value: 'Pan-India', label: 'Delivery', desc: 'Protective packaging shipped safely to your doorstep.' },
            { value: 'Direct Care', label: 'Styling Support', desc: 'Reach us anytime on WhatsApp, phone, or email.' },
          ].map((m) => (
            <div key={m.label} className="p-5 bg-[#FAF0E2] rounded-2xl border border-[#DFD1BC]">
              <span className="font-serif font-semibold text-2xl text-[#0D1B2A] block mb-1">{m.value}</span>
              <span className="font-semibold text-[#9C6823] text-xs uppercase tracking-[0.12em] block">{m.label}</span>
              <p className="text-xs text-[#6C6052] mt-1.5">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
};

export const PlantDoctorPage: React.FC = () => (
  <CareGuidePage />
);

export const ContactUsPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-[#FAF0E2] min-h-screen py-12 sm:py-16 text-[#0D1B2A]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10.5px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] block mb-2">
            Connect With Us
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#0D1B2A]">
            Contact DeCorea
          </h1>
          <p className="text-sm text-[#5C5145] mt-3 leading-relaxed">
            Questions about a piece, bulk gifting, or your order? Our team is happy to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-7 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#0D1B2A]">Direct Channels</h2>
            <div className="space-y-4 text-sm">
              <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors">
                <Mail className="w-4 h-4 text-[#9C6823] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Email</span>
                  <span className="font-semibold text-[#0D1B2A] break-all">{CONTACT_EMAIL}</span>
                </div>
              </a>

              <a href="tel:+918700458551" className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors">
                <Phone className="w-4 h-4 text-[#9C6823] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Phone</span>
                  <span className="font-semibold text-[#0D1B2A]">{CONTACT_PHONE}</span>
                </div>
              </a>

              <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors">
                <MessageCircle className="w-4 h-4 text-[#9C6823] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">WhatsApp</span>
                  <span className="font-semibold text-[#0D1B2A]">Chat with us directly</span>
                </div>
              </a>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC]">
                <Clock className="w-4 h-4 text-[#9C6823] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Hours</span>
                  <span className="font-semibold text-[#0D1B2A]">Mon – Sat, 10:00 am – 7:00 pm IST</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-7 sm:p-9">
            <h2 className="font-serif text-2xl text-[#0D1B2A] mb-5">Send a Message</h2>
            {sent ? (
              <div className="p-6 rounded-2xl bg-[#F2E5D2] border border-[#C49652] text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-[#9C6823] mx-auto" />
                <p className="font-semibold text-[#0D1B2A]">Thank you for reaching out!</p>
                <p className="text-xs text-[#5C5145]">
                  For fastest assistance, you can also email us at {CONTACT_EMAIL} or call {CONTACT_PHONE}.
                </p>
                <button type="button" onClick={() => setSent(false)} className="mt-2 text-xs underline text-[#9C6823] cursor-pointer">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5145] mb-1.5">Your Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-sm focus:outline-none focus:border-[#9C6823]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5145] mb-1.5">Email Address</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-sm focus:outline-none focus:border-[#9C6823]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5145] mb-1.5">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full p-4 rounded-xl bg-[#FAF0E2] border border-[#DFD1BC] text-sm focus:outline-none focus:border-[#9C6823]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 h-12 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ReviewsPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  const [reviews, setReviews] = React.useState(INITIAL_REVIEWS);

  React.useEffect(() => {
    getAllReviews().then((r) => {
      if (Array.isArray(r) && r.length > 0) setReviews(r.filter((x) => x.approved !== false));
    }).catch(() => undefined);
  }, []);

  return (
    <div className="bg-[#FAF0E2] min-h-screen py-12 sm:py-16 text-[#0D1B2A]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10.5px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] block mb-2">
            Collector Notes
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#0D1B2A]">Customer Reviews</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <div key={r.id} className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-6 space-y-3">
              <div className="text-[#9C6823] text-xs">{'★'.repeat(Math.round(r.rating || 5))}</div>
              <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">{r.title}</h3>
              <p className="text-xs text-[#5C5145] leading-relaxed">{r.comment}</p>
              <p className="text-[11px] font-semibold text-[#6C6052]">— {r.userName}</p>
            </div>
          ))}
        </div>
        {navigate && (
          <div className="text-center mt-10">
            <button type="button" onClick={() => navigate('/collections')} className="pill-btn-dark cursor-pointer">
              Explore Collections
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const CareGuidePage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => (
  <div className="bg-[#FAF0E2] min-h-screen py-12 sm:py-16 text-[#0D1B2A]">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-xl mx-auto mb-12">
        <span className="text-[10.5px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] block mb-2">
          Preservation Guide
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#0D1B2A]">Product Care Guide</h1>
      </div>
      <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-8 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#4A443D]">
        <div className="p-5 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] space-y-1.5">
          <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">Brass, Metal &amp; Lanterns</h3>
          <p className="text-xs leading-relaxed">Dust with a soft, dry microfiber cloth. Avoid harsh chemical sprays or abrasive pads to preserve warm satin finishes.</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] space-y-1.5">
          <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">Dinnerware &amp; Glassware</h3>
          <p className="text-xs leading-relaxed">Hand wash gold-rimmed ceramics, handcrafted tea sets, and crystal tumblers gently with mild soap and dry with a lint-free cloth.</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] space-y-1.5">
          <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">Lamps &amp; Lighting</h3>
          <p className="text-xs leading-relaxed">Always switch off and unplug before dusting shades or crystal surfaces. Keep cordless lamps dry and away from excess moisture.</p>
        </div>
        <div className="p-5 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] space-y-1.5">
          <h3 className="font-serif font-semibold text-lg text-[#0D1B2A]">Wooden Trays &amp; Accents</h3>
          <p className="text-xs leading-relaxed">Wipe clean with a barely damp cloth and dry immediately. Never soak timber trays or place them in a dishwasher.</p>
        </div>
      </div>
      {navigate && (
        <div className="text-center mt-8">
          <button type="button" onClick={() => navigate('/collections')} className="pill-btn-dark cursor-pointer">
            Shop DeCorea
          </button>
        </div>
      )}
    </div>
  </div>
);

const PolicyShell: React.FC<{ eyebrow: string; title: string; children: React.ReactNode }> = ({ eyebrow, title, children }) => (
  <div className="bg-[#FAF0E2] min-h-screen py-12 sm:py-16 text-[#0D1B2A]">
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <span className="text-[10.5px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] block mb-2">{eyebrow}</span>
        <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#0D1B2A]">{title}</h1>
      </div>
      <div className="bg-[#FDF7EE] rounded-3xl border border-[#DFD1BC] p-8 sm:p-10 space-y-5 text-sm text-[#4A443D] leading-relaxed">
        {children}
      </div>
    </div>
  </div>
);

export const TermsAndConditionsPage: React.FC<{ navigate?: (path: string) => void }> = () => (
  <PolicyShell eyebrow="Legal" title="Terms & Conditions">
    <p>By accessing and placing orders on DeCorea – Maison &amp; Atelier, you agree to the terms below regarding product display, pricing, payments, and delivery.</p>
    <h2 className="font-serif text-xl font-semibold text-[#0D1B2A]">Product Display &amp; Pricing</h2>
    <p>All product prices are listed in Indian Rupees (INR). Subtle variations in finish, tone, or texture may occur across handcrafted and natural-material items.</p>
    <h2 className="font-serif text-xl font-semibold text-[#0D1B2A]">Orders &amp; Contact</h2>
    <p>For questions about any order or policy, contact us at <a href={`mailto:${CONTACT_EMAIL}`} className="underline text-[#9C6823]">{CONTACT_EMAIL}</a> or call <a href="tel:+918700458551" className="underline text-[#9C6823]">{CONTACT_PHONE}</a>.</p>
  </PolicyShell>
);

export const PrivacyPolicyPage: React.FC<{ navigate?: (path: string) => void }> = () => (
  <PolicyShell eyebrow="Legal" title="Privacy Policy">
    <p>DeCorea respects your privacy and collects only the contact and delivery information required to process orders, provide customer support, and manage your account.</p>
    <h2 className="font-serif text-xl font-semibold text-[#0D1B2A]">Data Usage</h2>
    <p>We never sell personal customer details to third parties. Information is used strictly for order fulfilment, communication, and site experience.</p>
    <h2 className="font-serif text-xl font-semibold text-[#0D1B2A]">Privacy Requests</h2>
    <p>To request updates or deletion of your account data, email <a href={`mailto:${CONTACT_EMAIL}`} className="underline text-[#9C6823]">{CONTACT_EMAIL}</a>.</p>
  </PolicyShell>
);

export const RefundPolicyPage: React.FC<{ navigate?: (path: string) => void }> = () => (
  <PolicyShell eyebrow="Policies" title="Returns & Refunds">
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC]">
      <ShieldCheck className="w-5 h-5 text-[#9C6823] shrink-0 mt-0.5" />
      <p className="text-xs">If an item arrives damaged in transit, please share an unboxing photo or short video within 48 hours of delivery for review and replacement assistance.</p>
    </div>
    <p>To initiate a return or replacement enquiry, reach our support team at <a href={`mailto:${CONTACT_EMAIL}`} className="underline text-[#9C6823]">{CONTACT_EMAIL}</a> or call/WhatsApp <a href={WA_LINK} className="underline text-[#9C6823]">{CONTACT_PHONE}</a> with your Order ID.</p>
  </PolicyShell>
);

export const ShippingPolicyPage: React.FC<{ navigate?: (path: string) => void }> = () => (
  <PolicyShell eyebrow="Policies" title="Shipping & Delivery">
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC]">
      <Truck className="w-5 h-5 text-[#9C6823] shrink-0 mt-0.5" />
      <p className="text-xs">DeCorea ships across India in protective packaging tailored for glassware, ceramic tableware, lighting, and metal decor.</p>
    </div>
    <p>Estimated dispatch and courier tracking details are shared once your order is confirmed. For urgent delivery queries, contact <a href={`mailto:${CONTACT_EMAIL}`} className="underline text-[#9C6823]">{CONTACT_EMAIL}</a> or <a href="tel:+918700458551" className="underline text-[#9C6823]">{CONTACT_PHONE}</a>.</p>
  </PolicyShell>
);
