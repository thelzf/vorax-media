import { useState, type ReactNode } from 'react';
import { Library, Music2, Radio, SlidersHorizontal, Tv, Wifi, Waypoints } from 'lucide-react';
import { VoraxMediaPlayer } from '../cockpit/VoraxMediaPlayer';
import { VoraxPageHeader } from '../cockpit/VoraxPageHeader';
import { VoraxSurface } from '../cockpit/VoraxSurface';

const tabs = [
  { id: 'play', label: 'Reproduzir', icon: Music2 },
  { id: 'radio', label: 'Rádio FM/AM', icon: Radio },
  { id: 'streaming', label: 'Streaming', icon: Wifi },
  { id: 'library', label: 'Biblioteca', icon: Library },
  { id: 'video', label: 'Vídeo', icon: Tv },
  { id: 'inputs', label: 'Entradas', icon: Waypoints },
];

export function MediaPageView({
  player,
  radio,
  sources,
  library,
  sound,
}: Record<'player' | 'radio' | 'sources' | 'library' | 'sound', ReactNode>) {
  const [activeTab, setActiveTab] = useState('play');
  return (
    <div className="voraxMediaPage">
      <VoraxPageHeader
        title="Multimídia"
        description="Música, rádio, vídeos e suas mídias favoritas."
        tabs={tabs}
        activeTab={activeTab}
        onTab={setActiveTab}
      />
      <VoraxSurface className="mediaPlayerSurface"><VoraxMediaPlayer>{player}</VoraxMediaPlayer></VoraxSurface>
      <VoraxSurface className="mediaRadioSurface" title="Rádio FM" icon={Radio}>{radio}</VoraxSurface>
      <VoraxSurface className="mediaSourcesSurface" title="Fontes Disponíveis">{sources}</VoraxSurface>
      <VoraxSurface className="mediaLibrarySurface" title="Biblioteca e Conteúdo" icon={Library}>{library}</VoraxSurface>
      <VoraxSurface className="mediaSoundSurface" title="Controle de Som" icon={SlidersHorizontal}>{sound}</VoraxSurface>
    </div>
  );
}

