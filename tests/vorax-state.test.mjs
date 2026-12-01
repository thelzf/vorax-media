import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fitScale,
  initialState,
  shellLayoutForPage,
  touchFeedback,
  voraxReducer,
} from '../lib/vorax-state.mjs';
import * as spotifyAuth from '../lib/spotify-auth.mjs';
import {
  SPOTIFY_CLIENT_ID,
  SPOTIFY_RETURN_ROUTE_KEY,
  SPOTIFY_SCOPES,
  SPOTIFY_SCOPE_VERSION,
  SPOTIFY_SCOPE_VERSION_KEY,
  buildSpotifyAuthorizeUrl,
  consumeSpotifyReturnRoute,
  getSpotifyCanonicalAppUrl,
  getSpotifyRedirectUri,
  isSpotifyTokenValid,
  saveSpotifyReturnRoute,
  spotifyNeedsScopeUpgrade,
} from '../lib/spotify-auth.mjs';
import {
  buildPlayCommand,
  formatPlaybackTime,
  playbackPercent,
  spotifyCanControlDevice,
  spotifyPlaybackErrorMessage,
  spotifySdkVolume,
  spotifyViewMode,
  activateSpotifyPlayback,
  buildSpotifyFavoriteCommand,
} from '../lib/spotify-player.mjs';
import * as spotifyPlayer from '../lib/spotify-player.mjs';

test('navigates between every main screen', () => {
  const pages = [
    'home',
    'media',
    'navigation',
    'apps',
    'phone',
    'vehicle',
    'settings',
  ];
  for (const page of pages) {
    assert.equal(
      voraxReducer(initialState, { type: 'navigate', page }).page,
      page,
    );
  }
});

test('keeps the home shell, side menu and footer regions on every page', () => {
  for (const page of [
    'home',
    'media',
    'navigation',
    'apps',
    'phone',
    'vehicle',
    'settings',
    'spotify',
  ]) {
    const layout = shellLayoutForPage(page, true);
    assert.equal(layout.shellClass, 'shell');
    assert.match(layout.workClass, /(?:^|\s)homeWork(?:\s|$)/);
    assert.equal(layout.footer, page === 'spotify' ? 'spotify' : 'default');
  }
  assert.equal(shellLayoutForPage('spotify', false).footer, 'default');
});

test('opens Spotify and switches root tabs without changing playback', () => {
  const opened = voraxReducer(initialState, { type: 'openSpotify' });
  assert.equal(opened.page, 'spotify');
  assert.deepEqual(opened.spotifyRoute, { kind: 'root', tab: 'home' });
  assert.deepEqual(opened.spotifyStack, []);
  assert.equal(opened.playing, initialState.playing);

  for (const tab of ['home', 'search', 'library', 'playlists', 'liked']) {
    const selected = voraxReducer(opened, { type: 'spotifySelectTab', tab });
    assert.deepEqual(selected.spotifyRoute, { kind: 'root', tab });
    assert.deepEqual(selected.spotifyStack, []);
    assert.equal(selected.page, 'spotify');
  }
});

test('activates the Spotify audio element from a touch before playback', async () => {
  let activated = 0;
  const didActivate = await activateSpotifyPlayback({
    activateElement: async () => { activated += 1; },
  });

  assert.equal(didActivate, true);
  assert.equal(activated, 1);
  assert.equal(await activateSpotifyPlayback(null), false);
});

test('builds save and remove commands for a Spotify track favorite', () => {
  assert.deepEqual(buildSpotifyFavoriteCommand('spotify:track:t1', true), {
    path: '/me/library?uris=spotify%3Atrack%3At1',
    method: 'PUT',
  });
  assert.deepEqual(buildSpotifyFavoriteCommand('spotify:track:t1', false), {
    path: '/me/library?uris=spotify%3Atrack%3At1',
    method: 'DELETE',
  });
  assert.equal(buildSpotifyFavoriteCommand('', true), null);
});

test('navigates through Spotify details and returns one internal level at a time', () => {
  const search = voraxReducer(
    voraxReducer(initialState, { type: 'openSpotify' }),
    { type: 'spotifySelectTab', tab: 'search' },
  );
  const artist = voraxReducer(search, {
    type: 'spotifyOpen',
    route: { kind: 'artist', id: 'artist-1' },
  });
  const album = voraxReducer(artist, {
    type: 'spotifyOpen',
    route: { kind: 'album', id: 'album-1' },
  });
  assert.deepEqual(album.spotifyStack, [
    { kind: 'root', tab: 'search' },
    { kind: 'artist', id: 'artist-1' },
  ]);
  const backToArtist = voraxReducer(album, { type: 'spotifyBack' });
  assert.deepEqual(backToArtist.spotifyRoute, {
    kind: 'artist',
    id: 'artist-1',
  });
  const backToSearch = voraxReducer(backToArtist, { type: 'spotifyBack' });
  assert.deepEqual(backToSearch.spotifyRoute, { kind: 'root', tab: 'search' });
  const backHome = voraxReducer(backToSearch, { type: 'spotifyBack' });
  assert.equal(backHome.page, 'home');
  assert.equal(backHome.playing, initialState.playing);
});

test('restores only valid Spotify routes and lateral home exits directly', () => {
  const snapshot = {
    route: { kind: 'album', id: 'album-1' },
    stack: [{ kind: 'root', tab: 'search' }],
  };
  const restored = voraxReducer(initialState, {
    type: 'restoreSpotifyRoute',
    snapshot,
  });
  assert.equal(restored.page, 'spotify');
  assert.deepEqual(restored.spotifyRoute, snapshot.route);
  assert.deepEqual(restored.spotifyStack, snapshot.stack);
  assert.equal(
    voraxReducer(restored, { type: 'navigate', page: 'home' }).page,
    'home',
  );

  const malformed = voraxReducer(initialState, {
    type: 'restoreSpotifyRoute',
    snapshot: { route: { kind: 'album', id: '' }, stack: [] },
  });
  assert.deepEqual(malformed, initialState);
});

test('toggles playback without losing the current page', () => {
  const state = { ...initialState, page: 'media', playing: true };
  assert.deepEqual(voraxReducer(state, { type: 'togglePlayback' }), {
    ...state,
    playing: false,
  });
});

test('clamps volume to a safe 0–100 range', () => {
  assert.equal(
    voraxReducer(initialState, { type: 'setVolume', value: 130 }).volume,
    100,
  );
  assert.equal(
    voraxReducer(initialState, { type: 'setVolume', value: -15 }).volume,
    0,
  );
});

test('turns rejected Spotify playback commands into a visible safe message', () => {
  assert.equal(
    spotifyPlaybackErrorMessage(new Error('Spotify respondeu 404')),
    'Spotify respondeu 404',
  );
  assert.equal(
    spotifyPlaybackErrorMessage('offline'),
    'Não foi possível controlar a reprodução do Spotify.',
  );
  assert.equal(
    spotifyPlaybackErrorMessage({ message: 'Sua sessão expirou.' }),
    'Sua sessão expirou.',
  );
  assert.equal(
    spotifyPlayer.spotifyConnectionMessage({
      connected: true,
      status: 'ready',
      error: 'Spotify respondeu 404',
      hasTrack: true,
    }),
    'Spotify respondeu 404',
  );
});

test('enables controls only for the ready VORAX device and normalizes SDK volume', () => {
  assert.equal(spotifyCanControlDevice('connecting', ''), false);
  assert.equal(spotifyCanControlDevice('ready', ''), false);
  assert.equal(spotifyCanControlDevice('ready', 'vorax-device'), true);
  assert.equal(spotifySdkVolume(-10), 0);
  assert.equal(spotifySdkVolume(70), 0.7);
  assert.equal(spotifySdkVolume(140), 1);
});

test('updates vehicle drive mode and individual switches', () => {
  const sport = voraxReducer(initialState, {
    type: 'setDriveMode',
    mode: 'SPORT',
  });
  assert.equal(sport.driveMode, 'SPORT');
  const wifi = voraxReducer(sport, { type: 'toggleSetting', key: 'wifi' });
  assert.equal(wifi.settings.wifi, false);
  assert.equal(wifi.settings.bluetooth, true);
});

test('preserves the native 1672 by 941 cockpit aspect ratio inside any viewport', () => {
  assert.equal(fitScale(1672, 941), 1);
  assert.equal(fitScale(1324, 926), 1324 / 1672);
  assert.equal(fitScale(1920, 1080), Math.min(1920 / 1672, 1080 / 941));
});

test('exposes a deterministic pressed class for touchscreen feedback', () => {
  assert.equal(touchFeedback(false), '');
  assert.equal(touchFeedback(true), 'isPressed');
});

test('returns Spotify OAuth to the routable application root', () => {
  assert.equal(SPOTIFY_CLIENT_ID, 'c975847d539940a4846dd05cd39914ba');
  assert.equal(
    getSpotifyRedirectUri('http://localhost:3000'),
    'http://127.0.0.1:3000/',
  );
  assert.equal(
    getSpotifyRedirectUri('https://vorax.example'),
    'https://vorax.example/',
  );
});

test('canonicalizes localhost before creating origin-scoped Spotify PKCE state', () => {
  assert.equal(
    getSpotifyCanonicalAppUrl('http://localhost:3000/spotify?tab=library'),
    'http://127.0.0.1:3000/spotify?tab=library',
  );
  assert.equal(
    getSpotifyCanonicalAppUrl('http://127.0.0.1:3000/spotify'),
    null,
  );
  assert.equal(
    getSpotifyCanonicalAppUrl('https://vorax.example/spotify'),
    null,
  );
});

test('accepts a valid Spotify callback and rejects mismatched state', () => {
  const parseSpotifyCallback = spotifyAuth.parseSpotifyCallback;
  assert.equal(typeof parseSpotifyCallback, 'function');
  assert.deepEqual(
    parseSpotifyCallback('?code=spotify-code&state=expected-state', {
      expectedState: 'expected-state',
      verifier: 'pkce-verifier',
    }),
    { code: 'spotify-code', verifier: 'pkce-verifier' },
  );
  assert.equal(
    parseSpotifyCallback('?code=spotify-code&state=wrong-state', {
      expectedState: 'expected-state',
      verifier: 'pkce-verifier',
    }),
    null,
  );
});

test('builds a PKCE authorization request with the playback permissions', () => {
  const url = new URL(
    buildSpotifyAuthorizeUrl({
      redirectUri: 'http://127.0.0.1:3000/',
      challenge: 'challenge-value',
      state: 'state-value',
    }),
  );
  assert.equal(url.origin, 'https://accounts.spotify.com');
  assert.equal(url.pathname, '/authorize');
  assert.equal(url.searchParams.get('client_id'), SPOTIFY_CLIENT_ID);
  assert.equal(url.searchParams.get('code_challenge'), 'challenge-value');
  assert.equal(url.searchParams.get('state'), 'state-value');
  assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
  for (const scope of [
    'streaming',
    'user-read-playback-state',
    'user-modify-playback-state',
    'user-library-read',
    'user-library-modify',
    'playlist-read-private',
    'playlist-read-collaborative',
    'user-read-recently-played',
    'user-top-read',
  ]) {
    assert.ok(SPOTIFY_SCOPES.includes(scope));
  }
});

test('requires the expanded Spotify scopes once and stops after migration', () => {
  assert.equal(spotifyNeedsScopeUpgrade(null), true);
  assert.equal(spotifyNeedsScopeUpgrade('1'), true);
  assert.equal(spotifyNeedsScopeUpgrade(SPOTIFY_SCOPE_VERSION), false);

  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  assert.equal(
    spotifyNeedsScopeUpgrade(storage.getItem(SPOTIFY_SCOPE_VERSION_KEY)),
    true,
  );
  storage.setItem(SPOTIFY_SCOPE_VERSION_KEY, SPOTIFY_SCOPE_VERSION);
  assert.equal(
    spotifyNeedsScopeUpgrade(storage.getItem(SPOTIFY_SCOPE_VERSION_KEY)),
    false,
  );
  assert.equal(
    spotifyNeedsScopeUpgrade(storage.getItem(SPOTIFY_SCOPE_VERSION_KEY)),
    false,
  );
});

test('round-trips only valid internal Spotify return routes', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const route = {
    route: { kind: 'album', id: 'album-1' },
    stack: [{ kind: 'root', tab: 'playlists' }, { kind: 'artist', id: 'artist-1' }],
  };
  assert.equal(saveSpotifyReturnRoute(route, storage), true);
  assert.equal(values.has(SPOTIFY_RETURN_ROUTE_KEY), true);
  assert.deepEqual(consumeSpotifyReturnRoute(storage), route);
  assert.equal(values.has(SPOTIFY_RETURN_ROUTE_KEY), false);

  values.set(SPOTIFY_RETURN_ROUTE_KEY, JSON.stringify({ route: { kind: 'album', id: '' } }));
  assert.equal(consumeSpotifyReturnRoute(storage), null);
  values.set(SPOTIFY_RETURN_ROUTE_KEY, '{invalid-json');
  assert.equal(consumeSpotifyReturnRoute(storage), null);
});

test('treats a token as valid only while it has a safety margin', () => {
  assert.equal(
    isSpotifyTokenValid({ accessToken: 'token', expiresAt: 70_000 }, 0),
    true,
  );
  assert.equal(
    isSpotifyTokenValid({ accessToken: 'token', expiresAt: 50_000 }, 0),
    false,
  );
  assert.equal(isSpotifyTokenValid(null, 0), false);
});

test('formats Spotify millisecond positions and clamps progress', () => {
  assert.equal(formatPlaybackTime(102_000), '1:42');
  assert.equal(formatPlaybackTime(3_660_000), '61:00');
  assert.equal(playbackPercent(-1, 200_000), 0);
  assert.equal(playbackPercent(100_000, 200_000), 50);
  assert.equal(playbackPercent(300_000, 200_000), 100);
  assert.equal(playbackPercent(10, 0), 0);
});

test('builds device-targeted Spotify play commands for tracks and contexts', () => {
  assert.deepEqual(
    buildPlayCommand({
      deviceId: 'device id/1',
      trackUri: 'spotify:track:track-1',
    }),
    {
      path: '/me/player/play?device_id=device%20id%2F1',
      body: { uris: ['spotify:track:track-1'] },
    },
  );
  assert.deepEqual(
    buildPlayCommand({
      deviceId: 'device-1',
      contextUri: 'spotify:playlist:playlist-1',
      offsetUri: 'spotify:track:track-2',
    }),
    {
      path: '/me/player/play?device_id=device-1',
      body: {
        context_uri: 'spotify:playlist:playlist-1',
        offset: { uri: 'spotify:track:track-2' },
      },
    },
  );
});

test('refuses playback before the VORAX device is ready or with ambiguous input', () => {
  assert.deepEqual(
    buildPlayCommand({ deviceId: '', trackUri: 'spotify:track:track-1' }),
    { error: 'player-not-ready' },
  );
  assert.deepEqual(
    buildPlayCommand({
      deviceId: 'device-1',
      trackUri: 'spotify:track:track-1',
      contextUri: 'spotify:album:album-1',
    }),
    { error: 'invalid-play-source' },
  );
});

test('shows only the connection view while Spotify is logged out', () => {
  assert.equal(spotifyViewMode(false), 'connect');
  assert.equal(spotifyViewMode(true), 'player');
});

test('maps the current Spotify playback into the VORAX player', () => {
  const spotifyTrackFromPlayback = spotifyPlayer.spotifyTrackFromPlayback;
  assert.equal(typeof spotifyTrackFromPlayback, 'function');
  assert.deepEqual(
    spotifyTrackFromPlayback({
      item: {
        uri: 'spotify:track:123',
        name: 'Faixa real',
        artists: [{ name: 'Artista real' }],
        album: { images: [{ url: 'https://i.scdn.co/cover.jpg' }] },
        duration_ms: 215000,
      },
      progress_ms: 42000,
      is_playing: true,
    }),
    {
      track: {
        uri: 'spotify:track:123',
        title: 'Faixa real',
        artist: 'Artista real',
        cover: 'https://i.scdn.co/cover.jpg',
        durationMs: 215000,
      },
      positionMs: 42000,
      paused: false,
    },
  );
  assert.equal(spotifyTrackFromPlayback(null), null);
});

test('always explains the Spotify connection state to the driver', () => {
  const spotifyConnectionMessage = spotifyPlayer.spotifyConnectionMessage;
  assert.equal(typeof spotifyConnectionMessage, 'function');
  assert.equal(
    spotifyConnectionMessage({ connected: false, authError: 'Token inválido' }),
    'Token inválido',
  );
  assert.equal(
    spotifyConnectionMessage({ connected: true, status: 'connecting' }),
    'Conectando ao Spotify…',
  );
  assert.equal(
    spotifyConnectionMessage({ connected: true, status: 'ready', hasTrack: false }),
    'Spotify conectado · nenhuma reprodução ativa',
  );
  assert.equal(
    spotifyConnectionMessage({ connected: true, status: 'error', error: 'SDK indisponível' }),
    'SDK indisponível',
  );
});
