import React from 'react';

/** Subtle floating concierge chat button (Font Awesome), matched to DeCorea obsidian-navy & gold. */
export const WhatsAppFloat: React.FC = () => {
  const text = encodeURIComponent('Hello DeCorea Concierge, I would love assistance selecting a piece for my home.');
  return (
    <a
      href={`https://wa.me/919800012345?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Speak with DeCorea Concierge"
      title="Concierge"
      className="b4p-wa-float fixed right-5 sm:right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0D1B2A] text-[#E5CAA0] border border-[#9C6823]/60 shadow-[0_12px_28px_-8px_rgba(7,13,21,0.55)] transition-all duration-300 hover:bg-[#9C6823] hover:text-white hover:-translate-y-1 hover:shadow-[0_18px_32px_-8px_rgba(156,104,35,0.5)]"
    >
      <i className="fa-regular fa-comment-dots text-lg" aria-hidden="true" />
    </a>
  );
};

export default WhatsAppFloat;
