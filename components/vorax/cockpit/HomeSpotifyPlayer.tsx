import { Heart, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { formatPlaybackTime, playbackPercent } from '../../../lib/spotify-player.mjs';
import type { useSpotifyPlayer } from '../useSpotifyPlayer';
import { SpotifyArtwork } from '../spotify/SpotifyArtwork';
import { useCoverAccent } from '../spotify/useCoverAccent';
import { SpotifyLogo } from '../spotify/SpotifyLogo';

function TransportButton({ label, children, onClick, primary, pressed, disabled }: {
  label: string; children: ReactNode; onClick: () => void; primary?: boolean; pressed?: boolean; disabled?: boolean;
}) {
  return <button type="button" aria-label={label} aria-pressed={pressed} disabled={disabled}
    className={primary ? 'deckPrimary' : undefined} onClick={onClick}>{children}</button>;
}

function PlaybackTimeline({ position, duration, disabled, onSeek }: {
  position: number; duration: number; disabled: boolean; onSeek: (value: number) => void;
}) {
  return <div className="deckTimeline">
    <input aria-label="Posição da música" aria-valuetext={formatPlaybackTime(position)} type="range"
      min={0} max={Math.max(duration,1)} step={1000} value={Math.min(position,duration)} disabled={disabled}
      style={{ '--played': playbackPercent(position,duration)+'%' } as CSSProperties}
      onChange={e=>onSeek(Number(e.target.value))} />
    <div><span>{formatPlaybackTime(position)}</span><span>{formatPlaybackTime(duration)}</span></div>
  </div>;
}

export function HomeSpotifyPlayer({ player, connected, playing, onToggle, onOpen, notify }: {
  player: ReturnType<typeof useSpotifyPlayer>; connected: boolean; playing: boolean;
  onToggle: () => void; onOpen: () => void; notify: (message: string) => void;
}) {
  const [position, seek] = useState(102000);
  const [favorite, setFavorite] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const hasTrack = Boolean(player.track.uri);
  const cover = connected ? player.track.cover : '/cockpit/cover.webp';
  const accent = useCoverAccent(cover);
  const paused = connected ? player.paused : !playing;
  const unavailable = connected && !player.canPlay;
  const title = connected ? player.track.title || 'Spotify conectado' : 'Pretos no Topo';
  const needAccount = () => notify('Conecte o Spotify para trocar de faixa.');
  return <section style={{'--cover-accent':accent} as CSSProperties} className="spotifyDeck" aria-label="Player do Spotify">
    <button type="button" className="deckOpen" aria-label="Abrir guia do Spotify" onClick={onOpen} />
    <div className="deckBrand"><SpotifyLogo /><b>Spotify</b></div>
    <SpotifyArtwork className="deckCover" src={cover} alt={title} />
    <div className="deckTrack"><strong>{title}</strong><span>{connected ? player.track.artist || 'Escolha uma música' : 'Jotapê'}</span></div>
    <button type="button" className="deckHeart" aria-label="Favoritar faixa" aria-pressed={connected ? player.favorite : favorite}
      disabled={connected && !hasTrack} onClick={connected ? player.toggleFavorite : ()=>setFavorite(!favorite)}><Heart /></button>
    <PlaybackTimeline position={connected ? player.positionMs : position} duration={connected ? player.track.durationMs : 238000}
      disabled={unavailable || (connected && !hasTrack)} onSeek={connected ? player.seek : seek} />
    <div className="deckTransport">
      <TransportButton label="Embaralhar" pressed={connected ? player.shuffle : shuffle} disabled={unavailable}
        onClick={connected ? player.toggleShuffle : ()=>setShuffle(!shuffle)}><Shuffle /></TransportButton>
      <TransportButton label="Faixa anterior" disabled={unavailable} onClick={connected ? player.previous : needAccount}><SkipBack fill="currentColor" /></TransportButton>
      <TransportButton label={paused ? 'Reproduzir' : 'Pausar'} primary disabled={unavailable || (connected && !hasTrack)}
        onClick={connected ? player.togglePlay : onToggle}>{paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}</TransportButton>
      <TransportButton label="Próxima faixa" disabled={unavailable} onClick={connected ? player.next : needAccount}><SkipForward fill="currentColor" /></TransportButton>
      <TransportButton label="Repetição" pressed={connected ? Boolean(player.repeatMode) : repeat} disabled={unavailable}
        onClick={connected ? player.cycleRepeat : ()=>setRepeat(!repeat)}>{connected && player.repeatMode === 2 ? <Repeat1 /> : <Repeat />}</TransportButton>
    </div>
  </section>;
}
