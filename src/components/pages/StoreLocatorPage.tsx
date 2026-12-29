import React from 'react';
import { Mail, Phone, Clock, MessageCircle } from 'lucide-react';

export const StoreLocatorPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => (
  <div className="bg-[#FAF0E2] min-h-screen text-[#0D1B2A] pb-24">
    <section className="bg-[#F2E5D2] border-b border-[#DFD1BC] py-16 px-4 text-center">
      <p className="text-[10px] tracking-[0.28em] uppercase text-[#9C6823] font-semibold">
        Connect With DeCorea
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#0D1B2A] mt-2">
        Online Atelier &amp; Support
      </h1>
      <p className="text-sm text-[#6C6052] max-w-xl mx-auto mt-3 leading-relaxed">
        DeCorea – Maison &amp; Atelier operates online across India, offering home decor, sculptural lighting, and dining collections delivered directly to your door.
      </p>
    </section>

    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="rounded-3xl border border-[#DFD1BC] bg-[#FDF7EE] p-8 sm:p-10 shadow-[0_14px_32px_-26px_rgba(13,27,42,0.2)] space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#9C6823] font-semibold">Customer Care &amp; Styling Enquiries</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#0D1B2A]">Speak with Our Team</h2>
          <p className="text-xs sm:text-sm text-[#6C6052] max-w-md mx-auto">
            For product details, bulk or gifting orders, or delivery support, reach us directly through email, phone, or WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <a
            href="mailto:support.decorea@gmail.com"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors"
          >
            <Mail className="w-4 h-4 text-[#9C6823] shrink-0" />
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Email</span>
              <span className="font-semibold text-[#0D1B2A] truncate block">support.decorea@gmail.com</span>
            </div>
          </a>

          <a
            href="tel:+918700458551"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#9C6823] shrink-0" />
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Phone</span>
              <span className="font-semibold text-[#0D1B2A]">+91 87004 58551</span>
            </div>
          </a>

          <a
            href="https://wa.me/918700458551"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC] hover:border-[#9C6823] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#9C6823] shrink-0" />
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">WhatsApp</span>
              <span className="font-semibold text-[#0D1B2A]">Chat with DeCorea</span>
            </div>
          </a>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF0E2] border border-[#DFD1BC]">
            <Clock className="w-4 h-4 text-[#9C6823] shrink-0" />
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6C6052]">Support Hours</span>
              <span className="font-semibold text-[#0D1B2A]">Mon – Sat, 10 am – 7 pm IST</span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="px-6 py-3 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold tracking-[0.06em] transition-colors cursor-pointer"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="px-6 py-3 rounded-xl border border-[#0D1B2A] text-[#0D1B2A] hover:bg-[#F2E5D2] text-xs font-semibold tracking-[0.06em] transition-colors cursor-pointer"
          >
            Browse Collections
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default StoreLocatorPage;
