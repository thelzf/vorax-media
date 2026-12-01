import type { ReactNode } from 'react';
import { Radio, SlidersHorizontal, Wifi } from 'lucide-react';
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
      <VoraxSurface className="homeSoundSurface" title="Som" icon={SlidersHorizontal}>{sound}</VoraxSurface>
      <VoraxSurface className="homeConnectivitySurface" title="Conectividade" icon={Wifi}>{connectivity}</VoraxSurface>
    </div>
  );
}

