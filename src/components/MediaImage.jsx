import React, { useEffect, useMemo, useState } from 'react';
import { fallbackImage } from '../utils/helpers.js';

export default function MediaImage({
  src,
  alt,
  className = '',
  fit = 'cover',
  fallbackLabel = 'GIGA',
  fallbackAccent = '1fd989',
}) {
  const fallbackSrc = useMemo(() => fallbackImage(fallbackLabel || alt || 'GIGA', fallbackAccent), [alt, fallbackAccent, fallbackLabel]);
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
  }, [fallbackSrc, src]);

  return (
    <img
      className={`media-img ${className}`}
      src={currentSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      data-fit={fit}
      onError={() => setCurrentSrc(fallbackSrc)}
    />
  );
}
