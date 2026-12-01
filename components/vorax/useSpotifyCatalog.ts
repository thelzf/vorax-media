'use client';
/* oxlint-disable typescript/no-explicit-any */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  normalizeAlbum,
  normalizeArtist,
  normalizePage,
  normalizePlaylist,
  normalizePlaylistItem,
  normalizeSearch,
  normalizeTrack,
  normalizeSpotifyHomeSettlements,
} from '../../lib/spotify-catalog.mjs';
import {
  buildSpotifySearchPath,
  createLatestRequestGuard,
  isSpotifyAbort,
  spotifyApiRequest,
} from '../../lib/spotify-api.mjs';
import type { SpotifyToken } from './useSpotifyAuth';

type CatalogError = {
  kind: string;
  message: string;
  status?: number;
  retryAfter?: number;
};

const emptySearch = () => normalizeSearch(null);
const mergeUnique = (current: any[], incoming: any[]) => {
  const seen = new Set(current.map((item) => item.id));
  return current.concat(incoming.filter((item) => !seen.has(item.id)));
};
const readableError = (error: unknown): CatalogError => ({
  kind: (error as CatalogError)?.kind || 'generic',
  message:
    error instanceof Error
      ? error.message
      : 'Não foi possível carregar o Spotify agora.',
  status: (error as CatalogError)?.status,
  retryAfter: (error as CatalogError)?.retryAfter,
});

export function useSpotifyCatalog(
  token: SpotifyToken | null,
  { onUnauthorized }: { onUnauthorized: (message?: string) => void },
) {
  const [profile, setProfile] = useState<any>(null);
  const [home, setHome] = useState<any>({
    playlists: [],
    liked: [],
    recent: [],
    top: [],
    loading: false,
    error: null,
    warning: null,
  });
  const [search, setSearch] = useState<any>({
    query: '',
    ...emptySearch(),
    loading: false,
    error: null,
  });
  const [library, setLibrary] = useState<any>({
    kind: 'playlists',
    items: [],
    total: 0,
    next: null,
    loading: false,
    error: null,
    cache: {},
  });
  const [details, setDetails] = useState<any>({
    kind: '',
    entity: null,
    tracks: [],
    albums: [],
    next: null,
    loading: false,
    error: null,
  });
  const homeLoadedRef = useRef(false);
  const unauthorizedRef = useRef(false);
  const retryCommandRef = useRef<null | { name: string; args: unknown[] }>(null);
  const searchTimerRef = useRef<number | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchGuardRef = useRef(createLatestRequestGuard());
  const detailGuardRef = useRef(createLatestRequestGuard());

  const request = useCallback(
    (path: string, signal?: AbortSignal) => {
      if (!token?.accessToken) throw new Error('Spotify não conectado.');
      return spotifyApiRequest({ token: token.accessToken, path, signal });
    },
    [token],
  );

  const handleError = useCallback(
    (error: unknown) => {
      const value = readableError(error);
      if (value.kind === 'reconnect' && !unauthorizedRef.current) {
        unauthorizedRef.current = true;
        onUnauthorized(value.message);
      }
      return value;
    },
    [onUnauthorized],
  );

  useEffect(() => {
    homeLoadedRef.current = false;
    unauthorizedRef.current = false;
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
      searchAbortRef.current?.abort();
    };
  }, [token?.accessToken]);

  const loadHome = useCallback(
    async (force = false) => {
      if (!token || (homeLoadedRef.current && !force)) return;
      retryCommandRef.current = { name: 'home', args: [true] };
      setHome((value: any) => ({ ...value, loading: true, error: null, warning: null }));
      try {
        const snapshot = normalizeSpotifyHomeSettlements(
          await Promise.allSettled([
            request('/me'),
            request('/me/playlists?limit=10'),
            request('/me/tracks?limit=10'),
            request('/me/player/recently-played?limit=10'),
            request('/me/top/tracks?limit=10'),
          ]),
        );
        if (snapshot.error) throw snapshot.error;
        setProfile(snapshot.profile);
        setHome({
          playlists: snapshot.playlists,
          liked: snapshot.liked,
          recent: snapshot.recent,
          top: snapshot.top,
          loading: false,
          error: null,
          warning: snapshot.failedSections.length
            ? `Algumas áreas não responderam: ${snapshot.failedSections.join(', ')}.`
            : null,
        });
        homeLoadedRef.current = true;
      } catch (error) {
        setHome((value: any) => ({
          ...value,
          loading: false,
          error: handleError(error),
        }));
      }
    },
    [handleError, request, token],
  );

  const searchFor = useCallback(
    (query: string) => {
      const clean = query.trim();
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
      searchAbortRef.current?.abort();
      const requestId = searchGuardRef.current.begin();
      if (!clean) {
        setSearch({
          query: '',
          ...emptySearch(),
          loading: false,
          error: null,
        });
        return;
      }
      retryCommandRef.current = { name: 'search', args: [clean] };
      setSearch((value: any) => ({
        ...value,
        query: clean,
        loading: true,
        error: null,
      }));
      searchTimerRef.current = window.setTimeout(async () => {
        const controller = new AbortController();
        searchAbortRef.current = controller;
        try {
          const result = normalizeSearch(
            await request(buildSpotifySearchPath(clean), controller.signal),
          );
          if (searchGuardRef.current.isCurrent(requestId)) {
            setSearch({
              query: clean,
              ...result,
              loading: false,
              error: null,
            });
          }
        } catch (error) {
          if (!searchGuardRef.current.isCurrent(requestId)) return;
          if (isSpotifyAbort(error)) {
            setSearch((value: any) => ({ ...value, loading: false }));
            return;
          }
          setSearch((value: any) => ({
            ...value,
            loading: false,
            error: handleError(error),
          }));
        }
      }, 350);
    },
    [handleError, request],
  );

  const loadLibrary = useCallback(
    async (kind: 'playlists' | 'liked' | 'albums' | 'podcasts', append = false) => {
      const sameKind = library.kind === kind;
      const nextPath = append && sameKind ? library.next : null;
      if (append && !nextPath) return;
      const cached = library.cache?.[kind];
      if (!append && cached) {
        setLibrary({ ...cached, kind, loading: false, error: null, cache: library.cache });
        return;
      }
      retryCommandRef.current = { name: 'library', args: [kind, append] };
      setLibrary((value: any) => ({
        ...(sameKind ? value : { items: [], total: 0, next: null, cache: value.cache }),
        kind,
        loading: true,
        error: null,
      }));
      const firstPaths = {
        playlists: '/me/playlists?limit=20',
        liked: '/me/tracks?limit=20',
        podcasts: '/me/shows?limit=20',
        albums: '/me/albums?limit=20',
      };
      const normalizers = {
        playlists: normalizePlaylist,
        liked: (item: any) => normalizeTrack(item?.track || item?.item),
        podcasts: (item: any) => normalizeAlbum(item?.show),
        albums: (item: any) => normalizeAlbum(item?.album || item?.item),
      };
      try {
        const page = normalizePage(
          await request(nextPath || firstPaths[kind]),
          normalizers[kind],
        );
        setLibrary((value: any) => {
          const nextValue = {
            kind,
            items: append && value.kind === kind
            ? mergeUnique(value.items, page.items)
            : page.items,
            total: page.total,
            next: page.next,
            loading: false,
            error: null,
          };
          return {
            ...nextValue,
            cache: { ...value.cache, [kind]: nextValue },
          };
        });
      } catch (error) {
        setLibrary((value: any) => ({
          ...value,
          kind,
          loading: false,
          error: handleError(error),
        }));
      }
    },
    [handleError, library.cache, library.kind, library.next, request],
  );

  const loadPlaylist = useCallback(
    async (id: string, append = false) => {
      const requestId = detailGuardRef.current.begin();
      const nextPath = append && details.kind === 'playlist' ? details.next : null;
      if (append && !nextPath) return;
      retryCommandRef.current = { name: 'playlist', args: [id, append] };
      setDetails((value: any) => ({
        ...value,
        kind: 'playlist',
        loading: true,
        error: null,
      }));
      try {
        let rawEntity: any = null;
        if (!append) {
          rawEntity = await request(`/playlists/${encodeURIComponent(id)}`);
          if (!detailGuardRef.current.isCurrent(requestId)) return;
          setDetails((value: any) => ({
            ...value,
            kind: 'playlist',
            entity: normalizePlaylist(rawEntity),
          }));
        }
        const rawTracks = await request(
          append
            ? nextPath
            : `/playlists/${encodeURIComponent(id)}/items?limit=50`,
        );
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        const page = normalizePage(rawTracks, normalizePlaylistItem);
        setDetails((value: any) => ({
          kind: 'playlist',
          entity: rawEntity ? normalizePlaylist(rawEntity) : value.entity,
          tracks: append ? mergeUnique(value.tracks, page.items) : page.items,
          albums: [],
          next: page.next,
          loading: false,
          error: null,
        }));
      } catch (error) {
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        setDetails((value: any) => ({
          ...value,
          kind: 'playlist',
          loading: false,
          error: handleError(error),
        }));
      }
    },
    [details.kind, details.next, handleError, request],
  );

  const loadArtist = useCallback(
    async (id: string, append = false) => {
      const requestId = detailGuardRef.current.begin();
      const nextPath = append && details.kind === 'artist' ? details.next : null;
      if (append && !nextPath) return;
      retryCommandRef.current = { name: 'artist', args: [id, append] };
      setDetails((value: any) => ({
        ...value,
        kind: 'artist',
        loading: true,
        error: null,
      }));
      try {
        if (append) {
          const albumsPage = normalizePage(
            await request(nextPath),
            normalizeAlbum,
          );
          if (!detailGuardRef.current.isCurrent(requestId)) return;
          setDetails((value: any) => ({
            ...value,
            albums: mergeUnique(value.albums, albumsPage.items),
            next: albumsPage.next,
            loading: false,
            error: null,
          }));
          return;
        }
        const rawArtist = await request(`/artists/${encodeURIComponent(id)}`);
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        const artist = normalizeArtist(rawArtist);
        const [rawAlbums, rawTracks] = await Promise.all([
          request(`/artists/${encodeURIComponent(id)}/albums?limit=20`),
          request(
            `/search?q=${encodeURIComponent(`artist:"${artist?.name || ''}"`)}&type=track&limit=10`,
          ),
        ]);
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        const albumsPage = normalizePage(rawAlbums, normalizeAlbum);
        setDetails({
          kind: 'artist',
          entity: artist,
          tracks: normalizePage(rawTracks?.tracks, normalizeTrack).items,
          albums: albumsPage.items,
          next: albumsPage.next,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        setDetails((value: any) => ({
          ...value,
          kind: 'artist',
          loading: false,
          error: handleError(error),
        }));
      }
    },
    [details.kind, details.next, handleError, request],
  );

  const loadAlbum = useCallback(
    async (id: string) => {
      const requestId = detailGuardRef.current.begin();
      retryCommandRef.current = { name: 'album', args: [id] };
      setDetails((value: any) => ({
        ...value,
        kind: 'album',
        loading: true,
        error: null,
      }));
      try {
        const [rawAlbum, rawTracks] = await Promise.all([
          request(`/albums/${encodeURIComponent(id)}`),
          request(`/albums/${encodeURIComponent(id)}/tracks?limit=50`),
        ]);
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        const entity = normalizeAlbum(rawAlbum);
        const tracksPage = normalizePage(rawTracks, normalizeTrack);
        const tracks = tracksPage.items.map((track: any) => ({
          ...track,
          albumId: entity?.id || track.albumId,
          albumName: entity?.name || track.albumName,
          image: entity?.image || track.image,
        }));
        setDetails({
          kind: 'album',
          entity,
          tracks,
          albums: [],
          next: tracksPage.next,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (!detailGuardRef.current.isCurrent(requestId)) return;
        setDetails((value: any) => ({
          ...value,
          kind: 'album',
          loading: false,
          error: handleError(error),
        }));
      }
    },
    [handleError, request],
  );

  const retry = useCallback(() => {
    const command = retryCommandRef.current;
    if (!command) return;
    const firstArg =
      typeof command.args[0] === 'string' ? command.args[0] : '';
    if (command.name === 'home') void loadHome(true);
    if (command.name === 'search') searchFor(firstArg);
    if (command.name === 'library') {
      void loadLibrary(
        command.args[0] as 'playlists' | 'liked' | 'albums' | 'podcasts',
        Boolean(command.args[1]),
      );
    }
    if (command.name === 'playlist') {
      void loadPlaylist(firstArg, Boolean(command.args[1]));
    }
    if (command.name === 'artist') {
      void loadArtist(firstArg, Boolean(command.args[1]));
    }
    if (command.name === 'album') void loadAlbum(firstArg);
  }, [loadAlbum, loadArtist, loadHome, loadLibrary, loadPlaylist, searchFor]);

  return {
    profile,
    home,
    search,
    library,
    details,
    loadHome,
    searchFor,
    loadLibrary,
    loadPlaylist,
    loadArtist,
    loadAlbum,
    retry,
  };
}
