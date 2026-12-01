import type { ReactNode } from 'react';
import { SpotifyArtwork } from './SpotifyArtwork';

export function SpotifyMediaCard({
  item,
  onOpen,
  badge,
}: {
  item: { name: string; subtitle?: string; image?: string };
  onOpen: () => void;
  badge?: ReactNode;
}) {
  return (
    <button className="spotifyAppMediaCard" onClick={onOpen} aria-label={`Abrir ${item.name}`}>
      <SpotifyArtwork src={item.image} alt={item.name} />
      <span className="spotifyAppMediaCardCopy">
        <b>{item.name}</b>
        <small>{item.subtitle}</small>
      </span>
      {badge && <span className="spotifyAppMediaBadge">{badge}</span>}
    </button>
  );
}
