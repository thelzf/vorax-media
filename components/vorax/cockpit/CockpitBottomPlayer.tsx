import { Pause, Play, SkipBack, SkipForward, SlidersHorizontal, Volume2 } from 'lucide-react';

export function CockpitBottomPlayer({
  playing,
  volume,
  onToggle,
  onVolume,
  onSettings,
}: {
  playing: boolean;
  volume: number;
  onToggle: () => void;
  onVolume: (value: number) => void;
  onSettings: () => void;
}) {
  return (
    <footer className="cockpitBottomPlayer">
      <div className="track"><div className="miniArt">V</div><span><b>Pretos no Topo</b><small>Jotapê</small></span></div>
      <div className="transport">
        <button aria-label="Faixa anterior"><SkipBack /></button>
        <button className="play" onClick={onToggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}>
          {playing ? <Pause /> : <Play />}
        </button>
        <button aria-label="Próxima faixa"><SkipForward /></button>
      </div>
      <label><Volume2 /><input aria-label="Volume" type="range" value={volume} onChange={(event) => onVolume(Number(event.target.value))} /><b>{volume}%</b></label>
      <button onClick={onSettings} aria-label="Abrir ajustes"><SlidersHorizontal /></button>
    </footer>
  );
}
