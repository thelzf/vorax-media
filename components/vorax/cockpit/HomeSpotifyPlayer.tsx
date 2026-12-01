import { Heart, Pause, Play, Repeat2, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import type { CSSProperties } from 'react';
import { formatPlaybackTime, playbackPercent } from '../../../lib/spotify-player.mjs';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from '../spotify/SpotifyArtwork';

export function HomeSpotifyPlayer({
  player,
  connected,
  onConnect,
  onOpen,
}: {
  player: ReturnType<typeof useSpotifyPlayer>;
  connected: boolean;
  onConnect: () => void;
  onOpen: () => void;
}) {
  const hasTrack = Boolean(player.track.uri);
  const progress = playbackPercent(player.positionMs, player.track.durationMs);
  return (
    <div className="homeSpotifyPlayer">
      <button className="homeSpotifyBrand" onClick={onOpen} aria-label="Abrir Spotify">
        <span className="spotifyLogo"><i /><i /><i /></span><b>Spotify</b>
      </button>
      {!connected ? (
        <div className="homeSpotifyConnect">
          <div className="spotifyAppArtwork spotifyAppArtworkFallback"><Play /></div>
          <span><b>Spotify desconectado</b><small>Conecte sua conta para reproduzir músicas.</small></span>
          <button onClick={onConnect}>Conectar</button>
        </div>
      ) : (
        <div className="homeSpotifyNow">
          <SpotifyArtwork src={player.track.cover} alt={player.track.title || 'Spotify'} />
          <div className="homeSpotifyCopy">
            <div className="homeSpotifyTitle">
              <span><b>{player.track.title || 'Spotify conectado'}</b><small>{player.track.artist || 'Escolha uma música'}</small></span>
              <button onClick={player.toggleFavorite} disabled={!hasTrack} className={player.favorite ? 'isActive' : ''} aria-label="Favoritar"><Heart /></button>
            </div>
            <input
              aria-label="Posição da música"
              type="range"
              min="0"
              max={Math.max(player.track.durationMs, 1)}
              value={Math.min(player.positionMs, Math.max(player.track.durationMs, 1))}
              disabled={!player.canPlay || !hasTrack}
              style={{ '--home-spotify-progress': `${progress}%` } as CSSProperties}
              onChange={(event) => void player.seek(Number(event.target.value))}
            />
            <div className="homeSpotifyTimes"><span>{formatPlaybackTime(player.positionMs)}</span><span>{formatPlaybackTime(player.track.durationMs)}</span></div>
            <div className="homeSpotifyControls">
              <button onClick={player.toggleShuffle} disabled={!player.canPlay} className={player.shuffle ? 'isActive' : ''} aria-label="Embaralhar"><Shuffle /></button>
              <button onClick={player.previous} disabled={!player.canPlay} aria-label="Faixa anterior"><SkipBack /></button>
              <button className="isPrimary" onClick={player.togglePlay} disabled={!player.canPlay || !hasTrack} aria-label={player.paused ? 'Reproduzir' : 'Pausar'}>{player.paused ? <Play /> : <Pause />}</button>
              <button onClick={player.next} disabled={!player.canPlay} aria-label="Próxima faixa"><SkipForward /></button>
              <button onClick={player.cycleRepeat} disabled={!player.canPlay} className={player.repeatMode ? 'isActive' : ''} aria-label="Repetição"><Repeat2 /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
