import { spotifyApiError } from './spotify-catalog.mjs';

const API_ROOT = 'https://api.spotify.com/v1';

/** @param {{token?: string, getAccessToken?: (rejected?: string) => Promise<string>, path: string, signal?: AbortSignal, init?: RequestInit, fetchImpl?: typeof fetch}} options */
export async function spotifyApiResponse({
  token,
  getAccessToken,
  path,
  signal,
  fetchImpl = fetch,
  init = {},
}) {
  const url = new URL(path.startsWith('https://') ? path : API_ROOT + path);
  if (url.origin !== 'https://api.spotify.com')
    throw new Error('Destino Spotify inválido.');
  const send = (accessToken) => {
    const headers = new Headers(init.headers);
    headers.set('Authorization', 'Bearer ' + accessToken);
    return fetchImpl(url.href, {
      ...init,
      headers,
      signal: signal ?? init.signal,
    });
  };
  const access = getAccessToken ? await getAccessToken() : token;
  let response = await send(access);
  if (response.status === 401 && getAccessToken) {
    response = await send(await getAccessToken(access));
  }
  if (getAccessToken && response.status === 401) {
    throw new Error(
      'O Spotify não aceitou o pedido após renovar a sessão. Tente novamente.',
    );
  }
  if (!response.ok) {
    const detail = spotifyApiError(
      response.status,
      response.headers.get('Retry-After') || 0,
    );
    throw Object.assign(new Error(detail.message), detail);
  }
  return response;
}

export async function spotifyApiRequest(options) {
  const response = await spotifyApiResponse(options);
  return response.status === 204 ? null : response.json();
}

export function buildSpotifySearchPath(query) {
  const clean = String(query || '').trim();
  if (!clean) return '';
  return `/search?q=${encodeURIComponent(clean)}&type=${encodeURIComponent(
    'track,artist,album,playlist',
  )}&limit=10`;
}

export function createLatestRequestGuard() {
  let latest = 0;
  return {
    begin() {
      latest += 1;
      return latest;
    },
    isCurrent(id) {
      return id === latest;
    },
  };
}

export const isSpotifyAbort = (error) => error?.name === 'AbortError';
