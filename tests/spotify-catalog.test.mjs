import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeAlbum,
  normalizeArtist,
  normalizePage,
  normalizePlaylist,
  normalizePlaylistItem,
  normalizeProfile,
  normalizeRecentlyPlayed,
  normalizeSearch,
  normalizeTrack,
  spotifyApiError,
  spotifyAppMode,
  spotifyGreeting,
  spotifySearchHasResults,
  spotifyDetailPlayTarget,
  spotifyRouteSurface,
  spotifyGridPreset,
  normalizeSpotifyHomeSettlements,
} from '../lib/spotify-catalog.mjs';

const images = [
  { url: 'https://img/small.jpg', width: 64, height: 64 },
  { url: 'https://img/large.jpg', width: 640, height: 640 },
];

test('normalizes profile and derives a driver-friendly first name', () => {
  assert.deepEqual(
    normalizeProfile({
      id: 'user-1',
      display_name: 'Luiz Felipe',
      images,
      product: 'premium',
    }),
    {
      id: 'user-1',
      name: 'Luiz Felipe',
      firstName: 'Luiz',
      image: 'https://img/large.jpg',
      product: 'premium',
    },
  );
});

test('normalizes a track with joined artists and stable playback fields', () => {
  assert.deepEqual(
    normalizeTrack({
      id: 'track-1',
      uri: 'spotify:track:track-1',
      name: 'Faixa real',
      duration_ms: 215000,
      explicit: true,
      artists: [
        { id: 'artist-1', name: 'Artista Um' },
        { id: 'artist-2', name: 'Artista Dois' },
      ],
      album: {
        id: 'album-1',
        name: 'Álbum real',
        images,
      },
    }),
    {
      id: 'track-1',
      uri: 'spotify:track:track-1',
      name: 'Faixa real',
      subtitle: 'Artista Um, Artista Dois',
      artists: [
        { id: 'artist-1', name: 'Artista Um' },
        { id: 'artist-2', name: 'Artista Dois' },
      ],
      albumId: 'album-1',
      albumName: 'Álbum real',
      image: 'https://img/large.jpg',
      durationMs: 215000,
      explicit: true,
      trackNumber: 0,
    },
  );
});

test('normalizes playlist metadata from the February 2026 items field', () => {
  assert.deepEqual(
    normalizePlaylist({
      id: 'playlist-1',
      uri: 'spotify:playlist:playlist-1',
      name: 'Dirigindo',
      description: 'Para pegar a estrada',
      images,
      owner: { display_name: 'Luiz Felipe' },
      items: { total: 42 },
      collaborative: false,
    }),
    {
      id: 'playlist-1',
      uri: 'spotify:playlist:playlist-1',
      name: 'Dirigindo',
      subtitle: 'Luiz Felipe',
      description: 'Para pegar a estrada',
      image: 'https://img/large.jpg',
      total: 42,
      collaborative: false,
    },
  );
});

test('unwraps playlist items and recently played tracks', () => {
  const rawTrack = {
    id: 'track-2',
    uri: 'spotify:track:track-2',
    name: 'Agora',
    artists: [{ id: 'artist-1', name: 'Artista' }],
    album: { id: 'album-2', name: 'Disco', images },
    duration_ms: 120000,
  };
  assert.equal(normalizePlaylistItem({ item: rawTrack }).id, 'track-2');
  assert.deepEqual(normalizePlaylistItem({ item: null }), null);
  assert.deepEqual(normalizeRecentlyPlayed({ track: rawTrack, played_at: '2026-11-27T12:00:00Z' }), {
    ...normalizeTrack(rawTrack),
    playedAt: '2026-11-27T12:00:00Z',
  });
});

test('normalizes albums and artists without distorting missing optional data', () => {
  assert.deepEqual(
    normalizeAlbum({
      id: 'album-1',
      uri: 'spotify:album:album-1',
      name: 'Disco',
      release_date: '2026-05-01',
      total_tracks: 12,
      images,
      artists: [{ id: 'artist-1', name: 'Cantor' }],
    }),
    {
      id: 'album-1',
      uri: 'spotify:album:album-1',
      name: 'Disco',
      subtitle: 'Cantor',
      artists: [{ id: 'artist-1', name: 'Cantor' }],
      image: 'https://img/large.jpg',
      releaseDate: '2026-05-01',
      year: '2026',
      total: 12,
    },
  );
  assert.deepEqual(
    normalizeArtist({ id: 'artist-1', uri: 'spotify:artist:artist-1', name: 'Cantor' }),
    {
      id: 'artist-1',
      uri: 'spotify:artist:artist-1',
      name: 'Cantor',
      subtitle: 'Artista',
      image: '',
      followers: 0,
      genres: [],
    },
  );
});

test('normalizes pages defensively and removes null items', () => {
  assert.deepEqual(normalizePage(null, normalizePlaylist), {
    items: [],
    total: 0,
    next: null,
  });
  assert.deepEqual(
    normalizePage(
      {
        items: [null, { id: 'p1', uri: 'spotify:playlist:p1', name: 'Uma' }],
        total: 2,
        next: 'https://api.spotify.com/v1/me/playlists?offset=1',
      },
      normalizePlaylist,
    ),
    {
      items: [
        {
          id: 'p1',
          uri: 'spotify:playlist:p1',
          name: 'Uma',
          subtitle: '',
          description: '',
          image: '',
          total: 0,
          collaborative: false,
        },
      ],
      total: 2,
      next: 'https://api.spotify.com/v1/me/playlists?offset=1',
    },
  );
});

test('normalizes and caps each search result group at ten items', () => {
  const tracks = Array.from({ length: 12 }, (_, index) => ({
    id: `t${index}`,
    uri: `spotify:track:t${index}`,
    name: `Faixa ${index}`,
  }));
  const result = normalizeSearch({
    tracks: { items: tracks, total: 12, next: 'next-tracks' },
    artists: { items: [{ id: 'a1', name: 'Artista' }], total: 1 },
    albums: { items: [{ id: 'b1', name: 'Álbum' }], total: 1 },
    playlists: { items: [null, { id: 'p1', name: 'Lista' }], total: 2 },
  });
  assert.equal(result.tracks.items.length, 10);
  assert.equal(result.tracks.items[9].id, 't9');
  assert.equal(result.artists.items[0].name, 'Artista');
  assert.equal(result.albums.items[0].name, 'Álbum');
  assert.deepEqual(result.playlists.items.map((item) => item.id), ['p1']);
});

test('classifies Spotify API failures into actionable Portuguese states', () => {
  assert.deepEqual(spotifyApiError(401), {
    status: 401,
    kind: 'reconnect',
    message: 'Sua sessão do Spotify expirou. Conecte novamente.',
    retryAfter: 0,
  });
  assert.deepEqual(spotifyApiError(403), {
    status: 403,
    kind: 'forbidden',
    message: 'Este conteúdo não está disponível para sua conta ou requer Spotify Premium.',
    retryAfter: 0,
  });
  assert.deepEqual(spotifyApiError(429, '12'), {
    status: 429,
    kind: 'rate-limit',
    message: 'O Spotify recebeu muitas solicitações. Tente novamente em instantes.',
    retryAfter: 12,
  });
  assert.deepEqual(spotifyApiError(500), {
    status: 500,
    kind: 'generic',
    message: 'Não foi possível carregar o Spotify agora.',
    retryAfter: 0,
  });
});

test('keeps the Spotify home usable when one optional section fails', () => {
  const result = normalizeSpotifyHomeSettlements([
    { status: 'fulfilled', value: { id: 'user-1', display_name: 'Luiz', product: 'premium' } },
    { status: 'fulfilled', value: { items: [{ id: 'p1', uri: 'spotify:playlist:p1', name: 'Car Music' }] } },
    { status: 'fulfilled', value: { items: [] } },
    { status: 'fulfilled', value: { items: [{ track: { id: 't1', uri: 'spotify:track:t1', name: 'Faixa', artists: [] } }] } },
    { status: 'rejected', reason: Object.assign(new Error('indisponível'), { kind: 'forbidden', status: 403 }) },
  ]);

  assert.equal(result.error, null);
  assert.equal(result.profile.firstName, 'Luiz');
  assert.deepEqual(result.playlists.map((item) => item.id), ['p1']);
  assert.deepEqual(result.recent.map((item) => item.id), ['t1']);
  assert.deepEqual(result.top, []);
  assert.deepEqual(result.failedSections, ['Mais ouvidas']);
});

test('requires reconnection when any Spotify home request reports an expired session', () => {
  const expired = Object.assign(new Error('expirada'), { kind: 'reconnect', status: 401 });
  const result = normalizeSpotifyHomeSettlements([
    { status: 'rejected', reason: expired },
    { status: 'fulfilled', value: { items: [] } },
    { status: 'fulfilled', value: { items: [] } },
    { status: 'fulfilled', value: { items: [] } },
    { status: 'fulfilled', value: { items: [] } },
  ]);

  assert.equal(result.error, expired);
});

test('selects the correct Spotify shell state without leaking catalog content', () => {
  assert.equal(
    spotifyAppMode({ authReady: false, connected: false, needsAuthorization: false }),
    'loading',
  );
  assert.equal(
    spotifyAppMode({ authReady: true, connected: false, needsAuthorization: false }),
    'connect',
  );
  assert.equal(
    spotifyAppMode({ authReady: true, connected: false, needsAuthorization: true }),
    'authorize',
  );
  assert.equal(
    spotifyAppMode({ authReady: true, connected: true, needsAuthorization: false }),
    'catalog',
  );
});

test('maps every Spotify route to the shared VORAX visual surface', () => {
  assert.equal(spotifyRouteSurface({ kind: 'root', tab: 'home' }), 'dashboard');
  assert.equal(spotifyRouteSurface({ kind: 'root', tab: 'search' }), 'collection');
  assert.equal(spotifyRouteSurface({ kind: 'root', tab: 'library' }), 'collection');
  assert.equal(spotifyRouteSurface({ kind: 'root', tab: 'playlists' }), 'collection');
  assert.equal(spotifyRouteSurface({ kind: 'root', tab: 'liked' }), 'collection');
  assert.equal(spotifyRouteSurface({ kind: 'playlist', id: 'p1' }), 'detail');
  assert.equal(spotifyRouteSurface({ kind: 'artist', id: 'a1' }), 'detail');
  assert.equal(spotifyRouteSurface({ kind: 'album', id: 'b1' }), 'detail');
  assert.equal(spotifyRouteSurface(null), 'collection');
});

test('selects the cockpit grid preset for every Spotify route', () => {
  assert.equal(spotifyGridPreset({ kind: 'root', tab: 'home' }), 'dashboard');
  for (const tab of ['search', 'library', 'playlists', 'liked']) {
    assert.equal(spotifyGridPreset({ kind: 'root', tab }), 'collection');
  }
  for (const kind of ['playlist', 'artist', 'album']) {
    assert.equal(spotifyGridPreset({ kind, id: 'catalog-id' }), 'detail');
  }
  assert.equal(spotifyGridPreset(null), 'collection');
});

test('derives the Spotify home greeting and search empty state', () => {
  assert.equal(spotifyGreeting({ firstName: 'Luiz' }, 15), 'Boa tarde, Luiz');
  assert.equal(spotifyGreeting(null, 22), 'Boa noite, Motorista');
  assert.equal(spotifySearchHasResults(normalizeSearch(null)), false);
  assert.equal(
    spotifySearchHasResults({
      ...normalizeSearch(null),
      tracks: { items: [{ id: 'track-1' }], total: 1, next: null },
    }),
    true,
  );
});

test('derives safe primary playback targets for catalog detail pages', () => {
  assert.deepEqual(
    spotifyDetailPlayTarget(
      'playlist',
      { uri: 'spotify:playlist:p1' },
      [{ uri: 'spotify:track:t1' }],
    ),
    {
      type: 'context',
      contextUri: 'spotify:playlist:p1',
      offsetUri: 'spotify:track:t1',
    },
  );
  assert.deepEqual(
    spotifyDetailPlayTarget('artist', { uri: 'spotify:artist:a1' }, [
      { uri: 'spotify:track:t2' },
    ]),
    { type: 'track', trackUri: 'spotify:track:t2' },
  );
  assert.equal(spotifyDetailPlayTarget('album', null, []), null);
});
