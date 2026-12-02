const text = (value) => (typeof value === 'string' ? value : '');
const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

function largestImage(images) {
  if (!Array.isArray(images) || images.length === 0) return '';
  return images
    .filter((image) => image && typeof image.url === 'string' && image.url.trim())
    .toSorted(
      (left, right) =>
        number(right.width) * number(right.height) -
        number(left.width) * number(left.height),
    )[0]?.url || '';
}

const normalizeArtists = (artists) =>
  (Array.isArray(artists) ? artists : [])
    .filter((artist) => artist && (artist.id || artist.name))
    .map((artist) => ({ id: text(artist.id), name: text(artist.name) }));

export function normalizeProfile(raw) {
  if (!raw) return null;
  const name = text(raw.display_name) || text(raw.id);
  return {
    id: text(raw.id),
    name,
    firstName: name.trim().split(/\s+/)[0] || 'Motorista',
    image: largestImage(raw.images),
    product: text(raw.product),
  };
}

export function normalizeTrack(raw) {
  if (!raw || (!raw.id && !raw.uri && !raw.name)) return null;
  const artists = normalizeArtists(raw.artists);
  return {
    id: text(raw.id),
    uri: text(raw.uri),
    name: text(raw.name),
    subtitle: artists.map((artist) => artist.name).filter(Boolean).join(', '),
    artists,
    albumId: text(raw.album?.id),
    albumName: text(raw.album?.name),
    image: largestImage(raw.album?.images || raw.images),
    durationMs: number(raw.duration_ms),
    explicit: Boolean(raw.explicit),
    trackNumber: number(raw.track_number),
  };
}

export function normalizePlaylistItem(raw) {
  return normalizeTrack(raw?.item || raw?.track || null);
}

export function normalizeRecentlyPlayed(raw) {
  const track = normalizeTrack(raw?.track || raw?.item || null);
  if (!track) return null;
  return { ...track, playedAt: text(raw.played_at) };
}

export function normalizePlaylist(raw) {
  if (!raw || (!raw.id && !raw.uri && !raw.name)) return null;
  return {
    id: text(raw.id),
    uri: text(raw.uri),
    name: text(raw.name),
    subtitle: text(raw.owner?.display_name),
    description: text(raw.description),
    image: largestImage(raw.images),
    total: number(raw.items?.total ?? raw.tracks?.total),
    collaborative: Boolean(raw.collaborative),
  };
}

export function normalizeAlbum(raw) {
  if (!raw || (!raw.id && !raw.uri && !raw.name)) return null;
  const artists = normalizeArtists(raw.artists);
  const releaseDate = text(raw.release_date);
  return {
    id: text(raw.id),
    uri: text(raw.uri),
    name: text(raw.name),
    subtitle: artists.map((artist) => artist.name).filter(Boolean).join(', '),
    artists,
    image: largestImage(raw.images),
    releaseDate,
    year: releaseDate.slice(0, 4),
    total: number(raw.total_tracks ?? raw.tracks?.total),
  };
}

export function normalizeArtist(raw) {
  if (!raw || (!raw.id && !raw.uri && !raw.name)) return null;
  return {
    id: text(raw.id),
    uri: text(raw.uri),
    name: text(raw.name),
    subtitle: 'Artista',
    image: largestImage(raw.images),
    followers: number(raw.followers?.total),
    genres: Array.isArray(raw.genres) ? raw.genres.filter(Boolean) : [],
  };
}

export function normalizePage(raw, itemNormalizer) {
  const rawItems = Array.isArray(raw?.items) ? raw.items : [];
  return {
    items: rawItems.map(itemNormalizer).filter(Boolean),
    total: number(raw?.total),
    next: typeof raw?.next === 'string' && raw.next ? raw.next : null,
  };
}

const cappedPage = (raw, normalizer) => {
  const page = normalizePage(raw, normalizer);
  return { ...page, items: page.items.slice(0, 10) };
};

export function normalizeSearch(raw) {
  return {
    tracks: cappedPage(raw?.tracks, normalizeTrack),
    artists: cappedPage(raw?.artists, normalizeArtist),
    albums: cappedPage(raw?.albums, normalizeAlbum),
    playlists: cappedPage(raw?.playlists, normalizePlaylist),
  };
}

const SPOTIFY_HOME_SECTIONS = [
  'Perfil',
  'Playlists',
  'Músicas curtidas',
  'Tocados recentemente',
  'Mais ouvidas',
];

export function normalizeSpotifyHomeSettlements(results = []) {
  const rejected = results
    .map((result, index) => ({ result, index }))
    .filter(({ result }) => result?.status === 'rejected');
  const reconnect = rejected.find(
    ({ result }) => result.reason?.kind === 'reconnect',
  );
  const fulfilled = (index) =>
    results[index]?.status === 'fulfilled' ? results[index].value : null;

  return {
    profile: fulfilled(0) ? normalizeProfile(fulfilled(0)) : null,
    playlists: normalizePage(fulfilled(1), normalizePlaylist).items,
    likedTotal: fulfilled(2)?.total ?? null,
    liked: normalizePage(fulfilled(2), (item) =>
      normalizeTrack(item?.track || item?.item),
    ).items,
    recent: normalizePage(fulfilled(3), normalizeRecentlyPlayed).items,
    top: normalizePage(fulfilled(4), normalizeTrack).items,
    failedSections: rejected.map(({ index }) => SPOTIFY_HOME_SECTIONS[index]),
    error:
      reconnect?.result.reason ||
      (rejected.length === SPOTIFY_HOME_SECTIONS.length
        ? rejected[0]?.result.reason || new Error('Spotify indisponível')
        : null),
  };
}

export function spotifyApiError(status, retryAfter = 0) {
  const parsedRetry = Math.max(0, number(retryAfter));
  if (status === 401) {
    return {
      status,
      kind: 'reconnect',
      message: 'Sua sessão do Spotify expirou. Conecte novamente.',
      retryAfter: 0,
    };
  }
  if (status === 403) {
    return {
      status,
      kind: 'forbidden',
      message:
        'Este conteúdo não está disponível para sua conta ou requer Spotify Premium.',
      retryAfter: 0,
    };
  }
  if (status === 429) {
    return {
      status,
      kind: 'rate-limit',
      message:
        'O Spotify recebeu muitas solicitações. Tente novamente em instantes.',
      retryAfter: parsedRetry,
    };
  }
  return {
    status,
    kind: 'generic',
    message: 'Não foi possível carregar o Spotify agora.',
    retryAfter: 0,
  };
}

export function spotifyAppMode({ authReady, connected, needsAuthorization }) {
  if (!authReady) return 'loading';
  if (connected) return 'catalog';
  return needsAuthorization ? 'authorize' : 'connect';
}

export function spotifyRouteSurface(route) {
  if (route?.kind === 'root' && route.tab === 'home') return 'dashboard';
  if (['playlist', 'artist', 'album'].includes(route?.kind)) return 'detail';
  return 'collection';
}

export const spotifyGridPreset = spotifyRouteSurface;

export function spotifyGreeting(profile, hour = new Date().getHours()) {
  const period = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  return `${period}, ${profile?.firstName || 'Motorista'}`;
}

export const spotifySearchHasResults = (search) =>
  ['tracks', 'artists', 'albums', 'playlists'].some(
    (group) => Array.isArray(search?.[group]?.items) && search[group].items.length > 0,
  );

export function spotifyDetailPlayTarget(kind, entity, tracks = []) {
  if (kind === 'artist') {
    const trackUri = tracks[0]?.uri;
    return trackUri ? { type: 'track', trackUri } : null;
  }
  if (!['playlist', 'album'].includes(kind) || !entity?.uri) return null;
  return {
    type: 'context',
    contextUri: entity.uri,
    offsetUri: tracks[0]?.uri || '',
  };
}
