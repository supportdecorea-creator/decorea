import React from 'react';
import { MapPin, Clock, Phone, Mail } from 'lucide-react';

const SHOWROOMS = [
  {
    city: 'New Delhi',
    name: 'Mehrauli Design Flagship',
    address: 'One Style Mile, Kalka Das Marg, Mehrauli, New Delhi 110030',
    hours: 'Mon – Sun, 11:00 am – 7:30 pm',
    phone: '+91 11 4567 8900',
    email: 'delhi@decorea.in',
  },
  {
    city: 'Mumbai',
    name: 'Kala Ghoda Atelier',
    address: '14 Rampart Row, Kala Ghoda, Fort, Mumbai 400001',
    hours: 'Mon – Sun, 11:00 am – 8:00 pm',
    phone: '+91 22 4567 8901',
    email: 'mumbai@decorea.in',
  },
  {
    city: 'Bengaluru',
    name: 'Lavelle Road Salon',
    address: '28 Vittal Mallya Road, Ashok Nagar, Bengaluru 560001',
    hours: 'Mon – Sat, 10:30 am – 7:30 pm',
    phone: '+91 80 4567 8902',
    email: 'bengaluru@decorea.in',
  },
];

export const StoreLocatorPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => (
  <div className="bg-[#F4EFE6] decorea-linen-bg min-h-screen text-[#1C1916] pb-24">
    <section className="bg-[#EAE2D3] border-b border-[#D8CEBE] py-16 px-4 text-center">
      <p className="text-[10px] tracking-[0.28em] uppercase text-[#B08956] font-medium">
        Visit Our Spaces
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#1E2B3A] mt-2">
        Showrooms &amp; Ateliers
      </h1>
      <p className="text-sm text-[#6B655D] max-w-xl mx-auto mt-3">
        Experience DeCorea wall art, fine porcelain dining, sculptural lighting, and custom textiles in person.
      </p>
    </section>

    <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
      {SHOWROOMS.map((s) => (
        <div key={s.city} className="border border-[#E6E0D6] bg-[#FBF9F5] p-8 flex flex-col">
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#B08956]">{s.city}</p>
          <h2 className="font-serif text-2xl text-[#1E2B3A] mt-1">{s.name}</h2>
          <div className="mt-5 space-y-3 text-xs text-[#5C554B] flex-1">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#B08956] shrink-0 mt-0.5" />
              <span>{s.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#B08956] shrink-0" />
              <span>{s.hours}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#B08956] shrink-0" />
              <span>{s.phone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#B08956] shrink-0" />
              <span>{s.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="mt-6 decorea-link-underline self-start cursor-pointer"
          >
            Book Private Viewing
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default StoreLocatorPage;
