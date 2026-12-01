'use client';
/* oxlint-disable typescript/no-explicit-any */

import { Heart, History, Pause, Play, Repeat2, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import type { CSSProperties } from 'react';
import { formatPlaybackTime, playbackPercent } from '../../../lib/spotify-player.mjs';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from './SpotifyArtwork';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';

export function SpotifyHomeView({
  catalog,
  player,
  dispatch,
  onReconnect,
}: {
  catalog: ReturnType<typeof useSpotifyCatalog>;
  player: ReturnType<typeof useSpotifyPlayer>;
  dispatch: (action: Record<string, unknown>) => void;
  onReconnect: () => void;
}) {
  const { home } = catalog;
  if (home.loading && home.playlists.length === 0 && home.top.length === 0) {
    return <SpotifyStatusPanel loading />;
  }
  if (home.error && home.playlists.length === 0 && home.top.length === 0) {
    return <SpotifyStatusPanel error={home.error} onRetry={catalog.retry} onReconnect={onReconnect} />;
  }

  const fallback = home.top[0] || home.recent[0] || home.liked[0] || null;
  const featured = player.track.uri
    ? {
        uri: player.track.uri,
        name: player.track.title,
        subtitle: player.track.artist,
        image: player.track.cover,
        durationMs: player.track.durationMs,
      }
    : fallback;
  const featuredIsActive = Boolean(featured?.uri && featured.uri === player.track.uri);
  const featuredPosition = featuredIsActive ? player.positionMs : 0;
  const featuredPaused = featuredIsActive ? player.paused : true;
  const progress = playbackPercent(featuredPosition, featured?.durationMs || 0);
  const likedUris = new Set(home.liked.map((track: any) => track.uri));

  const playFeatured = () => {
    if (!featured?.uri) return;
    if (featuredIsActive) void player.togglePlay();
    else void player.playTrack(featured.uri);
  };
  const toggleFavorite = async (track: any) => {
    if (!track?.uri) return;
    const isLiked = featuredIsActive && track.uri === featured?.uri
      ? player.favorite
      : likedUris.has(track.uri);
    if (featuredIsActive && track.uri === featured?.uri) await player.toggleFavorite();
    else await player.setTrackFavorite(track.uri, !isLiked);
    await catalog.loadHome(true);
  };

  return (
    <div className="spotifyDashboardHome">
      {home.warning && <output className="spotifyHomeWarning">{home.warning}</output>}
      <section className="spotifyFeaturedPlayer" aria-label="Reprodução atual">
        <SpotifyArtwork src={featured?.image} alt={featured?.name || 'Spotify'} />
        <div className="spotifyFeaturedCopy">
          <div className="spotifyFeaturedTitle">
            <span>
              <b>{featured?.name || 'Escolha uma música'}</b>
              <small>{featured?.subtitle || 'Spotify conectado'}</small>
            </span>
            <button
              className={(featuredIsActive ? player.favorite : likedUris.has(featured?.uri)) ? 'isActive' : ''}
              onClick={() => void toggleFavorite(featured)}
              disabled={!featured?.uri}
              aria-label="Curtir música"
            ><Heart /></button>
          </div>
          <input
            className="spotifyFeaturedProgress"
            aria-label="Posição da música"
            type="range"
            min="0"
            max={Math.max(featured?.durationMs || 0, 1)}
            value={Math.min(featuredPosition, Math.max(featured?.durationMs || 0, 1))}
            disabled={!player.canPlay || !featuredIsActive}
            style={{ '--spotify-featured-progress': `${progress}%` } as CSSProperties}
            onChange={(event) => void player.seek(Number(event.target.value))}
          />
          <div className="spotifyFeaturedTimes">
            <span>{formatPlaybackTime(featuredPosition)}</span>
            <span>{formatPlaybackTime(featured?.durationMs || 0)}</span>
          </div>
          <div className="spotifyFeaturedControls">
            <button className={player.shuffle ? 'isActive' : ''} onClick={player.toggleShuffle} disabled={!player.canPlay} aria-label="Alternar ordem aleatória"><Shuffle /></button>
            <button onClick={player.previous} disabled={!player.canPlay} aria-label="Música anterior"><SkipBack /></button>
            <button className="isPrimary" onClick={playFeatured} disabled={!player.canPlay || !featured?.uri} aria-label={featuredPaused ? 'Reproduzir' : 'Pausar'}>
              {featuredPaused ? <Play /> : <Pause />}
            </button>
            <button onClick={player.next} disabled={!player.canPlay} aria-label="Próxima música"><SkipForward /></button>
            <button className={player.repeatMode ? 'isActive' : ''} onClick={player.cycleRepeat} disabled={!player.canPlay} aria-label="Alternar repetição"><Repeat2 /></button>
          </div>
        </div>
      </section>

      <section className="spotifyDashboardPanel spotifyPlaylistsPanel">
        <div className="spotifyDashboardTitle">
          <h2>Suas playlists</h2>
          <button onClick={() => dispatch({ type: 'spotifySelectTab', tab: 'playlists' })}>Ver todas <span>›</span></button>
        </div>
        <div className="spotifyDashboardCardGrid">
          {home.playlists.slice(0, 5).map((playlist: any) => (
            <button className="spotifyDashboardCard" key={playlist.id} onClick={() => dispatch({ type: 'spotifyOpen', route: { kind: 'playlist', id: playlist.id } })}>
              <SpotifyArtwork src={playlist.image} alt={playlist.name} />
              <b>{playlist.name}</b>
            </button>
          ))}
        </div>
      </section>

      <section className="spotifyDashboardPanel spotifyTopPanel">
        <div className="spotifyDashboardTitle">
          <h2><span className="spotifyTitleBars" /> Mais ouvidas</h2>
          <button onClick={() => dispatch({ type: 'spotifySelectTab', tab: 'liked' })}>Ver todas <span>›</span></button>
        </div>
        <div className="spotifyTopTracks">
          {home.top.slice(0, 4).map((track: any) => {
            const active = player.track.uri === track.uri;
            return (
              <div className={`spotifyCompactTrack ${active ? 'isActive' : ''}`} key={track.id}>
                <SpotifyArtwork src={track.image} alt={track.name} />
                <span><b>{track.name}</b><small>{track.subtitle}</small></span>
                <button className={likedUris.has(track.uri) ? 'isActive' : ''} onClick={() => void toggleFavorite(track)} aria-label={`Curtir ${track.name}`}><Heart /></button>
                <button onClick={() => void player.playTrack(track.uri)} disabled={!player.canPlay} aria-label={`Reproduzir ${track.name}`}>{active && !player.paused ? <Pause /> : <Play />}</button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="spotifyDashboardPanel spotifyRecentPanel">
        <div className="spotifyDashboardTitle">
          <h2><History /> Tocados recentemente</h2>
          <button onClick={() => dispatch({ type: 'spotifySelectTab', tab: 'library' })}>Ver todas <span>›</span></button>
        </div>
        <div className="spotifyRecentGrid">
          {home.recent.slice(0, 5).map((track: any, index: number) => (
            <button key={`${track.id}-${track.playedAt || index}`} onClick={() => void player.playTrack(track.uri)} disabled={!player.canPlay}>
              <SpotifyArtwork src={track.image} alt={track.name} />
              <b>{track.name}</b>
              <small>{track.subtitle}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
