'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

export default function ImageWithFallback({
  src,
  fallbackSrc,
  alt,
  ...rest
}) {
  const [imgSrc, setImgSrc] = useState(src);

  // Sync state if the initial src prop changes downstream
  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  return (
    <Image
      {...rest}
      alt={alt}
      src={imgSrc}
      onError={() => {
        setImgSrc(fallbackSrc);
      }}
    />
  );
}
