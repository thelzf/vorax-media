export const SPOTIFY_CLIENT_ID = 'c975847d539940a4846dd05cd39914ba';
export const SPOTIFY_TOKEN_KEY = 'vorax.spotify.token';
export const SPOTIFY_VERIFIER_KEY = 'vorax.spotify.verifier';
export const SPOTIFY_STATE_KEY = 'vorax.spotify.state';
export const SPOTIFY_SCOPE_VERSION = '2';
export const SPOTIFY_SCOPE_VERSION_KEY = 'vorax.spotify.scope-version';
export const SPOTIFY_SCOPE_UPGRADE_KEY = 'vorax.spotify.scope-upgrade';
export const SPOTIFY_RETURN_ROUTE_KEY = 'vorax.spotify.return-route';

export const SPOTIFY_SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'user-library-read',
  'user-library-modify',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-read-recently-played',
  'user-top-read',
];

export const spotifyNeedsScopeUpgrade = (storedVersion) =>
  storedVersion !== SPOTIFY_SCOPE_VERSION;

const validSpotifyRoute = (route) => {
  if (!route || typeof route !== 'object') return false;
  if (route.kind === 'root') {
    return ['home', 'search', 'library', 'playlists', 'podcasts', 'liked'].includes(route.tab);
  }
  return (
    ['playlist', 'artist', 'album'].includes(route.kind) &&
    typeof route.id === 'string' &&
    route.id.length > 0
  );
};

const validSpotifyReturnRoute = (value) =>
  Boolean(
    value &&
      typeof value === 'object' &&
      validSpotifyRoute(value.route) &&
      Array.isArray(value.stack) &&
      value.stack.every(validSpotifyRoute),
  );

export function saveSpotifyReturnRoute(route, storage = globalThis.sessionStorage) {
  if (!storage || !validSpotifyReturnRoute(route)) return false;
  storage.setItem(SPOTIFY_RETURN_ROUTE_KEY, JSON.stringify(route));
  return true;
}

export function consumeSpotifyReturnRoute(storage = globalThis.sessionStorage) {
  if (!storage) return null;
  const raw = storage.getItem(SPOTIFY_RETURN_ROUTE_KEY);
  storage.removeItem(SPOTIFY_RETURN_ROUTE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return validSpotifyReturnRoute(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export const getSpotifyCanonicalAppUrl = (href) => {
  const url = new URL(href);
  if (url.hostname !== 'localhost') return null;
  url.hostname = '127.0.0.1';
  return url.toString();
};

export const getSpotifyRedirectUri = (origin) => {
  const url = new URL(origin);
  if (url.hostname === 'localhost') url.hostname = '127.0.0.1';
  return `${url.origin}/`;
};

export function parseSpotifyCallback(search, { expectedState, verifier }) {
  const params = new URLSearchParams(search);
  const code = params.get('code');
  const returnedState = params.get('state');
  if (
    !code ||
    !verifier ||
    !returnedState ||
    returnedState !== expectedState
  ) {
    return null;
  }
  return { code, verifier };
}

export function buildSpotifyAuthorizeUrl({ redirectUri, challenge, state }) {
  const url = new URL('https://accounts.spotify.com/authorize');
  url.search = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: SPOTIFY_SCOPES.join(' '),
    show_dialog: 'false',
  }).toString();
  return url.toString();
}

export const isSpotifyTokenValid = (token, now = Date.now()) =>
  Boolean(token?.accessToken && token.expiresAt - now > 60_000);

export function randomUrlSafeString(length = 64) {
  const values = new Uint8Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) =>
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'.charAt(
      value % 66,
    ),
  ).join('');
}

export async function createCodeChallenge(verifier) {
  const bytes = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

async function requestToken(body, fetchImpl = fetch) {
  const response = await fetchImpl('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw Object.assign(new Error('Não foi possível renovar a conexão com o Spotify.'), {
      revoked: response.status === 400 && detail.error === 'invalid_grant',
    });
  }
  const payload = await response.json();
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresAt: Date.now() + payload.expires_in * 1000,
  };
}

export const exchangeSpotifyCode = (
  { code, verifier, redirectUri },
  fetchImpl,
) =>
  requestToken(
    {
      client_id: SPOTIFY_CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    },
    fetchImpl,
  );

export async function refreshSpotifyToken(token, fetchImpl) {
  const refreshed = await requestToken(
    {
      client_id: SPOTIFY_CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: token.refreshToken,
    },
    fetchImpl,
  );
  return {
    ...refreshed,
    refreshToken: refreshed.refreshToken || token.refreshToken,
  };
}
