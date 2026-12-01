'use client';
/* oxlint-disable typescript/no-explicit-any, react-hooks/exhaustive-deps */

import { Mic2, Play, Users } from 'lucide-react';
import { useEffect } from 'react';
import { spotifyDetailPlayTarget } from '../../../lib/spotify-catalog.mjs';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from './SpotifyArtwork';
import { SpotifyMediaCard } from './SpotifyMediaCard';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export function SpotifyArtistView({
  id,
  catalog,
  player,
  dispatch,
  onReconnect,
}: {
  id: string;
  catalog: ReturnType<typeof useSpotifyCatalog>;
  player: ReturnType<typeof useSpotifyPlayer>;
  dispatch: (action: Record<string, unknown>) => void;
  onReconnect: () => void;
}) {
  useEffect(() => {
    void catalog.loadArtist(id);
  }, [id]);

  const details = catalog.details;
  const entity = details.kind === 'artist' ? details.entity : null;
  const tracks = details.kind === 'artist' ? details.tracks : [];
  const albums = details.kind === 'artist' ? details.albums : [];
  const target = spotifyDetailPlayTarget('artist', entity, tracks);

  if (details.loading && !entity) return <SpotifyStatusPanel loading />;
  if (details.error && !entity) {
    return <SpotifyStatusPanel error={details.error} onRetry={catalog.retry} onReconnect={onReconnect} />;
  }
  if (!entity) return <SpotifyStatusPanel empty title="Artista não encontrado." />;

  return (
    <article className="spotifyAppDetail spotifyAppArtistDetail">
      <header className="spotifyAppDetailHero isArtist">
        <SpotifyArtwork src={entity.image} alt={entity.name} className="spotifyAppDetailArtwork" />
        <div className="spotifyAppDetailHeroCopy">
          <span className="spotifyAppDetailEyebrow"><Mic2 /> Artista</span>
          <h1>{entity.name}</h1>
          <div className="spotifyAppDetailMeta">
            <span><Users /> {entity.followers.toLocaleString('pt-BR')} seguidores</span>
            {entity.genres?.slice(0, 3).map((genre: string) => <span key={genre}>{genre}</span>)}
          </div>
          <button
            className="spotifyAppPrimaryPlay"
            disabled={!player.canPlay || !target}
            onClick={() => target?.type === 'track' && void player.playTrack(target.trackUri)}
          >
            <Play fill="currentColor" /> Reproduzir artista
          </button>
        </div>
      </header>

      {details.error && (
        <SpotifyStatusPanel error={details.error} onRetry={catalog.retry} onReconnect={onReconnect} />
      )}
      <div className="spotifyAppDetailColumns">
        <section className="spotifyAppDetailBody">
          <h2>Mais ouvidas</h2>
          {tracks.map((track: any, index: number) => (
            <SpotifyTrackRow
              key={`${track.id}-${index}`}
              track={track}
              index={index}
              active={player.track.uri === track.uri}
              disabled={!player.canPlay}
              onPlay={() => void player.playTrack(track.uri)}
            />
          ))}
        </section>
        <section className="spotifyAppDetailAlbums">
          <h2>Discografia</h2>
          <div className="spotifyAppDetailAlbumGrid">
            {albums.map((album: any) => (
              <SpotifyMediaCard
                key={album.id}
                item={album}
                badge={album.year}
                onOpen={() => dispatch({ type: 'spotifyOpen', route: { kind: 'album', id: album.id } })}
              />
            ))}
          </div>
          {details.next && (
            <button className="spotifyAppLoadMore" disabled={details.loading} onClick={() => void catalog.loadArtist(id, true)}>
              {details.loading ? 'Carregando…' : 'Ver mais álbuns'}
            </button>
          )}
        </section>
      </div>
    </article>
  );
}
