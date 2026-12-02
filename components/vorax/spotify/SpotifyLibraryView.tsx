'use client';
/* oxlint-disable typescript/no-explicit-any, react-hooks/exhaustive-deps */

import { Disc3, Heart, ListMusic } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyMediaCard } from './SpotifyMediaCard';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';
import { SpotifyTrackRow } from './SpotifyTrackRow';

const kinds = [
  ['playlists', 'Playlists', ListMusic],
  ['liked', 'Músicas Curtidas', Heart],
  ['albums', 'Álbuns salvos', Disc3],
] as const;

export function SpotifyLibraryView({
  catalog,
  player,
  dispatch,
  onReconnect,
  initialKind = 'playlists',
  lockKind = false,
}: {
  catalog: ReturnType<typeof useSpotifyCatalog>;
  player: ReturnType<typeof useSpotifyPlayer>;
  dispatch: (action: Record<string, unknown>) => void;
  onReconnect: () => void;
  initialKind?: 'playlists' | 'liked' | 'albums' | 'podcasts';
  lockKind?: boolean;
}) {
  const [selectedKind, setKind] = useState<'playlists' | 'liked' | 'albums' | 'podcasts'>(initialKind);
  const kind = lockKind ? initialKind : selectedKind;
  const { loadLibrary } = catalog;
  useEffect(() => { void loadLibrary(kind); }, [kind]);
  const open = (item: any) => kind === 'podcasts' ? window.open('https://open.spotify.com/show/'+encodeURIComponent(item.id),'_blank','noopener,noreferrer') : dispatch({
    type: 'spotifyOpen',
    route: { kind: kind === 'playlists' ? 'playlist' : 'album', id: item.id },
  });
  return (
    <div className="spotifyAppLibrary">
      {!lockKind && <div className="spotifyAppLibraryTabs" role="tablist" aria-label="Filtros da biblioteca">
        {kinds.map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={kind === id}
            className={kind === id ? 'isActive' : ''}
            onClick={() => setKind(id)}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>}
      {catalog.library.loading && catalog.library.items.length === 0 && <SpotifyStatusPanel loading />}
      {catalog.library.error && catalog.library.items.length === 0 && (
        <SpotifyStatusPanel error={catalog.library.error} onRetry={catalog.retry} onReconnect={onReconnect} />
      )}
      {!catalog.library.loading && !catalog.library.error && catalog.library.items.length === 0 && (
        <SpotifyStatusPanel empty title="Nenhum item encontrado nesta seção." />
      )}
      {catalog.library.items.length > 0 && (
        kind === 'liked' ? (
          <div className="spotifyAppLibraryTracks">
            {catalog.library.items.map((track: any) => (
              <SpotifyTrackRow key={track.id} track={track} active={player.track.uri === track.uri} disabled={!player.canPlay} onPlay={() => void player.playTrack(track.uri)} />
            ))}
          </div>
        ) : (
          <div className="spotifyAppLibraryGrid">
            {catalog.library.items.map((item: any) => (
              <SpotifyMediaCard playlist={kind === 'playlists'} key={item.id} item={item} onOpen={() => open(item)} />
            ))}
          </div>
        )
      )}
      {catalog.library.next && (
        <button className="spotifyAppLoadMore" disabled={catalog.library.loading} onClick={() => void catalog.loadLibrary(kind, true)}>
          {catalog.library.loading ? 'Carregando…' : 'Carregar mais'}
        </button>
      )}
    </div>
  );
}
