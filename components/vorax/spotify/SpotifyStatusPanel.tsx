import { AlertTriangle, LoaderCircle, Music2, RefreshCw } from 'lucide-react';

type StatusError = {
  kind?: string;
  message: string;
  retryAfter?: number;
};

export function SpotifyStatusPanel({
  loading = false,
  empty = false,
  error,
  onRetry,
  onReconnect,
  title,
}: {
  loading?: boolean;
  empty?: boolean;
  error?: StatusError;
  onRetry?: () => void;
  onReconnect?: () => void;
  title?: string;
}) {
  if (loading) {
    return (
      <output className="spotifyAppStatus">
        <LoaderCircle className="spotifyAppSpinner" />
        <b>Carregando seu Spotify…</b>
      </output>
    );
  }
  if (error) {
    const reconnect = error.kind === 'reconnect';
    const retryAfter = error.retryAfter || 0;
    return (
      <div className="spotifyAppStatus isError" role="alert">
        <AlertTriangle />
        <b>{error.message}</b>
        {error.kind === 'rate-limit' && retryAfter > 0 && (
          <small>Tente novamente em cerca de {retryAfter}s.</small>
        )}
        <button onClick={reconnect ? onReconnect : onRetry}>
          <RefreshCw /> {reconnect ? 'Conectar novamente' : 'Tentar novamente'}
        </button>
      </div>
    );
  }
  if (empty) {
    return (
      <div className="spotifyAppStatus">
        <Music2 />
        <b>{title || 'Nenhum conteúdo encontrado.'}</b>
      </div>
    );
  }
  return null;
}
