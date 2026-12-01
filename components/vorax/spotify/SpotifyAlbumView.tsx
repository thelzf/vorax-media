'use client';
/* oxlint-disable typescript/no-explicit-any, react-hooks/exhaustive-deps */

import { Disc3, Play } from 'lucide-react';
import { useEffect } from 'react';
import { spotifyDetailPlayTarget } from '../../../lib/spotify-catalog.mjs';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from './SpotifyArtwork';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export function SpotifyAlbumView({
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
    void catalog.loadAlbum(id);
  }, [id]);

  const details = catalog.details;
  const entity = details.kind === 'album' ? details.entity : null;
  const tracks = details.kind === 'album' ? details.tracks : [];
  const target = spotifyDetailPlayTarget('album', entity, tracks);
  const mainArtist = entity?.artists?.[0];

  if (details.loading && !entity) return <SpotifyStatusPanel loading />;
  if (details.error && !entity) {
    return <SpotifyStatusPanel error={details.error} onRetry={catalog.retry} onReconnect={onReconnect} />;
  }
  if (!entity) return <SpotifyStatusPanel empty title="Álbum não encontrado." />;

  return (
    <article className="spotifyAppDetail spotifyAppAlbumDetail">
      <header className="spotifyAppDetailHero">
        <SpotifyArtwork src={entity.image} alt={entity.name} className="spotifyAppDetailArtwork" />
        <div className="spotifyAppDetailHeroCopy">
          <span className="spotifyAppDetailEyebrow"><Disc3 /> Álbum</span>
          <h1>{entity.name}</h1>
          <div className="spotifyAppDetailMeta">
            {mainArtist ? (
              <button className="spotifyAppArtistLink" onClick={() => dispatch({ type: 'spotifyOpen', route: { kind: 'artist', id: mainArtist.id } })}>
                {entity.subtitle}
              </button>
            ) : <b>{entity.subtitle}</b>}
            {entity.year && <span>{entity.year}</span>}
            <span>{entity.total || tracks.length} músicas</span>
          </div>
          <button
            className="spotifyAppPrimaryPlay"
            disabled={!player.canPlay || !target}
            onClick={() => target?.type === 'context' && void player.playContext(target.contextUri, target.offsetUri)}
          >
            <Play fill="currentColor" /> Reproduzir álbum
          </button>
        </div>
      </header>
      {details.error && (
        <SpotifyStatusPanel error={details.error} onRetry={catalog.retry} onReconnect={onReconnect} />
      )}
      <section className="spotifyAppDetailBody" aria-label={`Músicas de ${entity.name}`}>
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
      </section>
    </article>
  );
}
