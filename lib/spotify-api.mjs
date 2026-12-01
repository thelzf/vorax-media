import { spotifyApiError } from './spotify-catalog.mjs';

const API_ROOT = 'https://api.spotify.com/v1';

export async function spotifyApiRequest({
  token,
  path,
  signal,
  fetchImpl = fetch,
  init = {},
}) {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const url = path.startsWith('https://') ? path : `${API_ROOT}${path}`;
  const response = await fetchImpl(url, { ...init, headers, signal });
  if (response.status === 204) return null;
  if (!response.ok) {
    const detail = spotifyApiError(
      response.status,
      response.headers.get('Retry-After') || 0,
    );
    throw Object.assign(new Error(detail.message), detail);
  }
  return response.json();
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
