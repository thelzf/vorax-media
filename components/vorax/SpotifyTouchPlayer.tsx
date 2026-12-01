'use client';

import {
  Heart,
  LogIn,
  Pause,
  Play,
  Repeat2,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  formatPlaybackTime,
  playbackPercent,
  spotifyConnectionMessage,
  spotifyViewMode,
} from '../../lib/spotify-player.mjs';
import { TouchButton } from './TouchButton';
import type { useSpotifyPlayer } from './useSpotifyPlayer';

type Player = ReturnType<typeof useSpotifyPlayer>;

type Props = {
  player: Player;
  connected: boolean;
  onLogin: () => void;
  authError?: string;
};

export function SpotifyTouchPlayer({
  player,
  connected,
  onLogin,
  authError = '',
}: Props) {
  const duration = player.track.durationMs || 1;
  const progress = playbackPercent(player.positionMs, duration);
  const isReady = connected && player.status === 'ready';
  const connectionMessage = spotifyConnectionMessage({
    connected,
    status: player.status,
    error: player.error,
    authError,
    hasTrack: Boolean(player.track.uri),
  });

  if (spotifyViewMode(connected) === 'connect') {
    return (
      <>
        <section
          className="spotifyDisconnectedPanel"
          aria-label="Spotify desconectado"
        >
          <div className="spotifyDisconnectedBrand">
            <span className="spotifyDisconnectedIcon" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <b>Spotify</b>
          </div>
          <h2>Conecte sua conta Premium</h2>
          <p className={authError ? 'spotifyAuthError' : ''}>
            {authError ||
              'Acesse suas músicas, playlists e dispositivos diretamente pelo VORAX OS.'}
          </p>
          <button
            className="spotifyConnectButton"
            onClick={onLogin}
            aria-label="Conectar ao Spotify"
          >
            <LogIn />
            Conectar Spotify
          </button>
        </section>
        <div className="spotifyDisconnectedFooter" aria-hidden="true">
          <span>Nenhuma mídia conectada</span>
        </div>
      </>
    );
  }

  return (
    <div className="spotifyLiveLayer" aria-label="Player Spotify conectado">
      {player.track.cover && (
        <>
          {/* oxlint-disable-next-line next/no-img-element -- Spotify supplies remote artwork at runtime. */}
          <img
            className="spotifyLiveCover"
            src={player.track.cover}
            alt={`Capa de ${player.track.title}`}
          />
          {/* oxlint-disable-next-line next/no-img-element -- The same runtime artwork is mirrored in the footer. */}
          <img
            className="spotifyFooterCover"
            src={player.track.cover}
            alt=""
            aria-hidden="true"
          />
        </>
      )}
      <div className="spotifyLiveInfo">
        <b>{player.track.title || 'Spotify conectado'}</b>
        <span>
          {player.track.artist || 'Abra o Spotify e escolha uma música'}
        </span>
      </div>
      <div className="spotifyFooterInfo">
        <b>{player.track.title || 'Spotify'}</b>
        <span>{player.track.artist || 'Conectado'}</span>
      </div>
      <input
        aria-label="Progresso da música"
        className="spotifyLiveProgress"
        type="range"
        min={0}
        max={duration}
        step={1000}
        value={Math.min(player.positionMs, duration)}
        disabled={!isReady}
        style={{ '--spotify-progress': `${progress}%` } as React.CSSProperties}
        onChange={(event) => player.seek(Number(event.target.value))}
      />
      <span className="spotifyLiveElapsed">
        {formatPlaybackTime(player.positionMs)}
      </span>
      <span className="spotifyLiveDuration">
        {formatPlaybackTime(duration)}
      </span>

      <TouchButton
        label="Aleatório"
        className={`spotifyControl shuffleControl ${player.shuffle ? 'controlActive' : ''}`}
        style={{ left: 449, top: 329, width: 74, height: 62 }}
        disabled={!isReady}
        onActivate={player.toggleShuffle}
      >
        <Shuffle />
      </TouchButton>
      <TouchButton
        label="Música anterior"
        className="spotifyControl"
        style={{ left: 534, top: 329, width: 74, height: 62 }}
        disabled={!isReady}
        onActivate={player.previous}
      >
        <SkipBack />
      </TouchButton>
      <TouchButton
        label={player.paused ? 'Reproduzir' : 'Pausar'}
        className="spotifyControl mainPlayControl roundZone"
        style={{ left: 625, top: 318, width: 82, height: 80 }}
        disabled={!isReady || !player.track.uri}
        onActivate={player.togglePlay}
      >
        {player.paused ? <Play /> : <Pause />}
      </TouchButton>
      <TouchButton
        label="Próxima música"
        className="spotifyControl"
        style={{ left: 727, top: 329, width: 74, height: 62 }}
        disabled={!isReady}
        onActivate={player.next}
      >
        <SkipForward />
      </TouchButton>
      <TouchButton
        label="Modo de repetição"
        className={`spotifyControl ${player.repeatMode ? 'controlActive' : ''}`}
        style={{ left: 813, top: 329, width: 74, height: 62 }}
        disabled={!isReady}
        onActivate={player.cycleRepeat}
      >
        {player.repeatMode === 2 ? <Repeat1 /> : <Repeat2 />}
      </TouchButton>
      <TouchButton
        label={player.favorite ? 'Remover dos favoritos' : 'Favoritar música'}
        className={`spotifyControl favoriteControl ${player.favorite ? 'controlActive' : ''}`}
        style={{ left: 823, top: 181, width: 78, height: 72 }}
        disabled={!isReady || !player.track.uri}
        onActivate={player.toggleFavorite}
      >
        <Heart fill={player.favorite ? 'currentColor' : 'none'} />
      </TouchButton>

      {connectionMessage && (
        <div className="spotifyConnectionState">
          {connectionMessage}
        </div>
      )}
    </div>
  );
}
