'use client';

import { AlertTriangle, Music2, ShieldCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import { spotifyAppMode, spotifyRouteSurface } from '../../../lib/spotify-catalog.mjs';
import type { useSpotifyAuth } from '../useSpotifyAuth';
import type { useSpotifyCatalog } from '../useSpotifyCatalog';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyAppHeader } from './SpotifyAppHeader';
import { SpotifyHomeView } from './SpotifyHomeView';
import { SpotifySearchView } from './SpotifySearchView';
import { SpotifyLibraryView } from './SpotifyLibraryView';
import { SpotifyPlaylistView } from './SpotifyPlaylistView';
import { SpotifyArtistView } from './SpotifyArtistView';
import { SpotifyAlbumView } from './SpotifyAlbumView';
import { SpotifyBrandIcon } from './SpotifyBrandIcon';



type SpotifyRoute =
  | { kind: 'root'; tab: 'home' | 'search' | 'library' | 'playlists' | 'podcasts' | 'liked' }
  | { kind: 'playlist' | 'artist' | 'album'; id: string };
type SpotifyScreenState = {
  spotifyRoute: SpotifyRoute;
  spotifyStack: SpotifyRoute[];
  volume: number;
};

export function SpotifyAppScreen({
  state,
  dispatch,
  auth,
  catalog,
  player,
}: {
  state: SpotifyScreenState;
  dispatch: (action: Record<string, unknown>) => void;
  auth: ReturnType<typeof useSpotifyAuth>;
  catalog: ReturnType<typeof useSpotifyCatalog>;
  player: ReturnType<typeof useSpotifyPlayer>;
}) {
  const mode = spotifyAppMode({
    authReady: auth.authReady,
    connected: Boolean(auth.token),
    needsAuthorization: auth.needsAuthorization,
  });
  const activeTab =
    state.spotifyRoute.kind === 'root' ? state.spotifyRoute.tab : '';
  const routeSurface = spotifyRouteSurface(state.spotifyRoute);
  const { loadHome } = catalog;

  useEffect(() => {
    if (mode === 'catalog') void loadHome();
  }, [loadHome, mode]);

  const authorize = () =>
    void auth.login({
      route: state.spotifyRoute,
      stack: state.spotifyStack,
    });

  return (
    <section className="spotifyAppScreen" aria-label="Aplicativo Spotify">
      <div className="catalogLayout">
        <header>
          <SpotifyAppHeader
            activeTab={activeTab}
            onBack={() => dispatch({ type: 'spotifyBack' })}
            onSelectTab={(tab) => dispatch({ type: 'spotifySelectTab', tab })}
          />
        </header>
        <div className="catalogBody">
        {mode === 'loading' && (
          <output className="spotifyAppAuthState">
            <Music2 />
            <h1>Preparando Spotify…</h1>
          </output>
        )}
        {(mode === 'connect' || mode === 'authorize') && (
          <div className="spotifyAppAuthState">
            <SpotifyBrandIcon className="spotifyAppAuthLogo" />
            <h1>{mode === 'authorize' ? 'Autorizar biblioteca do Spotify' : 'Conectar ao Spotify'}</h1>
            <p>
              {mode === 'authorize'
                ? 'Permita que o VORAX carregue suas playlists, músicas curtidas e histórico.'
                : 'Use sua conta Premium para ouvir músicas e controlar a reprodução diretamente na central.'}
            </p>
            {auth.error && <p className="spotifyAppAuthError">{auth.error}</p>}
            <button onClick={authorize}>
              <ShieldCheck /> {mode === 'authorize' ? 'Autorizar biblioteca' : 'Conectar ao Spotify'}
            </button>
          </div>
        )}
        {mode === 'catalog' && (
          <div
            className={`spotifyAppRouteSlot spotifyAppSurface is-${routeSurface}`}
            data-route={state.spotifyRoute.kind}
            data-surface={routeSurface}
          >
            {player.error && (
              <div className="spotifyAppPlaybackError" role="alert">
                <AlertTriangle />
                <span><b>Não foi possível concluir o comando.</b>{player.error}</span>
                <button onClick={player.reconnect}>Reconectar player</button>
                <button onClick={authorize}>Autorizar conta</button>
                <button onClick={player.clearError} aria-label="Fechar aviso do Spotify"><X /></button>
              </div>
            )}
            {state.spotifyRoute.kind === 'root' && state.spotifyRoute.tab === 'home' && (
              <SpotifyHomeView catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'root' && state.spotifyRoute.tab === 'search' && (
              <SpotifySearchView catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'root' && state.spotifyRoute.tab === 'library' && (
              <SpotifyLibraryView catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'root' && state.spotifyRoute.tab === 'playlists' && (
              <SpotifyLibraryView initialKind="playlists" lockKind catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'root' && state.spotifyRoute.tab === 'liked' && (
              <SpotifyLibraryView initialKind="liked" lockKind catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {activeTab === 'podcasts' && <SpotifyLibraryView initialKind="podcasts" lockKind catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />}
            {state.spotifyRoute.kind === 'playlist' && (
              <SpotifyPlaylistView id={state.spotifyRoute.id} catalog={catalog} player={player} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'artist' && (
              <SpotifyArtistView id={state.spotifyRoute.id} catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
            {state.spotifyRoute.kind === 'album' && (
              <SpotifyAlbumView id={state.spotifyRoute.id} catalog={catalog} player={player} dispatch={dispatch} onReconnect={authorize} />
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
