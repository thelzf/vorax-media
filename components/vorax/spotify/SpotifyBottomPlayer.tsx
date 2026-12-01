import { Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  formatPlaybackTime,
  playbackPercent,
} from '../../../lib/spotify-player.mjs';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from './SpotifyArtwork';

export function SpotifyBottomPlayer({
  player,
  volume,
  onVolume,
}: {
  player: ReturnType<typeof useSpotifyPlayer>;
  volume: number;
  onVolume: (value: number) => void;
}) {
  const hasTrack = Boolean(player.track.uri);
  const progress = playbackPercent(player.positionMs, player.track.durationMs);
  return (
    <section className="spotifyAppBottomPlayer" aria-label="Player do Spotify">
      <div className="spotifyAppBottomTrack">
        <SpotifyArtwork src={player.track.cover} alt={player.track.title || 'Spotify'} />
        <span>
          <b>{player.track.title || 'Spotify conectado'}</b>
          <small>{player.track.artist || (player.canPlay ? 'Escolha uma música' : 'Preparando player…')}</small>
        </span>
      </div>
      <div className="spotifyAppBottomTransport">
        <button onClick={player.previous} disabled={!player.canPlay} aria-label="Música anterior">
          <SkipBack />
        </button>
        <button className="isPrimary" onClick={player.togglePlay} disabled={!player.canPlay || !hasTrack} aria-label={player.paused ? 'Reproduzir' : 'Pausar'}>
          {player.paused ? <Play /> : <Pause />}
        </button>
        <button onClick={player.next} disabled={!player.canPlay} aria-label="Próxima música">
          <SkipForward />
        </button>
      </div>
      <div className="spotifyAppBottomProgress">
        <span>{formatPlaybackTime(player.positionMs)}</span>
        <input
          aria-label="Posição da música"
          type="range"
          min="0"
          max={Math.max(player.track.durationMs, 1)}
          value={Math.min(player.positionMs, Math.max(player.track.durationMs, 1))}
          disabled={!player.canPlay || !hasTrack}
          style={{ '--spotify-app-progress': `${progress}%` } as CSSProperties}
          onChange={(event) => void player.seek(Number(event.target.value))}
        />
        <span>{formatPlaybackTime(player.track.durationMs)}</span>
      </div>
      <label className="spotifyAppBottomVolume">
        <Volume2 />
        <input
          aria-label="Volume"
          type="range"
          min="0"
          max="100"
          value={volume}
          disabled={!player.canPlay}
          onChange={(event) => {
            const value = Number(event.target.value);
            onVolume(value);
            void player.setVolume(value);
          }}
        />
        <b>{volume}%</b>
      </label>
    </section>
  );
}
