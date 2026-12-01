'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SPOTIFY_STATE_KEY,
  SPOTIFY_SCOPE_UPGRADE_KEY,
  SPOTIFY_SCOPE_VERSION,
  SPOTIFY_SCOPE_VERSION_KEY,
  SPOTIFY_TOKEN_KEY,
  SPOTIFY_VERIFIER_KEY,
  buildSpotifyAuthorizeUrl,
  createCodeChallenge,
  consumeSpotifyReturnRoute,
  exchangeSpotifyCode,
  getSpotifyCanonicalAppUrl,
  getSpotifyRedirectUri,
  isSpotifyTokenValid,
  parseSpotifyCallback,
  randomUrlSafeString,
  refreshSpotifyToken,
  saveSpotifyReturnRoute,
  spotifyNeedsScopeUpgrade,
} from '../../lib/spotify-auth.mjs';

export type SpotifyToken = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

export function useSpotifyAuth() {
  const [token, setToken] = useState<SpotifyToken | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState('');
  const [needsAuthorization, setNeedsAuthorization] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<unknown>(null);

  const exchange = useRef<Promise<SpotifyToken> | null>(null);
  const renewal = useRef<Promise<SpotifyToken> | null>(null);

  useEffect(() => {
    let active = true;
    const restore = async () => {
      const canonicalUrl = getSpotifyCanonicalAppUrl(window.location.href);
      if (canonicalUrl) {
        window.location.replace(canonicalUrl);
        return;
      }
      const callbackParams = new URLSearchParams(window.location.search);
      if (callbackParams.has('code') || callbackParams.has('error')) {
        try {
          const providerError = callbackParams.get('error');
          if (providerError) {
            throw new Error(`Spotify recusou a autorização: ${providerError}`);
          }
          const expectedState = sessionStorage.getItem(SPOTIFY_STATE_KEY);
          const verifier = sessionStorage.getItem(SPOTIFY_VERIFIER_KEY);
          const callback = parseSpotifyCallback(window.location.search, {
            expectedState,
            verifier,
          });
          if (!callback) {
            throw new Error('Não foi possível validar o retorno do Spotify.');
          }
          exchange.current ??= exchangeSpotifyCode({
            ...callback,
            redirectUri: getSpotifyRedirectUri(window.location.origin),
          });
          const next = await exchange.current!;
          if (!active) return;
          localStorage.setItem(SPOTIFY_TOKEN_KEY, JSON.stringify(next));
          localStorage.setItem(
            SPOTIFY_SCOPE_VERSION_KEY,
            SPOTIFY_SCOPE_VERSION,
          );
          localStorage.removeItem(SPOTIFY_SCOPE_UPGRADE_KEY);
          sessionStorage.removeItem(SPOTIFY_STATE_KEY);
          sessionStorage.removeItem(SPOTIFY_VERIFIER_KEY);
          const returnRoute = consumeSpotifyReturnRoute(sessionStorage);
          window.history.replaceState({}, '', '/');
          setError('');
          if (active) {
            setToken(next);
            setNeedsAuthorization(false);
            setPendingRoute(returnRoute);
          }
        } catch (error) {
          if (!active) return;
          setPendingRoute(consumeSpotifyReturnRoute(sessionStorage));
          if (active) {
            setError(
              error instanceof Error
                ? error.message
                : 'Falha ao conectar ao Spotify.',
            );
          }
          window.history.replaceState({}, '', '/');
        } finally {
          if (active) setAuthReady(true);
        }
        return;
      }

      const raw = localStorage.getItem(SPOTIFY_TOKEN_KEY);
      if (!raw) {
        if (active) {
          setNeedsAuthorization(
            localStorage.getItem(SPOTIFY_SCOPE_UPGRADE_KEY) === 'true',
          );
        }
        if (active) setAuthReady(true);
        return;
      }
      try {
        const stored = JSON.parse(raw) as SpotifyToken;
        if (
          spotifyNeedsScopeUpgrade(
            localStorage.getItem(SPOTIFY_SCOPE_VERSION_KEY),
          )
        ) {
          localStorage.removeItem(SPOTIFY_TOKEN_KEY);
          localStorage.setItem(SPOTIFY_SCOPE_UPGRADE_KEY, 'true');
          if (active) setNeedsAuthorization(true);
          return;
        }
        const next = isSpotifyTokenValid(stored)
          ? stored
          : await (renewal.current ??= refreshSpotifyToken(stored));
        if (!active) return;
        localStorage.setItem(SPOTIFY_TOKEN_KEY, JSON.stringify(next));
        if (active) setToken(next);
      } catch {
        localStorage.removeItem(SPOTIFY_TOKEN_KEY);
      } finally {
        if (active) setAuthReady(true);
      }
    };
    void restore();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const timer = window.setTimeout(
      async () => {
        try {
          const fresh = await refreshSpotifyToken(token);
          if (!active) return;
          localStorage.setItem(SPOTIFY_TOKEN_KEY, JSON.stringify(fresh));
          setToken(fresh);
        } catch {
          if (!active) return;
          localStorage.removeItem(SPOTIFY_TOKEN_KEY);
          setToken(null);
          setError(
            'Não foi possível renovar a sessão. Conecte o Spotify novamente.',
          );
        }
      },
      Math.max(0, token.expiresAt - Date.now() - 60_000),
    );
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [token]);

  const login = useCallback(async (returnRoute?: unknown) => {
    setError('');
    try {
      if (!window.isSecureContext)
        throw new Error(
          'Abra a central por HTTPS ou pelo endereço local 127.0.0.1 para conectar o Spotify.',
        );
      if (returnRoute) saveSpotifyReturnRoute(returnRoute, sessionStorage);
      const verifier = randomUrlSafeString(64);
      const state = randomUrlSafeString(32);
      const challenge = await createCodeChallenge(verifier);
      const redirectUri = getSpotifyRedirectUri(window.location.origin);
      sessionStorage.setItem(SPOTIFY_VERIFIER_KEY, verifier);
      sessionStorage.setItem(SPOTIFY_STATE_KEY, state);
      window.location.assign(
        buildSpotifyAuthorizeUrl({ redirectUri, challenge, state }),
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível iniciar a conexão.',
      );
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SPOTIFY_TOKEN_KEY);
    localStorage.removeItem(SPOTIFY_SCOPE_VERSION_KEY);
    localStorage.removeItem(SPOTIFY_SCOPE_UPGRADE_KEY);
    setToken(null);
    setNeedsAuthorization(false);
    setPendingRoute(null);
    setError('');
  }, []);

  const invalidateSession = useCallback(
    (message = 'Sua sessão do Spotify expirou. Conecte novamente.') => {
      localStorage.removeItem(SPOTIFY_TOKEN_KEY);
      localStorage.removeItem(SPOTIFY_SCOPE_VERSION_KEY);
      setToken(null);
      setNeedsAuthorization(false);
      setError(message);
    },
    [],
  );

  return {
    token,
    authReady,
    error,
    needsAuthorization,
    pendingRoute,
    login,
    logout,
    invalidateSession,
  };
}
