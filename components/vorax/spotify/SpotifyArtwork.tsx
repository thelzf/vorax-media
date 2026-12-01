'use client';
/* oxlint-disable next/no-img-element */

import { Disc3 } from 'lucide-react';
import { useState } from 'react';

export function SpotifyArtwork({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState('');
  if (!src || failedSrc === src) {
    return (
      <span className={`spotifyAppArtwork spotifyAppArtworkFallback ${className}`}>
        <Disc3 aria-hidden="true" />
        <span className="sr-only">Sem capa para {alt}</span>
      </span>
    );
  }
  return (
    <img
      className={`spotifyAppArtwork ${className}`}
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
}
