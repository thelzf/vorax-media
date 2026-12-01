import { Pause, Play } from 'lucide-react';
import { formatPlaybackTime } from '../../../lib/spotify-player.mjs';
import { SpotifyArtwork } from './SpotifyArtwork';

export function SpotifyTrackRow({
  track,
  active = false,
  disabled = false,
  onPlay,
  index,
}: {
  track: {
    name: string;
    subtitle: string;
    image?: string;
    durationMs: number;
  };
  active?: boolean;
  disabled?: boolean;
  onPlay: () => void;
  index?: number;
}) {
  return (
    <button
      className={`spotifyAppTrackRow ${active ? 'isActive' : ''}`}
      onClick={onPlay}
      disabled={disabled}
      aria-label={`Reproduzir ${track.name}, ${track.subtitle}`}
    >
      {typeof index === 'number' ? (
        <span className="spotifyAppTrackIndex">{index + 1}</span>
      ) : (
        <SpotifyArtwork src={track.image} alt={track.name} />
      )}
      <span className="spotifyAppTrackCopy">
        <b>{track.name}</b>
        <small>{track.subtitle}</small>
      </span>
      <span className="spotifyAppTrackDuration">
        {formatPlaybackTime(track.durationMs)}
      </span>
      <span className="spotifyAppTrackPlay" aria-hidden="true">
        {active ? <Pause /> : <Play />}
      </span>
    </button>
  );
}
