import type { ReactNode } from 'react';
import { Library, Radio, SlidersHorizontal, Wifi } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function MediaCockpitView({
  player,
  radio,
  sources,
  library,
  sound,
  connectivity,
}: {
  player: ReactNode;
  radio: ReactNode;
  sources: ReactNode;
  library: ReactNode;
  sound: ReactNode;
  connectivity: ReactNode;
}) {
  return (
    <CockpitGrid className="cockpitMediaGrid">
      <CockpitPanel region="topPrimary" className="cockpitPlayerPanel">{player}</CockpitPanel>
      <CockpitPanel region="topSecondary" title="Rádio FM" icon={Radio}>{radio}</CockpitPanel>
      <CockpitPanel region="middleRail" className="cockpitMediaSources">{sources}</CockpitPanel>
      <CockpitPanel region="lowerLeft" title="Biblioteca e Conteúdo" icon={Library}>{library}</CockpitPanel>
      <CockpitPanel region="lowerCenter" title="Controle de Som" icon={SlidersHorizontal}>{sound}</CockpitPanel>
      <CockpitPanel region="lowerRight" title="Conectividade" icon={Wifi}>{connectivity}</CockpitPanel>
    </CockpitGrid>
  );
}
