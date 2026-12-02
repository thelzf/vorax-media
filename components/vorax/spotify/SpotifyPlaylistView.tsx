'use client';
/* oxlint-disable typescript/no-explicit-any, react-hooks/exhaustive-deps */

import { ListMusic, Play, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import { spotifyDetailPlayTarget } from '../../../lib/spotify-catalog.mjs';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { PlaylistArtwork } from './PlaylistArtwork';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export function SpotifyPlaylistView({
  id,
  catalog,
  player,
  onReconnect,
}: {
  id: string;
  catalog: ReturnType<typeof useSpotifyCatalog>;
  player: ReturnType<typeof useSpotifyPlayer>;
  onReconnect: () => void;
}) {
  useEffect(() => {
    void catalog.loadPlaylist(id);
  }, [id]);

  const details = catalog.details;
  const entity = details.kind === 'playlist' ? details.entity : null;
  const tracks = details.kind === 'playlist' ? details.tracks : [];
  const target = spotifyDetailPlayTarget('playlist', entity, tracks);
  const playAll = () => {
    if (target?.type === 'context') {
      void player.playContext(target.contextUri, target.offsetUri);
    }
  };

  if (details.loading && !entity) return <SpotifyStatusPanel loading />;
  if (details.error && !entity) {
    return <SpotifyStatusPanel error={details.error} onRetry={catalog.retry} onReconnect={onReconnect} />;
  }
  if (!entity) return <SpotifyStatusPanel empty title="Playlist não encontrada." />;

  return (
    <article className="spotifyAppDetail spotifyAppPlaylistDetail">
      <header className="spotifyAppDetailHero">
        <PlaylistArtwork src={entity.image} name={entity.name} className="spotifyAppDetailArtwork" />
        <div className="spotifyAppDetailHeroCopy">
          <span className="spotifyAppDetailEyebrow"><ListMusic /> Playlist</span>
          <h1>{entity.name}</h1>
          {entity.description && <p>{entity.description}</p>}
          <div className="spotifyAppDetailMeta">
            <b>{entity.subtitle || 'Spotify'}</b>
            <span>{entity.total || tracks.length} músicas</span>
          </div>
          <button className="spotifyAppPrimaryPlay" onClick={playAll} disabled={!player.canPlay || !target}>
            <Play fill="currentColor" /> Reproduzir playlist
          </button>
        </div>
      </header>

      {details.error && (
        <output className="spotifyAppDetailNotice">
          <ShieldAlert />
          <span><b>Playlist carregada parcialmente.</b>{details.error.message}</span>
          <button onClick={catalog.retry}>Tentar carregar músicas</button>
        </output>
      )}

      <section className="spotifyAppDetailBody" aria-label={`Músicas de ${entity.name}`}>
        {tracks.length === 0 && !details.loading && !details.error && (
          <SpotifyStatusPanel empty title="Esta playlist ainda não possui músicas disponíveis." />
        )}
        {tracks.map((track: any, index: number) => (
          <SpotifyTrackRow
            key={`${track.id}-${index}`}
            track={track}
            index={index}
            active={player.track.uri === track.uri}
            disabled={!player.canPlay}
            onPlay={() => void player.playContext(entity.uri, track.uri)}
          />
        ))}
        {details.next && (
          <button className="spotifyAppLoadMore" disabled={details.loading} onClick={() => void catalog.loadPlaylist(id, true)}>
            {details.loading ? 'Carregando…' : 'Carregar mais músicas'}
          </button>
        )}
      </section>
    </article>
  );
}
