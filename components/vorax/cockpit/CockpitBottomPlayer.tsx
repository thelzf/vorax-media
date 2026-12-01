import { Pause, Play, Shuffle, Repeat, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { SpotifyArtwork } from '../spotify/SpotifyArtwork';

type Props = {
  extras?: { shuffle: boolean; repeat: boolean; onShuffle: () => void; onRepeat: () => void };
  playing: boolean;
  volume: number;
  track?: { title: string; artist: string; cover: string };
  canSkip: boolean;
  canToggle: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToggle: () => void;
  onVolume: (value: number) => void;
  onSettings: () => void;
};

export function CockpitBottomPlayer({ extras, playing, volume, track, canSkip, canToggle, onPrevious, onNext, onToggle, onVolume, onSettings }: Props) {
  const [sleeping,sleep] = useState(false);
  const title = track ? track.title || 'Spotify conectado' : 'Pretos no Topo';
  return <footer className="cockpitBottomPlayer">
    <div className="track"><SpotifyArtwork src={track ? track.cover : '/cockpit/cover.webp'} alt={title} />
      <span><b>{title}</b><small>{track ? track.artist || 'Escolha uma música' : 'Jotapê'}</small></span></div>
    <div className="transport">
      {extras && <button aria-label="Embaralhar" aria-pressed={extras.shuffle} disabled={!canSkip} onClick={extras.onShuffle}><Shuffle /></button>}
      <button disabled={!canSkip} aria-label="Faixa anterior" onClick={onPrevious}><SkipBack /></button>
      <button disabled={!canToggle} className="play" onClick={onToggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}>{playing ? <Pause /> : <Play />}</button>
      <button disabled={!canSkip} aria-label="Próxima faixa" onClick={onNext}><SkipForward /></button>
      {extras && <button aria-label="Repetição" aria-pressed={extras.repeat} disabled={!canSkip} onClick={extras.onRepeat}><Repeat /></button>}
    </div>
    <label><Volume2 /><input aria-label="Volume" type="range" value={volume} style={{'--volume':volume+'%'} as CSSProperties} onChange={e=>onVolume(Number(e.target.value))} /><b>{volume}%</b></label>
    <button className="footerSettings" onClick={onSettings} aria-label="Abrir ajustes" />
    <button className="footerPower" onClick={()=>sleep(true)} aria-label="Desligar tela" />
    {sleeping && <button className="cockpitWake" aria-label="Ligar tela" onClick={()=>sleep(false)} />}
  </footer>;
}
