import type { ReactNode } from 'react';
import { PlaylistArtwork } from './PlaylistArtwork';
import { SpotifyArtwork } from './SpotifyArtwork';

export function SpotifyMediaCard({
  item,
  onOpen,
  badge,
  playlist,
}: {
  item: { name: string; subtitle?: string; image?: string };
  onOpen: () => void;
  badge?: ReactNode;
  playlist?: boolean;
}) {
  return (
    <button className="spotifyAppMediaCard" onClick={onOpen} aria-label={`Abrir ${item.name}`}>
      {playlist ? <PlaylistArtwork src={item.image} name={item.name} /> : <SpotifyArtwork src={item.image} alt={item.name} />}
      <span className="spotifyAppMediaCardCopy">
        <b>{item.name}</b>
        <small>{item.subtitle}</small>
      </span>
      {badge && <span className="spotifyAppMediaBadge">{badge}</span>}
    </button>
  );
}
