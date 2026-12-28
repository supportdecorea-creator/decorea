import React, { useState } from 'react';

export const DECOR_FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
];

export const DEFAULT_PLANT_IMAGE = DECOR_FALLBACK_IMAGES[0];
export const PLANT_FALLBACK_IMAGES = DECOR_FALLBACK_IMAGES;

export const sanitizePlantImageUrl = (url?: string): string => {
  if (!url) return DEFAULT_PLANT_IMAGE;
  return url;
};

export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.currentTarget;
  if (!target.src.includes(DEFAULT_PLANT_IMAGE)) {
    target.src = DEFAULT_PLANT_IMAGE;
  }
};

interface PlantImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  className?: string;
  fallbackSrc?: string;
}

export const PlantImage: React.FC<PlantImageProps> = ({
  src,
  alt = 'DeCorea',
  className = '',
  fallbackSrc = DEFAULT_PLANT_IMAGE,
  ...rest
}) => {
  const cleanSrc = sanitizePlantImageUrl(src);
  const [imgSrc, setImgSrc] = useState<string>(cleanSrc || fallbackSrc);
  const [hasError, setHasError] = useState(false);

  React.useEffect(() => {
    setHasError(false);
    setImgSrc(sanitizePlantImageUrl(src) || fallbackSrc);
  }, [src, fallbackSrc]);

  const onError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={imgSrc || fallbackSrc}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={onError}
      {...rest}
    />
  );
};
