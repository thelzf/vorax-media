import { Plus, SkipBack, SkipForward } from 'lucide-react';
import { useState } from 'react';

export function HomeRadio({ frequency, tune }: { frequency: number; tune: (frequency: number) => void }) {
  const [stations,setStations] = useState([88.1,94.5,98.7,102.7,106.3]);
  function step(delta: number) {
    tune(Math.round((frequency + delta / 10 - 87.5 + 20.6) * 10) % 206 / 10 + 87.5);
  }
  return <div className="homeTuner">
    <div className="homeTunerDial">
      <img src="/cockpit/home/tower.webp" alt="" />
      <button aria-label="Diminuir frequência" onClick={()=>step(-1)}><SkipBack /></button>
      <output>{frequency.toFixed(1)} <small>MHz</small></output>
      <button aria-label="Aumentar frequência" onClick={()=>step(1)}><SkipForward /></button>
    </div>
    <div className="homePresets">
      {stations.map(station=><button key={station} aria-pressed={Math.abs(station-frequency)<0.01} onClick={()=>tune(station)}>{station.toFixed(1)}</button>)}
      <button aria-label="Salvar estação atual" disabled={stations.some(n=>Math.abs(n-frequency)<.01)} onClick={()=>setStations([...stations.slice(1),frequency])}><Plus /></button>
    </div>
  </div>;
}
