export const formatPlaybackTime = (milliseconds) => {
  const totalSeconds = Math.max(0, Math.floor(Number(milliseconds) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

export const playbackPercent = (positionMs, durationMs) => {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return 0;
  return Math.max(0, Math.min(100, (Number(positionMs) / durationMs) * 100));
};

export const spotifyViewMode = (connected) =>
  connected ? 'player' : 'connect';

export const spotifyPlaybackErrorMessage = (error) =>
  error && typeof error.message === 'string' && error.message
    ? error.message
    : 'Não foi possível controlar a reprodução do Spotify.';

export const spotifyCanControlDevice = (status, deviceId) =>
  status === 'ready' && Boolean(deviceId);

export const spotifySdkVolume = (percent) =>
  Math.max(0, Math.min(1, Number(percent) / 100));

export async function activateSpotifyPlayback(player) {
  if (!player || typeof player.activateElement !== 'function') return false;
  await player.activateElement();
  return true;
}

export function buildSpotifyFavoriteCommand(trackUri, favorite) {
  if (!trackUri) return null;
  return {
    path: `/me/library?uris=${encodeURIComponent(trackUri)}`,
    method: favorite ? 'PUT' : 'DELETE',
  };
}

export function buildPlayCommand({
  deviceId,
  trackUri = '',
  contextUri = '',
  offsetUri = '',
}) {
  if (!deviceId) return { error: 'player-not-ready' };
  if (Boolean(trackUri) === Boolean(contextUri)) {
    return { error: 'invalid-play-source' };
  }
  const body = trackUri
    ? { uris: [trackUri] }
    : {
        context_uri: contextUri,
        ...(offsetUri ? { offset: { uri: offsetUri } } : {}),
      };
  return {
    path: `/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
    body,
  };
}

export function spotifyTrackFromPlayback(playback) {
  const item = playback?.item;
  if (!item?.uri || !item?.name) return null;
  const images = item.album?.images || item.images || [];
  return {
    track: {
      uri: item.uri,
      title: item.name,
      artist: (item.artists || []).map((artist) => artist.name).join(', '),
      cover: images[0]?.url || '',
      durationMs: item.duration_ms || 0,
    },
    positionMs: playback.progress_ms || 0,
    paused: !playback.is_playing,
  };
}

export function spotifyConnectionMessage({
  connected,
  status,
  error,
  authError,
  hasTrack,
}) {
  if (!connected) return authError || '';
  if (error) return error;
  if (status === 'error') return error || 'Falha ao iniciar o Spotify.';
  if (status === 'connecting') return 'Conectando ao Spotify…';
  if (status === 'ready' && !hasTrack) {
    return 'Spotify conectado · nenhuma reprodução ativa';
  }
  return '';
}
