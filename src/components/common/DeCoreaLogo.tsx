import React from 'react';

interface DeCoreaLogoProps {
  size?: number | string;
  className?: string;
  showText?: boolean;
  textColor?: string;
  variant?: 'horizontal' | 'full-circle' | 'icon-only' | 'light' | 'white';
  onClick?: () => void;
}

export const DECOREA_LOGO_SRC = '/decorea-logo.png';
export const DECOREA_LOGO_WHITE_SRC = '/decorea-logo-white.png';

/**
 * Official DeCorea Maison & Atelier horizontal crest logo.
 * No mix-blend-multiply (which darkened cream×cream into a box!) —
 * renders natively against the exact #FAF0E2 header & site background for a zero-seam blend.
 */
export const DeCoreaLogo: React.FC<DeCoreaLogoProps> = ({
  size = 64,
  className = '',
  variant = 'horizontal',
  onClick,
}) => {
  const n = typeof size === 'number' ? size : parseInt(String(size), 10) || 64;
  const h = Math.max(n, 48);

  if (variant === 'white') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center justify-center bg-white cursor-pointer select-none focus:outline-none ${className}`}
        title="DeCorea — Maison & Atelier"
      >
        <img
          src={DECOREA_LOGO_WHITE_SRC}
          alt="DeCorea Maison & Atelier"
          style={{ height: Math.max(n, 36), width: 'auto' }}
          className="object-contain"
          draggable={false}
        />
      </button>
    );
  }

  if (variant === 'light') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center justify-center bg-[#FAF0E2] px-3 py-1.5 rounded-xs shadow-sm cursor-pointer select-none focus:outline-none transition-transform duration-300 hover:scale-[1.03] ${className}`}
        title="DeCorea — Maison & Atelier"
      >
        <img
          src={DECOREA_LOGO_SRC}
          alt="DeCorea Maison & Atelier"
          style={{ height: h, width: 'auto' }}
          className="object-contain"
          draggable={false}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center cursor-pointer select-none focus:outline-none group ${className}`}
      title="DeCorea — Maison & Atelier"
    >
      <img
        src={DECOREA_LOGO_SRC}
        alt="DeCorea Maison & Atelier"
        style={{ height: h, width: 'auto' }}
        className="object-contain transition-transform duration-300 ease-out group-hover:scale-[1.035]"
        draggable={false}
      />
    </button>
  );
};

export default DeCoreaLogo;
