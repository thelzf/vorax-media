import { Heart, History, ListMusic, Music2 } from 'lucide-react';
import { useState } from 'react';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from './SpotifyArtwork';
import { SpotifyStatusPanel } from './SpotifyStatusPanel';

type Track = {
  uri: string;
  id: string;
  image: string;
  name: string;
  subtitle: string;
};
type Playlist = { id: string; name: string; total: number };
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
  const [expanded, expand] = useState(false);
  if (home.loading && !home.playlists.length && !home.recent.length)
    return <SpotifyStatusPanel loading />;
  if (home.error)
    return (
      <SpotifyStatusPanel
        error={home.error}
        onRetry={catalog.retry}
        onReconnect={onReconnect}
      />
    );
  const recent: Track[] = Array.from(
    new Map<string, Track>(home.recent.map((t: Track) => [t.uri, t])).values(),
  );
  return (
    <div className="catalogShelves">
      {home.warning && <output>{home.warning}</output>}
      <section>
        <header>
          <h2>
            <History />
            Tocados recentemente
          </h2>
          {recent.length > 8 && (
            <button onClick={() => expand(!expanded)}>
              {expanded ? 'Ver menos' : 'Ver tudo　›'}
            </button>
          )}
        </header>
        <div className="catalogCards">
          {recent.slice(0, expanded ? recent.length : 8).map((track) => (
            <button
              disabled={!player.canPlay}
              key={track.uri}
              onClick={() => void player.playTrack(track.uri)}
            >
              <SpotifyArtwork src={track.image} alt="" />
              <b>{track.name}</b>
              <small>{track.subtitle}</small>
            </button>
          ))}
        </div>
        {!recent.length && <p>Seu histórico de reprodução aparecerá aqui.</p>}
      </section>
      <section>
        <header>
          <h2>
            <ListMusic />
            Suas playlists
          </h2>
          <button
            onClick={() =>
              dispatch({ type: 'spotifySelectTab', tab: 'playlists' })
            }
          >
            Ver todas　›
          </button>
        </header>
        <div className="catalogCards catalogPlaylistCards">
          <button
            onClick={() => dispatch({ type: 'spotifySelectTab', tab: 'liked' })}
          >
            <Heart />
            <b>Músicas Curtidas</b>
          </button>
          {home.playlists.slice(0, 7).map((p: Playlist) => (
            <button
              key={p.id}
              onClick={() =>
                dispatch({
                  type: 'spotifyOpen',
                  route: { kind: 'playlist', id: p.id },
                })
              }
            >
              <Music2 />
              <b>{p.name}</b>
              <small>{p.total} músicas</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
