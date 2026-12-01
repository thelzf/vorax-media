'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildPlayCommand,
  spotifyCanControlDevice,
  spotifyPlaybackErrorMessage,
  spotifySdkVolume,
  spotifyTrackFromPlayback,
  activateSpotifyPlayback,
  buildSpotifyFavoriteCommand,
} from '../../lib/spotify-player.mjs';
import { spotifyApiError } from '../../lib/spotify-catalog.mjs';
import type { SpotifyToken } from './useSpotifyAuth';

declare global {
  interface Window {
    Spotify?: {
      Player: new (options: Record<string, unknown>) => SpotifyPlayerInstance;
    };
    onSpotifyWebPlaybackSDKReady?: () => void;
  }
}

type SpotifyPlayerInstance = {
  addListener: (event: string, callback: (payload: never) => void) => boolean;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  togglePlay: () => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  setVolume: (volume: number) => Promise<void>;
  activateElement?: () => Promise<void>;
  getCurrentState: () => Promise<SpotifySdkState | null>;
};

type SpotifySdkState = {
  duration: number;
  position: number;
  paused: boolean;
  shuffle: boolean;
  repeat_mode: number;
  track_window: {
    current_track: {
      uri: string;
      name: string;
      artists: Array<{ name: string }>;
      album: { images: Array<{ url: string }> };
    };
  };
};

export type SpotifyNowPlaying = {
  uri: string;
  title: string;
  artist: string;
  cover: string;
  durationMs: number;
};

const EMPTY_TRACK: SpotifyNowPlaying = {
  uri: '',
  title: '',
  artist: '',
  cover: '',
  durationMs: 0,
};

export function useSpotifyPlayer(
  token: SpotifyToken | null,
  { onUnauthorized }: { onUnauthorized?: (message?: string) => void } = {},
) {
  const [attempt, retry] = useState(0);
  const tokenRef = useRef(token);
  useEffect(() => { tokenRef.current = token; }, [token]);
  const connected = Boolean(token);
  const playerRef = useRef<SpotifyPlayerInstance | null>(null);
  const [deviceId, setDeviceId] = useState('');
  const [status, setStatus] = useState<
    'disconnected' | 'connecting' | 'ready' | 'error'
  >(token ? 'connecting' : 'disconnected');
  const [error, setError] = useState('');
  const [errorKind, setErrorKind] = useState('');
  const [track, setTrack] = useState<SpotifyNowPlaying>(EMPTY_TRACK);
  const [positionMs, setPositionMs] = useState(0);
  const [paused, setPaused] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<0 | 1 | 2>(0);
  const [favorite, setFavorite] = useState(false);

  const api = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const token = tokenRef.current;
      if (!token) throw new Error('Spotify não conectado');
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token.accessToken}`);
      const response = await fetch(`https://api.spotify.com/v1${path}`, {
        ...init,
        headers,
      });
      if (!response.ok && response.status !== 204) {
        const classified = spotifyApiError(
          response.status,
          Number(response.headers.get('Retry-After') || 0),
        );
        if (classified.kind === 'reconnect') onUnauthorized?.(classified.message);
        throw Object.assign(new Error(classified.message), classified);
      }
      return response;
    },
    [onUnauthorized],
  );

  const reportPlaybackError = useCallback((playbackError: unknown) => {
    setError(spotifyPlaybackErrorMessage(playbackError));
    setErrorKind(
      typeof playbackError === 'object' && playbackError && 'kind' in playbackError
        ? String(playbackError.kind)
        : 'generic',
    );
  }, []);
  const clearPlaybackError = useCallback(() => {
    setError('');
    setErrorKind('');
  }, []);

  const applyPlayback = useCallback((playback: unknown) => {
    const current = spotifyTrackFromPlayback(playback);
    if (!current) return false;
    setTrack(current.track);
    setPositionMs(current.positionMs);
    setPaused(current.paused);
    return true;
  }, []);

  useEffect(() => {
    if (!connected) {
      setDeviceId('');
      setStatus('disconnected');
      setTrack(EMPTY_TRACK);
      return;
    }
    let active = true;
    queueMicrotask(() => active && setStatus('connecting'));

    const initialize = () => {
      if (!active || !window.Spotify || playerRef.current) return;
      const player = new window.Spotify.Player({
        name: 'VORAX OS',
        volume: 0.7,
        enableMediaSession: true,
        getOAuthToken: (callback: (value: string) => void) =>
          callback(tokenRef.current?.accessToken ?? ''),
      });
      playerRef.current = player;

      player.addListener(
        'ready',
        async ({ device_id }: { device_id: string }) => {
          if (!active) return;
          setDeviceId(device_id);
          setStatus('ready');
          try {
            await api('/me/player', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ device_ids: [device_id] }),
            });
            const playbackResponse = await api(
              '/me/player/currently-playing',
            );
            if (playbackResponse.status !== 204) {
              applyPlayback(await playbackResponse.json());
            }

          } catch (transferError) {
            reportPlaybackError(transferError);
          }
        },
      );
      player.addListener('not_ready', () => {
        if (!active) return;
        setDeviceId('');
        setStatus('connecting');
        setError('O dispositivo Spotify ficou indisponível. Reconecte o player.');
      });
      player.addListener('autoplay_failed', () => {
        if (!active) return;
        setError('O navegador bloqueou o áudio. Toque novamente em reproduzir.');
        setErrorKind('autoplay');
      });
      for (const event of [
        'initialization_error',
        'authentication_error',
        'account_error',
        'playback_error',
      ]) {
        player.addListener(event, ({ message }: { message: string }) => {
          if (!active) return;
          setError(message);
          setErrorKind('generic');
          if (event !== 'playback_error') setStatus('error');
        });
      }
      player.addListener(
        'player_state_changed',
        async (state: SpotifySdkState) => {
          if (!active || !state) return;
          const current = state.track_window.current_track;
          applyPlayback({
            item: {
              ...current,
              duration_ms: state.duration,
            },
            progress_ms: state.position,
            is_playing: !state.paused,
          });
          setShuffle(Boolean(state.shuffle));
          setRepeatMode((state.repeat_mode || 0) as 0 | 1 | 2);
          try {
            const response = await api(
              `/me/library/contains?uris=${encodeURIComponent(current.uri)}`,
            );
            const values = (await response.json()) as boolean[];
            if (active) setFavorite(Boolean(values[0]));
          } catch {
            if (active) setFavorite(false);
          }
        },
      );
      void player.connect().then((connected) => {
        if (!active || connected) return;
        setError('O Web Playback SDK não conseguiu conectar.');
        setErrorKind('generic');
        setStatus('error');
      }).catch(() => {
        if (!active) return;
        setError('Falha na conexão com o dispositivo Spotify.');
        setStatus('error');
      });
    };

    if (window.Spotify) initialize();
    else {
      window.onSpotifyWebPlaybackSDKReady = initialize;
      if (!document.querySelector('script[data-vorax-spotify]')) {
        const script = document.createElement('script');
        script.src = 'https://sdk.scdn.co/spotify-player.js';
        script.async = true;
        script.dataset.voraxSpotify = 'true';
        script.onerror = () => {
          script.remove();
          if (!active) return;
          setError('Não foi possível carregar o player do Spotify.');
          setErrorKind('generic');
          setStatus('error');
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      active = false;
      playerRef.current?.disconnect();
      playerRef.current = null;
    };
  }, [api, applyPlayback, reportPlaybackError, connected, attempt]);

  useEffect(() => {
    if (paused || status !== 'ready') return;
    const interval = window.setInterval(
      () => setPositionMs((value) => Math.min(value + 1000, track.durationMs)),
      1000,
    );
    return () => window.clearInterval(interval);
  }, [paused, status, track.durationMs]);

  const seek = useCallback(async (value: number) => {
    setPositionMs(value);
    try {
      await playerRef.current?.seek(value);
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [reportPlaybackError]);

  const toggleFavorite = useCallback(async () => {
    if (!track.uri) return;
    const next = !favorite;
    try {
      await api(`/me/library?uris=${encodeURIComponent(track.uri)}`, {
        method: next ? 'PUT' : 'DELETE',
      });
      setFavorite(next);
      clearPlaybackError();
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [api, clearPlaybackError, favorite, reportPlaybackError, track.uri]);

  const setTrackFavorite = useCallback(async (trackUri: string, next: boolean) => {
    const command = buildSpotifyFavoriteCommand(trackUri, next);
    if (!command) return false;
    try {
      await api(command.path, { method: command.method });
      if (track.uri === trackUri) setFavorite(next);
      clearPlaybackError();
      return true;
    } catch (playbackError) {
      reportPlaybackError(playbackError);
      return false;
    }
  }, [api, clearPlaybackError, reportPlaybackError, track.uri]);

  const toggleShuffle = useCallback(async () => {
    const next = !shuffle;
    try {
      await api(
        `/me/player/shuffle?state=${next}${deviceId ? `&device_id=${deviceId}` : ''}`,
        { method: 'PUT' },
      );
      setShuffle(next);
      clearPlaybackError();
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [api, clearPlaybackError, deviceId, reportPlaybackError, shuffle]);

  const cycleRepeat = useCallback(async () => {
    const next = ((repeatMode + 1) % 3) as 0 | 1 | 2;
    const value = ['off', 'context', 'track'][next];
    try {
      await api(
        `/me/player/repeat?state=${value}${deviceId ? `&device_id=${deviceId}` : ''}`,
        { method: 'PUT' },
      );
      setRepeatMode(next);
      clearPlaybackError();
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [api, clearPlaybackError, deviceId, repeatMode, reportPlaybackError]);

  const refreshPlayback = useCallback(async () => {
    const response = await api('/me/player/currently-playing');
    if (response.status !== 204) applyPlayback(await response.json());
  }, [api, applyPlayback]);

  const runPlayCommand = useCallback(
    async (command: ReturnType<typeof buildPlayCommand>) => {
      if ('error' in command) return command;
      try {
        await activateSpotifyPlayback(playerRef.current);
        await api(command.path, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(command.body),
        });
        clearPlaybackError();
        try {
          await refreshPlayback();
        } catch {
          // The SDK event remains the source of truth when polling is delayed.
        }
        return { ok: true as const };
      } catch (playbackError) {
        const message = spotifyPlaybackErrorMessage(playbackError);
        reportPlaybackError(playbackError);
        return { error: message };
      }
    },
    [api, clearPlaybackError, refreshPlayback, reportPlaybackError],
  );

  const playTrack = useCallback(
    (uri: string) => runPlayCommand(buildPlayCommand({ deviceId, trackUri: uri })),
    [deviceId, runPlayCommand],
  );

  const playContext = useCallback(
    (contextUri: string, offsetUri = '') =>
      runPlayCommand(buildPlayCommand({ deviceId, contextUri, offsetUri })),
    [deviceId, runPlayCommand],
  );

  const runSdkAction = useCallback(async (action: 'toggle' | 'previous' | 'next') => {
    try {
      const sdk = playerRef.current;
      if (!sdk) return;
      await activateSpotifyPlayback(sdk);
      if (action === 'toggle') await sdk.togglePlay();
      if (action === 'previous') await sdk.previousTrack();
      if (action === 'next') await sdk.nextTrack();
      clearPlaybackError();
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [clearPlaybackError, reportPlaybackError]);

  const setVolume = useCallback(async (percent: number) => {
    try {
      await playerRef.current?.setVolume(spotifySdkVolume(percent));
      clearPlaybackError();
    } catch (playbackError) {
      reportPlaybackError(playbackError);
    }
  }, [clearPlaybackError, reportPlaybackError]);

  return {
    reconnect: () => { clearPlaybackError(); retry(value => value + 1); },
    deviceId,
    canPlay: spotifyCanControlDevice(status, deviceId),
    status,
    error,
    errorKind,
    track,
    positionMs,
    paused,
    shuffle,
    repeatMode,
    favorite,
    togglePlay: () => runSdkAction('toggle'),
    previous: () => runSdkAction('previous'),
    next: () => runSdkAction('next'),
    seek,
    setVolume,
    clearError: clearPlaybackError,
    toggleFavorite,
    setTrackFavorite,
    toggleShuffle,
    cycleRepeat,
    playTrack,
    playContext,
  };
}
