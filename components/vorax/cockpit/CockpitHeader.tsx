import { Bluetooth, Signal, Sun, Wifi } from 'lucide-react';

export function CockpitHeader({ onHome, spotify }: { onHome: () => void; spotify: boolean }) {
  return (
    <header className="cockpitHeader">
      <div className="clock">
        16:15 <span>Sáb, 29 Nov</span>
      </div>
      <button className="brand" onClick={onHome} aria-label="Abrir início">
        <i className="voraxMark" aria-hidden="true"><span /><span /></i>
        <b>VORAX <em>OS</em><small>Central Multimídia</small></b>
      </button>
      {spotify && <span className="spotifyHeaderSubtitle">Spotify</span>}
      <div className="status" aria-label="Sinal, Wi-Fi, Bluetooth, 4G e temperatura">
        <Signal /><Wifi /><Bluetooth /><b>4G</b><span>28°C</span><Sun />
      </div>
    </header>
  );
}
