'use client';
/* oxlint-disable typescript/no-explicit-any */

import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { spotifySearchHasResults } from '../../../lib/spotify-catalog.mjs';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyMediaCard } from './SpotifyMediaCard';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export function SpotifySearchView({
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
  const [query, setQuery] = useState(catalog.search.query);
  const hasResults = spotifySearchHasResults(catalog.search);
  const updateQuery = (value: string) => {
    setQuery(value);
    catalog.searchFor(value);
  };
  const open = (kind: string, id: string) =>
    dispatch({ type: 'spotifyOpen', route: { kind, id } });
  return (
    <div className="spotifyAppSearch">
      <label className="spotifyAppSearchBox">
        <Search />
        <span className="sr-only">Buscar no Spotify</span>
        <input
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
          placeholder="Buscar músicas, artistas, álbuns ou playlists"
          autoComplete="off"
        />
        {query && (
          <button onClick={() => updateQuery('')} aria-label="Limpar busca"><X /></button>
        )}
      </label>
      {!query && (
        <SpotifyStatusPanel empty title="Busque uma música, artista, álbum ou playlist." />
      )}
      {catalog.search.loading && <SpotifyStatusPanel loading />}
      {catalog.search.error && (
        <SpotifyStatusPanel error={catalog.search.error} onRetry={catalog.retry} onReconnect={onReconnect} />
      )}
      {query && !catalog.search.loading && !catalog.search.error && !hasResults && (
        <SpotifyStatusPanel empty title={`Nenhum resultado para “${query}”.`} />
      )}
      {hasResults && !catalog.search.loading && (
        <div className="spotifyAppSearchResults">
          {catalog.search.tracks.items.length > 0 && (
            <section className="spotifyAppSection spotifyAppSearchTracks">
              <h2>Músicas</h2>
              {catalog.search.tracks.items.slice(0, 5).map((track: any) => (
                <SpotifyTrackRow key={track.id} track={track} active={player.track.uri === track.uri} disabled={!player.canPlay} onPlay={() => void player.playTrack(track.uri)} />
              ))}
            </section>
          )}
          {[
            ['artists', 'Artistas', 'artist'],
            ['albums', 'Álbuns', 'album'],
            ['playlists', 'Playlists', 'playlist'],
          ].map(([group, title, kind]) => catalog.search[group].items.length > 0 && (
            <section className="spotifyAppSection" key={group}>
              <h2>{title}</h2>
              <div className="spotifyAppResultGrid">
                {catalog.search[group].items.slice(0, 5).map((item: any) => (
                  <SpotifyMediaCard playlist={group === 'playlists'} key={item.id} item={item} onOpen={() => open(kind, item.id)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
