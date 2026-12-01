import type { ReactNode } from 'react';
import { Radio, SlidersVertical } from 'lucide-react';
import { VoraxSurface } from '../cockpit/VoraxSurface';

export function HomePageView({
  player,
  map,
  apps,
  radio,
  sound,
  connectivity,
}: Record<'player' | 'map' | 'apps' | 'radio' | 'sound' | 'connectivity', ReactNode>) {
  return (
    <div className="voraxHomePage">
      <VoraxSurface className="homeSpotifySurface">{player}</VoraxSurface>
      <VoraxSurface className="homeMapSurface">{map}</VoraxSurface>
      <VoraxSurface className="homeAppsSurface">{apps}</VoraxSurface>
      <VoraxSurface className="homeRadioSurface" title="Rádio FM" icon={Radio}>{radio}</VoraxSurface>
      <VoraxSurface className="homeSoundSurface" title="Som" icon={SlidersVertical} action={<span className="homePresetName">Padrão:　Personalizado　〉</span>}>{sound}</VoraxSurface>
      <VoraxSurface className="homeConnectivitySurface">{connectivity}</VoraxSurface>
    </div>
  );
}

